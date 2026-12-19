/**
 * The ways SiteBuildup can take money, as data.
 *
 * An agency does not need "a payment provider". It needs four different things
 * that people lump under that name: a deposit taken at the moment somebody says
 * yes, an invoice for a build fee that is paid net-14 by a company's finance
 * department, a monthly sum for hosting and care, and a card reader for the day
 * somebody wants to pay at handover. They are not interchangeable, and choosing
 * one because it is the one you have heard of is how a business ends up chasing
 * invoices by hand every month.
 *
 * Two rules hold this file honest:
 *
 *   - **No fees.** Every provider prices differently, charges different rates for
 *     different cards, and changes them without telling anyone this repository
 *     can read. A fee written down here would be stale by the time it was quoted,
 *     so each option says what the *shape* of the fee is (per transaction, per
 *     invoice, per mandate) and nothing more. Read the number from the provider.
 *   - **No pretending it is wired.** `wired` names the file that already does
 *     this, where one exists, and `missing` names what still has to exist before
 *     it can take a real payment.
 */
export type PaymentVerdict = "live" | "next" | "later" | "no";

export const VERDICT_LABEL: Record<PaymentVerdict, string> = {
  live: "available now",
  next: "the next one to add",
  later: "worth having, not yet",
  no: "not for an agency",
};

export interface PaymentOption {
  id: string;
  label: string;
  provider: string;
  /** What it actually is, in one line. */
  what: string;
  /** The job at SiteBuildup it does, and what it replaces. */
  fits: string;
  /** What the payer can use. */
  takes: string[];
  /** What has to exist on our side before it can take money. */
  needs: string[];
  /** The file that already does this, or null. */
  wired: string | null;
  /** What is still missing, said plainly. */
  missing: string[];
  verdict: PaymentVerdict;
  /** The shape of the cost, never a number. */
  feeModel: string;
}

export const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    id: "stripe-checkout",
    label: "Card and wallet, at the moment of yes",
    provider: "Stripe — Checkout",
    what: "A hosted payment page: our site sends an amount, Stripe takes the card, we get a session back. Apple Pay and Google Pay appear by themselves on a phone.",
    fits: "The deposit that holds a build slot, and the DJKC booking deposit that already uses it. It is the only one of these where the money arrives before the work starts.",
    takes: ["Visa / Mastercard / Amex", "Apple Pay", "Google Pay", "Link"],
    needs: ["A Stripe account with the business's legal details", "STRIPE_SECRET_KEY in the deployment's environment", "A success page that does not claim to know the order", "A refund route, decided before the first refund"],
    wired: "api/deposit.ts — `createCheckout` builds the session, `chargeFor` works out the deposit share, and nothing fails when the key is absent: an enquiry still lands.",
    missing: ["A webhook so an order is recorded without a person reading the Stripe dashboard", "A refund policy that says who decides and in how many days"],
    verdict: "live",
    feeModel: "a percentage of each transaction plus a fixed amount per charge; card type changes the percentage",
  },
  {
    id: "stripe-invoice",
    label: "An invoice a company can actually pay",
    provider: "Stripe — Invoicing / Payment Links",
    what: "A numbered invoice with our bank and card options on it, sent by email, marked paid automatically when the money lands. No code: a link and a template.",
    fits: "Build fees paid net-14 by a client's finance department. It replaces a PDF and a manual check of the bank account, and it gives every invoice a URL that can be chased.",
    takes: ["Card", "Bank transfer (via the invoice)", "Occasionally a financing option, if enabled"],
    needs: ["Business name, address and VAT number on the invoice", "An invoice numbering habit that does not restart each year", "A dunning rule — what happens on day 15"],
    wired: null,
    missing: ["Nothing to write: this is configuration, not code", "Decide the terms first — net-7, net-14, or half up front"],
    verdict: "next",
    feeModel: "a percentage per paid invoice, with the same card pricing behind it",
  },
  {
    id: "stripe-subscription",
    label: "Hosting and care, monthly",
    provider: "Stripe — Billing",
    what: "A recurring charge on the card already on file, with a customer portal where the client can change the card or cancel without emailing us.",
    fits: "The care plan that pays for the site to keep existing: updates, backups, small changes. It is the difference between an agency and a series of one-off jobs.",
    takes: ["Card", "Apple Pay / Google Pay on the first payment"],
    needs: ["A price list with what each plan includes", "A cancellation rule, in writing", "Somewhere the client can see the plan and the next charge"],
    wired: null,
    missing: ["The plan definitions — what is included, what is extra", "The portal link on the site", "A failed-payment email, or a client silently loses the site"],
    verdict: "later",
    feeModel: "a percentage of each recurring charge, plus the same fixed amount",
  },
  {
    id: "gocardless",
    label: "Direct debit for retainers",
    provider: "GoCardless",
    what: "A UK bank mandate: the client authorises a monthly collection from their account, once, and it repeats. No card to expire, no card fee on a large monthly sum.",
    fits: "Care plans and retainers above a few tens of pounds a month, where card pricing starts to be the largest line in the plan. It also cannot be charged back the way a card can.",
    takes: ["UK current accounts (BACS)", "Euro accounts, via the same provider"],
    needs: ["A GoCardless account and a verified business", "A mandate flow on our side, or their hosted one", "A webhook for failed collections — a cancelled mandate is silent"],
    wired: null,
    missing: ["The mandate page and its confirmation", "The failed-collection email", "A decision: card for the first payment, debit afterwards?"],
    verdict: "later",
    feeModel: "a capped percentage per collection, and the cap is what makes it cheap at scale",
  },
  {
    id: "bank-transfer",
    label: "Invoice and Faster Payments",
    provider: "Our own bank",
    what: "A invoice with a sort code and account number. The money arrives in minutes during banking hours, and costs nothing on either side.",
    fits: "Every build fee over a few hundred pounds, and any client whose finance team pays suppliers this way because that is what their process is.",
    takes: ["Faster Payments", "CHAPS for large sums", "International transfers, at the sender's cost"],
    needs: ["Account name and number on every invoice — ours, not a template's", "A reference rule the client cannot mistype", "Somebody to reconcile, or the books drift"],
    wired: null,
    missing: ["The invoice template with real bank details (they are not in this repository, and should not be)", "A reconciliation habit: one reference per invoice"],
    verdict: "live",
    feeModel: "nothing from the bank for a UK transfer; the sender may be charged for an international one",
  },
  {
    id: "paypal",
    label: "For the client who asks for it",
    provider: "PayPal — Business, and PayPal Invoicing",
    what: "A second card processor that some finance teams already have an account with, and a buyer-protection story some consumers trust more than a card form.",
    fits: "The occasional client who cannot use a card form, and consumer-facing work where the buyer expects the PayPal button. It is a fallback, not a primary.",
    takes: ["PayPal balance", "Card, through PayPal", "Pay in 3, where offered"],
    needs: ["A business account", "A second webhook and a second refund path", "An agreement about who pays the extra cost, if it is passed on"],
    wired: null,
    missing: ["All of it — no code, no account", "A rule about not running two processors on the same checkout without a reason"],
    verdict: "later",
    feeModel: "a percentage per transaction, usually a little higher than a card processor's",
  },
  {
    id: "sumup",
    label: "Card present, at handover",
    provider: "SumUp / Zettle",
    what: "A card reader and an app: tap the card, take the payment, send a receipt. Works with no signal for a while and needs no integration at all.",
    fits: "The day the site is handed over and somebody would rather pay there and then, and markets or events where a laptop is impractical.",
    takes: ["Contactless card", "Chip and PIN", "Apple Pay / Google Pay"],
    needs: ["The reader (buy it outright, do not rent)", "The business's bank account linked to the app", "A receipt that names the business, not the reader"],
    wired: null,
    missing: ["A reader, and a decision about who carries it", "A way to record the payment in the same place as the card payments"],
    verdict: "later",
    feeModel: "a percentage per tap, typically with no monthly fee",
  },
  {
    id: "klarna",
    label: "Buy now, pay later",
    provider: "Klarna / Clearpay",
    what: "The payer splits the cost over weeks; the provider settles with us in full, minus their cut.",
    fits: "Retail goods, which is what the shop sells — not a B2B build fee, where the buyer is a company with a finance department and no interest in instalments.",
    takes: ["Card for the first instalment", "Direct debit for later ones"],
    needs: ["A consumer retail checkout with a basket", "Underwriting by the provider, which can refuse a customer", "A returns process that reverses the instalments"],
    wired: null,
    missing: ["Not applicable to SiteBuildup's own invoices", "For the shop, it is a checkout decision, not an agency one"],
    verdict: "no",
    feeModel: "a percentage per order, usually higher than a card",
  },
];

