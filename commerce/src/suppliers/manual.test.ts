import { describe, expect, it } from "vitest";
import { awaitingFulfilment, portalOrder, queueReport, recordReference } from "./manual";
import { applyEvent, newOrder, type Order } from "../orders";
import { memoryStore } from "../orderStore";

const address = {
  name: "Ada Lovelace",
  line1: "1 Example Street",
  line2: "Flat 2",
  town: "Leeds",
  postcode: "LS1 1AA",
  country: "GB",
  email: "ada@example.com",
  phone: "+441130000000",
};

const paid = (at = 2_000, session = "cs_1"): Order => {
  const order = newOrder({
    id: `ord_${session}`,
    at: 1_000,
    lines: [
      { id: "HG-1001", supplierSku: "AOS-4471", title: "Hearth Grain Basket", quantity: 2, unitMinor: 4_166 },
    ],
    shippingMinor: 395,
    address,
    supplier: "Aosom",
  });
  const result = applyEvent(order, { type: "paid", at, stripeSessionId: session });
  if (!result.ok) throw new Error(result.reason);
  return result.order;
};

describe("the portal hand-off", () => {
  it("says exactly what to order, where to send it, and what was paid", () => {
    const portal = portalOrder(paid())!;
    expect(portal.lookup).toBe("AOS-4471");
    expect(portal.lines).toEqual([{ sku: "AOS-4471", title: "Hearth Grain Basket", quantity: 2, unitPrice: "£41.66" }]);
    expect(portal.shipTo).toMatchObject({ name: "Ada Lovelace", postcode: "LS1 1AA", country: "GB" });
    expect(portal.shipTo.address).toEqual(["1 Example Street", "Flat 2", "Leeds"]);
    /* The customer paid goods + carriage: 2 × 41.66 + 3.95 */
    expect(portal.paid).toBe("£87.27");
  });

  it("tells the person to use a blind parcel and to record the reference", () => {
    const portal = portalOrder(paid())!;
    expect(portal.instructions.join(" ")).toMatch(/blind.parcel/);
    expect(portal.instructions.at(-1)).toContain("--record ord_cs_1=");
  });

  it("will not produce a hand-off without an address", () => {
    expect(portalOrder({ ...paid(), address: null })).toBeNull();
  });
});

describe("the queue", () => {
  it("lists what is paid and not yet placed, oldest first", async () => {
    const store = memoryStore([paid(2_000, "cs_b"), paid(3_000, "cs_a")]);
    const queue = await awaitingFulfilment(store);
    expect(queue.map((order) => order.id)).toEqual(["ord_cs_b", "ord_cs_a"]);
  });

  it("drops an order as soon as somebody has placed it", async () => {
    const store = memoryStore([paid()]);
    const recorded = await recordReference({ store, orderId: "ord_cs_1", reference: "AOS-887766", at: 5_000 });
    expect(recorded.ok).toBe(true);
    if (!recorded.ok) return;
    expect(recorded.order.status).toBe("submitted");
    expect(recorded.order.supplier.reference).toBe("AOS-887766");
    expect(await awaitingFulfilment(store)).toEqual([]);
  });

  it("is idempotent: the same reference twice changes nothing", async () => {
    const store = memoryStore([paid()]);
    await recordReference({ store, orderId: "ord_cs_1", reference: "AOS-1", at: 5_000 });
    const again = await recordReference({ store, orderId: "ord_cs_1", reference: "AOS-1", at: 6_000 });
    expect(again.ok).toBe(true);
    if (!again.ok) return;
    expect(again.changed).toBe(false);
    expect((await store.get("ord_cs_1"))!.history.filter((entry) => entry.status === "submitted")).toHaveLength(1);
  });

  it("refuses a different reference for an order already placed", async () => {
    const store = memoryStore([paid()]);
    await recordReference({ store, orderId: "ord_cs_1", reference: "AOS-1", at: 5_000 });
    const conflicting = await recordReference({ store, orderId: "ord_cs_1", reference: "AOS-2", at: 6_000 });
    expect(conflicting.ok).toBe(false);
    if (conflicting.ok) return;
    expect(conflicting.reason).toMatch(/Already submitted/);
  });

  it("refuses an empty reference, an unknown order, and an unpaid one", async () => {
    const store = memoryStore([paid()]);
    expect((await recordReference({ store, orderId: "ord_cs_1", reference: "  " })).ok).toBe(false);
    expect((await recordReference({ store, orderId: "ord_nope", reference: "X" })).ok).toBe(false);

    const unpaid = newOrder({
      id: "ord_unpaid",
      at: 1_000,
      lines: [{ id: "HG-1", supplierSku: "S", title: "T", quantity: 1, unitMinor: 100 }],
      shippingMinor: 0,
      address,
      supplier: "Aosom",
    });
    const pending = memoryStore([unpaid]);
    const refused = await recordReference({ store: pending, orderId: "ord_unpaid", reference: "X" });
    expect(refused.ok).toBe(false);
  });
});

describe("the queue as text", () => {
  it("prints one block per order, with the command that closes it", async () => {
    const store = memoryStore([paid()]);
    const report = queueReport(await awaitingFulfilment(store));
    expect(report).toContain("ord_cs_1   Aosom   paid £87.27");
    expect(report).toContain("2 × AOS-4471  Hearth Grain Basket  (£41.66 each)");
    expect(report).toContain("npm run queue -- --record ord_cs_1=<supplier reference>");
  });

  it("says nothing is waiting rather than printing an empty table", () => {
    expect(queueReport([])).toMatch(/Nothing is waiting/);
  });
});
