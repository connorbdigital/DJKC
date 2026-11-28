/**
 * The adapter that is a person.
 *
 * Aosom, Something Different and most UK wholesalers will give you a feed, a
 * login and a 1pm cut-off, and no order API. That is not a reason to leave them
 * out — it is a reason to build the *queue* properly.
 *
 * Nothing here pretends to be an integration. There is no `SupplierAdapter`
 * implementation in this file on purpose: an adapter that answered "placed" when
 * a human had not placed anything would tell the customer their parcel is on its
 * way. Instead the order stays `paid`, `nextStep()` says `submit`, and this module
 * turns that into the exact text somebody pastes into a supplier's portal, plus
 * the one call that moves the order on when they have.
 */
import { applyEvent, nextStep, type Order } from "../orders.js";
import type { OrderStore } from "../orderStore.js";

export interface PortalOrder {
  orderId: string;
  supplier: string;
  /** What to search for in the supplier's portal. */
  lookup: string;
  lines: { sku: string; title: string; quantity: number; unitPrice: string }[];
  /** The address, already formatted the way a portal form asks for it. */
  shipTo: { name: string; address: string[]; postcode: string; country: string; email: string; phone: string | null };
  /** What the customer paid, so the trade cost can be checked against it. */
  paid: string;
  instructions: string[];
}

const money = (minor: number) => `£${(minor / 100).toFixed(2)}`;

/** Everything a person needs to place this order elsewhere, and nothing else. */
export function portalOrder(order: Order): PortalOrder | null {
  const address = order.address;
  if (!address) return null;

  return {
    orderId: order.id,
    supplier: order.supplier.name,
    lookup: order.lines.map((line) => line.supplierSku).join(", "),
    lines: order.lines.map((line) => ({
      sku: line.supplierSku,
      title: line.title,
      quantity: line.quantity,
      unitPrice: money(line.unitMinor),
    })),
    shipTo: {
      name: address.name,
      address: [address.line1, address.line2, address.town].filter((part): part is string => Boolean(part)),
      postcode: address.postcode,
      country: address.country,
      email: address.email,
      phone: address.phone ?? null,
    },
    paid: money(order.lines.reduce((total, line) => total + line.unitMinor * line.quantity, 0) + order.shippingMinor),
    instructions: [
      `Place this in the ${order.supplier.name} portal as a dropship order to the address below.`,
      "Choose the cheapest tracked service that meets the delivery promise on the product page.",
      "Tick the blind-parcel option if the portal offers one: no supplier invoice inside.",
      `Paste the supplier's order reference back with: npm run queue -- --record ${order.id}=<reference>`,
    ],
  };
}

/** Orders that are paid and still waiting for somebody to place them. */
export async function awaitingFulfilment(store: OrderStore, limit = 50): Promise<Order[]> {
  const orders = await store.list(limit);
  return orders.filter((order) => nextStep(order) === "submit").sort((a, b) => a.createdAt - b.createdAt);
}

export type RecordResult =
  | { ok: true; order: Order; changed: boolean }
  | { ok: false; reason: string };

/**
 * The human has placed it and has a reference. This is the only way an order
 * reaches `submitted` without an API, and it is idempotent: recording the same
 * reference twice changes nothing, so a double-click cannot double-submit.
 */
export async function recordReference(input: {
  store: OrderStore;
  orderId: string;
  reference: string;
  at?: number;
}): Promise<RecordResult> {
  const reference = input.reference.trim();
  if (!reference) return { ok: false, reason: "A reference is required; an empty one records nothing." };

  const order = await input.store.get(input.orderId);
  if (!order) return { ok: false, reason: `No order ${input.orderId}.` };

  const result = applyEvent(order, { type: "submitted", at: input.at ?? Date.now(), supplierReference: reference });
  if (!result.ok) return { ok: false, reason: result.reason };
  if (result.changed) await input.store.put(result.order);
  return { ok: true, order: result.order, changed: result.changed };
}

/** The whole queue as text, for a terminal or an email to whoever is fulfilling. */
export function queueReport(orders: Order[]): string {
  if (!orders.length) return "Nothing is waiting. Either nothing has sold, or everything has been placed.";
  const blocks = orders.map((order) => {
    const portal = portalOrder(order);
    if (!portal) return `${order.id} — has no address, cannot be placed`;
    return [
      `${portal.orderId}   ${portal.supplier}   paid ${portal.paid}`,
      ...portal.lines.map((line) => `  ${line.quantity} × ${line.sku}  ${line.title}  (${line.unitPrice} each)`),
      `  ship to: ${portal.shipTo.name}, ${portal.shipTo.address.join(", ")}, ${portal.shipTo.postcode}`,
      `  then: npm run queue -- --record ${portal.orderId}=<supplier reference>`,
    ].join("\n");
  });
  return blocks.join("\n\n");
}