export const FEE_NOTE =
  "No fee is written down here on purpose. Every provider prices by card type, country, volume and plan, and changes it without asking; a number in a file goes stale and then gets quoted. Each option says the shape of the cost — per transaction, per invoice, per mandate — and the provider's own page has the number.";

/** The options that can take money today, in the order they are worth doing. */
export function orderedOptions(options: PaymentOption[] = PAYMENT_OPTIONS): PaymentOption[] {
  const rank: Record<PaymentVerdict, number> = { live: 0, next: 1, later: 2, no: 3 };
  return [...options].sort((left, right) => rank[left.verdict] - rank[right.verdict]);
}

/** What a person can do without writing any code, which is most of it. */
export function setupSteps(options: PaymentOption[] = PAYMENT_OPTIONS): { option: string; step: string }[] {
  return options
    .filter((option) => option.verdict === "next" || option.verdict === "live")
    .flatMap((option) => option.missing.map((step) => ({ option: option.label, step })));
}

/** One line for a header that has no room for a table. */
export function paymentLine(options: PaymentOption[] = PAYMENT_OPTIONS): string {
  const live = options.filter((option) => option.verdict === "live");
  const next = options.filter((option) => option.verdict === "next");
  const no = options.filter((option) => option.verdict === "no");
  const count = `${options.length} ways to take money`;
  if (!live.length) return `${count}: none of them wired yet.`;
  return `${count}: ${live.length} available now (${live.map((option) => option.provider.split(" — ")[0]).join(", ")}), ${
    next.length ? `${next.length} worth switching on this week` : "none waiting to be switched on"
  }${no.length ? `, and ${no.length} that is not our kind of payment` : ""}.`;
}

/** The whole thing as Markdown, for `docs/`. */
export function paymentsAsMarkdown(options: PaymentOption[] = PAYMENT_OPTIONS): string {
  const lines: string[] = ["# Payment integrations — SiteBuildup", "", paymentLine(options), "", FEE_NOTE, ""];
  for (const option of orderedOptions(options)) {
    lines.push(`## ${option.label}`, "", `**${option.provider}** · ${VERDICT_LABEL[option.verdict]}`, "", option.what, "");
    lines.push(`**What it does for SiteBuildup:** ${option.fits}`, "");
    lines.push(`**Takes:** ${option.takes.join(", ")}.`, "");
    lines.push(`**Needs:** ${option.needs.join("; ")}.`, "");
    lines.push(`**In this repository:** ${option.wired ?? "nothing yet — there is no code for this one."}`, "");
    if (option.missing.length) lines.push(`**Still missing:** ${option.missing.join("; ")}.`, "");
    lines.push(`**Cost:** ${option.feeModel}.`, "");
  }
  return lines.join("\n");
}
