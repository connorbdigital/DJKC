import { describe, expect, it, vi } from "vitest";
import { composeOrderConfirmation, money } from "./orderEmail.js";
import { emailConfig, sendOrderEmail } from "./orderEmailSender.js";
import type { Order } from "./orders.js";

const AT = Date.UTC(2026, 10, 20, 10, 0, 0);

const order = (overrides: Partial<Order> = {}): Order => ({
  id: "hg-abc12345",
  stripeSessionId: "cs_test_1",
  paymentIntentId: "pi_test_1",
  status: "paid",
  createdAt: AT,
  updatedAt: AT,
  lines: [
    { id: "HG-PRINT-01", supplierSku: "GLOBAL-CAN-16X20", title: "Framed canvas, 16×20", quantity: 1, unitMinor: 4099 },
    { id: "HG-CUSH-02", supplierSku: "CUSH-01", title: "Linen cushion", quantity: 2, unitMinor: 2400 },
  ],
  shippingMinor: 495,
  address: { name: "Ada Lovelace", line1: "1 Analytical Way", town: "Leeds", postcode: "LS1 1AA", country: "GB", email: "ada@example.com" },
  supplier: { name: "prodigi", reference: null },
  tracking: null,
  referrer: null,
  refundedMinor: 0,
  history: [],
  ...overrides,
});

const options = { storeName: "Hearth & Grain", supportEmail: "hello@example.com", now: AT };

describe("the money, in an email", () => {
  it("writes pence as pounds without floating point", () => {
    expect(money(4099)).toBe("£40.99");
    expect(money(100)).toBe("£1.00");
    expect(money(5)).toBe("£0.05");
    expect(money(123456)).toBe("£1,234.56");
    expect(money(0)).toBe("£0.00");
  });
});

describe("the confirmation", () => {
  it("adds up line by line and matches the order total", () => {
    const composed = composeOrderConfirmation(order(), options);
    expect(composed.ok).toBe(true);
    if (!composed.ok) return;
    const text = composed.message.text;
    expect(text).toContain("1 × Framed canvas, 16×20");
    expect(text).toContain("2 × Linen cushion");
    /* 4099 + 4800 = 8899 goods, + 495 carriage = 9394. */
    expect(text).toContain("£88.99");
    expect(text).toContain("£4.95");
    expect(text).toContain("£93.94");
    expect(composed.message.subject).toContain("£93.94");
  });

  it("says 'free' rather than £0.00 when there is no carriage", () => {
    const composed = composeOrderConfirmation(order({ shippingMinor: 0 }), options);
    expect(composed.ok && composed.message.text).toContain("free");
  });

  it("promises only what we control: another email when it ships", () => {
    const composed = composeOrderConfirmation(order(), options);
    expect(composed.ok).toBe(true);
    if (!composed.ok) return;
    expect(composed.message.text).toContain("We will email you again with tracking when it leaves the warehouse.");
    /* No invented date, and no false tracking. */
    expect(composed.message.text).not.toMatch(/\d{1,2} (January|February|March|April|May|June|July|August|September|October|November|December) — expected/);
    expect(composed.message.text).not.toContain("tracking number:");
  });

  it("includes the real tracking once there is one", () => {
    const shipped = order({ status: "shipped", tracking: { carrier: "Royal Mail", number: "AB123456789GB", url: "https://track.example/AB1" } });
    const composed = composeOrderConfirmation(shipped, options);
    expect(composed.ok && composed.message.text).toContain("Royal Mail, tracking AB123456789GB");
    expect(composed.ok && composed.message.text).toContain("https://track.example/AB1");
  });

  it("states the 14-day cancellation right, because a receipt that does not is a dispute", () => {
    const composed = composeOrderConfirmation(order(), options);
    expect(composed.ok).toBe(true);
    if (!composed.ok) return;
    expect(composed.message.text).toContain("14 days from the day the parcel arrives");
    expect(composed.message.text).toContain("Consumer Contracts Regulations 2013");
    expect(composed.message.text).toContain("Consumer Rights Act 2015");
    expect(composed.message.replyTo).toBe("hello@example.com");
  });

  it("does not invent a support address when none is configured", () => {
    const composed = composeOrderConfirmation(order(), { storeName: "Hearth & Grain", now: AT });
    expect(composed.ok).toBe(true);
    if (!composed.ok) return;
    expect(composed.message.text).toContain("reply to this email.");
    expect(composed.message.replyTo).toBeUndefined();
  });

  it("shows a partial refund without pretending the order is over", () => {
    const composed = composeOrderConfirmation(order({ refundedMinor: 2400 }), options);
    expect(composed.ok && composed.message.text).toContain("Refunded so far: £24.00");
  });

  it("refuses to compose without somewhere to send it", () => {
    const composed = composeOrderConfirmation(order({ address: null }), options);
    expect(composed.ok).toBe(false);
    if (composed.ok) return;
    expect(composed.reason).toMatch(/no email address/);
  });

  it("refuses to compose without a seller", () => {
    const composed = composeOrderConfirmation(order(), { storeName: "  ", now: AT });
    expect(composed.ok).toBe(false);
    if (composed.ok) return;
    expect(composed.reason).toMatch(/trading name/);
  });
});

