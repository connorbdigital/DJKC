/**
 * What a customer is told the moment they have paid.
 *
 * This is the last third of "payment + order record + confirmation email": the
 * webhook records the order, this writes the receipt, and `orderEmailSender.ts`
 * posts it. The text is composed here, as a pure function, because an email is a
 * promise and promises should be reviewable without sending one.
 *
 * Four rules the copy keeps:
 *
 *  - **Nothing is invented.** No tracking number before there is one, no delivery
 *    date that has not been agreed with a carrier, no "review us" link to a review
 *    system that does not exist.
 *  - **The money adds up in the email**, line by line, including carriage, and the
 *    total matches what Stripe charged.
 *  - **The cancellation right is stated**, because the Consumer Contracts
 *    Regulations 2013 give 14 days from delivery and a receipt that does not say so
 *    is a receipt that creates an argument.
 *  - **It is plain text.** No images, no tracking pixel, nothing that makes the one
 *    email a customer definitely opens depend on a remote asset loading.
 */
import { orderTotalMinor, type Order } from "./orders.js";

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}

export interface EmailOptions {
  /** The trading name that appears as the seller. Required: an email with no seller is a scam. */
  storeName: string;
  /** Where a reply goes. Omitted rather than invented when it is not configured. */
  supportEmail?: string;
  /** The shop's own address, when there is one. Omitted rather than guessed. */
  storeUrl?: string;
  /** Trading address, if the business has one to show. */
  address?: string;
  /** Injected, never read from the clock. */
  now: number;
}

export type ComposeResult = { ok: true; message: EmailMessage } | { ok: false; reason: string };

/** £1,234.56 — from integer pence, never from a float. */
export function money(minor: number): string {
  const negative = minor < 0;
  const absolute = Math.abs(Math.round(minor));
  const pounds = Math.floor(absolute / 100);
  const pence = String(absolute % 100).padStart(2, "0");
  return `${negative ? "-" : ""}£${pounds.toLocaleString("en-GB")}.${pence}`;
}

const dateLine = (at: number): string =>
  new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });

export function composeOrderConfirmation(order: Order, options: EmailOptions): ComposeResult {
  const to = order.address?.email?.trim() ?? "";
  if (!to) return { ok: false, reason: "The order has no email address, so there is nowhere to send a confirmation." };
  if (!options.storeName.trim()) return { ok: false, reason: "No trading name was given, and an email that does not say who sold the goods is not a receipt." };
  if (order.lines.length === 0) return { ok: false, reason: "The order has no lines." };

  const goods = order.lines.reduce((total, line) => total + line.unitMinor * line.quantity, 0);
  const total = orderTotalMinor(order);

  const lines: string[] = [];

  lines.push(`Thank you — we have your payment for order ${order.id}.`);
  lines.push("");
  lines.push(`Order ${order.id}`);
  lines.push(`Placed ${dateLine(order.createdAt)}`);
  lines.push("");

  for (const line of order.lines) {
    lines.push(`  ${line.quantity} × ${line.title}`);
    lines.push(`      ${money(line.unitMinor)} each          ${money(line.unitMinor * line.quantity)}`);
  }

  lines.push("");
  lines.push(`  Goods                                  ${money(goods)}`);
  lines.push(`  Delivery                                ${order.shippingMinor === 0 ? "free" : money(order.shippingMinor)}`);
  lines.push(`  Total paid                             ${money(total)}`);
  lines.push("  (prices include VAT where it applies)");

  if (order.refundedMinor > 0) {
    lines.push("");
    lines.push(`Refunded so far: ${money(order.refundedMinor)}. The rest of the order stands.`);
  }

  if (order.address) {
    lines.push("");
    lines.push("Going to:");
    lines.push(`  ${order.address.name}`);
    lines.push(`  ${order.address.line1}`);
    if (order.address.line2) lines.push(`  ${order.address.line2}`);
    lines.push(`  ${order.address.town}`);
    lines.push(`  ${order.address.postcode}`);
  }

  lines.push("");
  if (order.status === "shipped" && order.tracking) {
    lines.push(`On its way: ${order.tracking.carrier}, tracking ${order.tracking.number}.`);
    if (order.tracking.url) lines.push(order.tracking.url);
  } else {
    /* No date, because no carrier has agreed one. What we can promise is our own
       behaviour: a second email when it leaves. */
    lines.push("We will email you again with tracking when it leaves the warehouse.");
    lines.push("If your item is made to order, that email comes after it has been made —");
    lines.push("not before.");
  }

  lines.push("");
  lines.push("Changed your mind?");
  lines.push("  You have 14 days from the day the parcel arrives to cancel, under the");
  lines.push("  Consumer Contracts Regulations 2013, and 30 days to reject faulty or");
  lines.push("  misdescribed goods under the Consumer Rights Act 2015. Refunds go back to");
  lines.push("  the card you paid with.");
  lines.push(options.supportEmail ? `  To start one, reply to this email or write to ${options.supportEmail}.` : "  To start one, reply to this email.");
  if (order.status === "refunded") {
    lines.push(`  This order has been refunded in full: ${money(order.refundedMinor)}.`);
  }

  lines.push("");
  lines.push("Keep this email: the order reference above is what we ask for.");
  lines.push("");
  lines.push("—");
  lines.push(options.storeName);
  if (options.address) lines.push(options.address);
  if (options.storeUrl) lines.push(options.storeUrl);
  if (options.supportEmail) lines.push(options.supportEmail);

  return {
    ok: true,
    message: {
      to,
      subject: `Order ${order.id} confirmed — ${money(total)} — ${options.storeName}`,
      text: lines.join("\n"),
      ...(options.supportEmail ? { replyTo: options.supportEmail } : {}),
    },
  };
}
