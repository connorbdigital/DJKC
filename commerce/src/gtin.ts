/**
 * Barcodes, and the one thing a barcode has to be.
 *
 * GTIN-8, 12, 13 and 14 all end in a check digit computed from the digits
 * before it. A number that fails the check is not a barcode: it is a typo, a
 * truncated scan, or a value somebody invented. Google does not silently ignore
 * those — it demotes or disapproves the item — and a made-up barcode can attach
 * your listing to somebody else's product, which is worse than having none.
 *
 * So the rule everywhere in this codebase: a GTIN is used only if the check digit
 * proves it is real; otherwise the product is published as *having no barcode*
 * (`identifier_exists: no`) and the reason is reported.
 */

const LENGTHS = new Set([8, 12, 13, 14]);

/**
 * The check digit for a GTIN body (everything except the last digit).
 *
 * Weights run 3,1,3,1 from the rightmost body digit, which is the same rule
 * whether the total is 8, 12, 13 or 14 digits long — the reason a single
 * function covers all four lengths.
 */
export const gtinCheckDigit = (body: string): number => {
  let sum = 0;
  for (let index = 0; index < body.length; index += 1) {
    const digit = Number(body[body.length - 1 - index]);
    sum += digit * (index % 2 === 0 ? 3 : 1);
  }
  return (10 - (sum % 10)) % 10;
};

/** True only for a complete, correctly check-digited GTIN-8/12/13/14. */
export const isValidGtin = (value: string): boolean => {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return false;
  if (!LENGTHS.has(trimmed.length)) return false;
  return gtinCheckDigit(trimmed.slice(0, -1)) === Number(trimmed.slice(-1));
};

/**
 * Why a value was rejected, in the words used in feed warnings and building
 * output. Returns `null` for a valid GTIN.
 */
export const gtinProblem = (value: string): string | null => {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return "GTIN contains something that is not a digit";
  if (!LENGTHS.has(trimmed.length)) return `GTIN is ${trimmed.length} digits; it must be 8, 12, 13 or 14`;
  const expected = gtinCheckDigit(trimmed.slice(0, -1));
  if (expected !== Number(trimmed.slice(-1))) {
    return `GTIN check digit fails: ${trimmed} should end in ${expected}`;
  }
  return null;
};