describe("the sender", () => {
  const message = { to: "ada@example.com", subject: "Order confirmed", text: "Thank you." };

  it("is not-configured without a key, and reaches no network", () => {
    const fetcher = vi.fn();
    expect(emailConfig({})).toBeNull();
    return sendOrderEmail(message, null, fetcher as unknown as typeof fetch).then((result) => {
      expect(result.status).toBe("not-configured");
      expect(fetcher).not.toHaveBeenCalled();
    });
  });

  it("needs both a key and a verified from-address", () => {
    expect(emailConfig({ RESEND_API_KEY: "re_1" })).toBeNull();
    expect(emailConfig({ ORDER_EMAIL_FROM: "shop@example.com" })).toBeNull();
    expect(emailConfig({ RESEND_API_KEY: "re_1", ORDER_EMAIL_FROM: "shop@example.com" })).toEqual({
      apiKey: "re_1",
      from: "shop@example.com",
    });
  });

  it("posts the message and returns the provider's id", async () => {
    const fetcher = vi.fn(async (_url: string, _init: RequestInit) => new Response(JSON.stringify({ id: "msg_123" }), { status: 200 }));
    const result = await sendOrderEmail(
      { ...message, replyTo: "hello@example.com" },
      { apiKey: "re_1", from: "shop@example.com", bcc: "desk@example.com" },
      fetcher as unknown as typeof fetch,
    );
    expect(result).toEqual({ status: "sent", id: "msg_123" });
    const body = JSON.parse(String(fetcher.mock.calls[0]![1].body));
    expect(body).toMatchObject({ to: ["ada@example.com"], reply_to: "hello@example.com", bcc: ["desk@example.com"], from: "shop@example.com" });
  });

  it("reports the provider's own words when it refuses", async () => {
    const fetcher = vi.fn(async (_url: string, _init: RequestInit) => new Response(JSON.stringify({ message: "The from address is not verified" }), { status: 403 }));
    const result = await sendOrderEmail(message, { apiKey: "re_1", from: "shop@example.com" }, fetcher as unknown as typeof fetch);
    expect(result.status).toBe("failed");
    if (result.status !== "failed") return;
    expect(result.reason).toContain("403");
    expect(result.reason).toContain("not verified");
  });

  it("does not throw when the network does", async () => {
    const fetcher = vi.fn(async (_url: string, _init: RequestInit) => {
      throw new Error("ECONNREFUSED");
    });
    const result = await sendOrderEmail(message, { apiKey: "re_1", from: "shop@example.com" }, fetcher as unknown as typeof fetch);
    expect(result.status).toBe("failed");
  });
});
