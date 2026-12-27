/**
 * Who the customer is actually buying from.
 *
 * A UK distance seller has to publish who they are before it can lawfully take
 * an email address, let alone a card: for a sole trader, their own name and a
 * business address; for a limited company, the registered name, company number
 * and registered office; and either way, whether VAT is charged, where a return
 * goes, and how to reach a person. Those are facts about a business, not about
 * this code — so they are typed here once, and every page reads them.
 *
 * A field left `null` is not a blank to fill in casually: it is a gap that stops
 * the shop going live, and `sellingGuard` is what says so.
 */
export type LegalForm = "sole-trader" | "limited";

export interface Seller {
  /** The name over the door. */
  tradingName: string;
  /**
   * Unincorporated or incorporated — the facts a customer is owed differ.
   * A sole trader has no company number to publish and must not be asked for
   * one; a limited company must publish theirs. Starting sole trader and
   * incorporating later is a value change here, not a rewrite.
   */
  legalForm: LegalForm;
  /** The name on the invoice — what a complaint is addressed to. */
  legalName: string | null;
  companyNumber: string | null;
  vatNumber: string | null;
  registeredAddress: string | null;
  /** Where a return actually goes, which is not always the registered address. */
  returnsAddress: string | null;
  /** A person, not a form. */
  email: string | null;
  phone: string | null;
}

export const SELLER: Seller = {
  tradingName: "Hearth & Grain",
  /* Sole trader for now, and the demonstration catalogue's details are the
     owner's to supply (seller.json): the proprietor name is deliberately
     unset rather than invented. There is no company number, because there
     is no company. */
  legalForm: "sole-trader",
  legalName: null,
  companyNumber: null,
  vatNumber: null,
  registeredAddress: null,
  returnsAddress: null,
  email: "hello@hearthandgrain.example",
  phone: "+44 20 7946 0000",
};

export interface SellerGap {
  field: keyof Seller;
  label: string;
  /** What the customer is owed, in the words of the law or the plain truth. */
  why: string;
}

export interface SellerLabel {
  field: keyof Seller;
  label: string;
  why: string;
}

/**
 * What a customer is owed, worded for the legal form the seller actually is.
 * The company number appears only for a limited company: a sole trader has
 * none, and leaving the line in would invite an invented one.
 */
export function labelsFor(seller: Seller): SellerLabel[] {
  const limited = seller.legalForm === "limited";
  const labels: SellerLabel[] = [
    {
      field: "legalName",
      label: limited ? "Registered company name" : "Proprietor name",
      why: limited
        ? "A complaint, a claim and a letter before action all need the name on the invoice."
        : "A complaint, a claim and a letter before action all need the name of the person behind the trading name — a sole trader must publish their own name.",
    },
    { field: "vatNumber", label: "VAT number", why: "If the shop is VAT registered it must be shown; if it is not, the page has to say so instead of leaving the reader to guess." },
    {
      field: "registeredAddress",
      label: limited ? "Registered office" : "Business address",
      why: limited
        ? "The address a legal notice goes to, published by the same rule as the number."
        : "The address a legal notice goes to, so a customer can reach the trader in person and not only through a form.",
    },
    { field: "returnsAddress", label: "Returns address", why: "A right of return with no address to return to is not a right." },
    { field: "email", label: "Contact email", why: "Somewhere a person answers, and the address a cancellation may be sent to." },
    { field: "phone", label: "Contact phone", why: "The distance-selling rules ask for one of email or phone before an order; both is better than either." },
  ];
  if (limited) {
    labels.splice(1, 0, {
      field: "companyNumber",
      label: "Company number",
      why: "Required by the Companies Act on every business page, and what a customer checks before trusting a new shop.",
    });
  }
  return labels;
}

/** Everything a customer is owed and does not yet get. */
export function sellerGaps(seller: Seller = SELLER): SellerGap[] {
  return labelsFor(seller).filter((entry) => !String(seller[entry.field] ?? "").trim()).map((entry) => ({
    field: entry.field,
    label: entry.label,
    why: entry.why,
  }));
}

/** The published facts, in the order a customer reads them. */
export function sellerLines(seller: Seller = SELLER): { label: string; value: string }[] {
  const lines: { label: string; value: string }[] = [
    { label: "Trading as", value: seller.tradingName },
    {
      label: "Legal form",
      value: seller.legalForm === "limited" ? "Limited company" : "Sole trader (unincorporated)",
    },
  ];
  for (const entry of labelsFor(seller)) {
    const value = String(seller[entry.field] ?? "").trim();
    if (value) lines.push({ label: entry.label, value });
  }
  return lines;
}

export interface SellingGuard {
  /** May this build take a card or an order? */
  ok: boolean;
  headline: string;
  detail: string;
}

/**
 * The gate between "a shop that renders" and "a shop that sells".
 *
 * Switching selling on with a gap in the seller details is the failure mode this
 * exists to stop, so it is a refusal with the list, not a warning in a log.
 */
export function sellingGuard(seller: Seller = SELLER, selling = false): SellingGuard {
  const gaps = sellerGaps(seller);
  if (!gaps.length) {
    return { ok: true, headline: "The seller details are complete.", detail: "A customer can find who they are buying from, where to return something and who to ask." };
  }
  const list = gaps.map((gap) => `${gap.label} (${gap.why})`).join(" ");
  if (!selling) {
    return {
      ok: true,
      headline: `This build cannot sell, and does not pretend to. ${gaps.length} seller ${gaps.length === 1 ? "detail is" : "details are"} missing.`,
      detail: list,
    };
  }
  return {
    ok: false,
    headline: `Selling was switched on with ${gaps.length} seller ${gaps.length === 1 ? "detail" : "details"} missing, so the build refused.`,
    detail: list,
  };
}
