/**
 * The seller facts, as a file rather than a code change.
 *
 * `src/seller.ts` holds the shape of the facts and the reason each one matters.
 * This module is the door into it: a JSON file the shop owner fills in — or a
 * row of flags on `npm run seller` — which is merged over the built-in values at
 * build time. It is deliberately strict in one direction only: a value that is
 * present is used, a value that is missing is reported, and nothing is invented
 * to fill the gap. The point of the gap is that it stops the shop selling.
 */

import type { Seller } from "./seller";

/** What a seller file may contain: every field, all optional. */
export type SellerFile = Partial<Record<keyof Seller, unknown>>;

const FIELDS: (keyof Seller)[] = [
  "tradingName",
  "legalForm",
  "legalName",
  "companyNumber",
  "vatNumber",
  "registeredAddress",
  "returnsAddress",
  "email",
  "phone",
];

export interface SellerMerge {
  seller: Seller;
  /** Fields the base had that the file changed, and what they became. */
  changed: { field: keyof Seller; from: string; to: string }[];
  /** Keys in the file that are not fields — a typo, which would otherwise be silent. */
  unknown: string[];
}

const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

/**
 * Merge a seller file over the built-in seller.
 *
 * An empty string is a deliberate blank — it clears a value and puts the gap
 * back — which is why it is treated as `null` rather than ignored.
 */
export function mergeSeller(base: Seller, file: SellerFile | null | undefined): SellerMerge {
  const seller: Seller = { ...base };
  const changed: SellerMerge["changed"] = [];
  const unknown: string[] = [];
  if (file) {
    for (const [key, raw] of Object.entries(file)) {
      if (!FIELDS.includes(key as keyof Seller)) {
        unknown.push(key);
        continue;
      }
      const field = key as keyof Seller;
      const before = String(base[field] ?? "");
      const after = text(raw);
      if (after === before) continue;
      /* `tradingName` is never null: there is always a name over the door. */
      if (field === "tradingName") seller.tradingName = after || base.tradingName;
      else if (field === "legalForm") {
        /* Only the two real forms: anything else is reported, not applied,
           because a typo here would publish the wrong legal status. */
        if (after === "sole-trader" || after === "limited") seller.legalForm = after;
        else {
          unknown.push(field);
          continue;
        }
      } else seller[field] = after === "" ? null : after;
      changed.push({ field, from: before, to: after });
    }
  }
  return { seller, changed, unknown };
}

/** Parse a seller file's text, keeping what can be kept and describing what cannot. */
export function parseSellerFile(source: string): { file: SellerFile | null; error: string | null } {
  const trimmed = source.trim();
  if (!trimmed) return { file: null, error: "the file is empty" };
  try {
    const parsed = JSON.parse(trimmed) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { file: null, error: "the file is not a JSON object" };
    }
    return { file: parsed as SellerFile, error: null };
  } catch (error) {
    return { file: null, error: `the file is not valid JSON: ${(error as Error).message}` };
  }
}

/** The flags `npm run seller` accepts, mapped to fields. */
export const SELLER_FLAGS: { flag: string; field: keyof Seller; hint: string }[] = [
  { flag: "name", field: "tradingName", hint: 'the name over the door, e.g. "Hearth & Grain"' },
  { flag: "form", field: "legalForm", hint: '"sole-trader" or "limited"' },
  { flag: "legal", field: "legalName", hint: 'the name on the invoice: proprietor name (sole trader) or registered company name (limited)' },
  { flag: "number", field: "companyNumber", hint: 'the Companies House number (limited companies only), e.g. "12345678"' },
  { flag: "vat", field: "vatNumber", hint: 'the VAT number, or "none" if not registered' },
  { flag: "address", field: "registeredAddress", hint: 'the business address (sole trader) or registered office, one line, e.g. "1 Mill Lane, Leeds LS1 1AA"' },
  { flag: "returns", field: "returnsAddress", hint: "where a return actually goes, one line" },
  { flag: "email", field: "email", hint: "an address a person answers" },
  { flag: "phone", field: "phone", hint: "a number a person answers" },
];

/** Turn `--legal "X" --number 123` into a seller file. Unknown flags are reported. */
export function flagsToSellerFile(argv: string[]): { file: SellerFile; unknown: string[] } {
  const file: SellerFile = {};
  const unknown: string[] = [];
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index] ?? "";
    if (!token.startsWith("--")) {
      unknown.push(token);
      continue;
    }
    const key = token.replace(/^--/, "").split("=")[0] ?? "";
    const inline = token.includes("=") ? token.slice(token.indexOf("=") + 1) : null;
    const match = SELLER_FLAGS.find((entry) => entry.flag === key);
    if (!match) {
      unknown.push(token);
      continue;
    }
    const value = inline ?? argv[index + 1] ?? "";
    if (inline === null) index += 1;
    /* "none" is the honest answer for a shop that is not VAT registered: the page
       has to say so rather than leave the reader guessing. */
    file[match.field] = /^none$/i.test(value.trim()) ? "Not VAT registered" : value;
  }
  return { file, unknown };
}
