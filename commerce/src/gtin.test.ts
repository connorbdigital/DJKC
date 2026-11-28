import { describe, expect, it } from "vitest";
import { gtinCheckDigit, gtinProblem, isValidGtin } from "./gtin";

/**
 * A barcode is a promise that this product is that product. The check digit is
 * how the promise is kept, and it is the only part of a GTIN that can be
 * verified without talking to anybody.
 */
describe("barcodes", () => {
  it("computes the check digit the way GS1 does, at every length", () => {
    /* Known-good values from GS1's own examples: the check digit on the end of
       each body is what a scanner would confirm. */
    expect(gtinCheckDigit("9638507")).toBe(4); // GTIN-8 96385074
    expect(gtinCheckDigit("03600029145")).toBe(2); // UPC-A  036000291452
    expect(gtinCheckDigit("400638133393")).toBe(1); // EAN-13 4006381333931
    expect(gtinCheckDigit("1061414100041")).toBe(5); // GTIN-14 10614141000415
  });

  it("accepts only a complete barcode that agrees with its own check digit", () => {
    for (const good of ["96385074", "036000291452", "4006381333931", "10614141000415"]) {
      expect(isValidGtin(good), good).toBe(true);
    }
    /* One digit changed, anywhere, and it is no longer a barcode. */
    expect(isValidGtin("4006381333932")).toBe(false);
    expect(isValidGtin("96385075")).toBe(false);
  });

  it("rejects what is not a barcode at all, and says which", () => {
    expect(gtinProblem("12345")).toContain("must be 8, 12, 13 or 14");
    expect(gtinProblem("506123456789012")).toContain("15 digits");
    expect(gtinProblem("50612345678A4")).toContain("not a digit");
    expect(gtinProblem("5061234567890")).toContain("check digit fails");
    expect(gtinProblem("5061234567894")).toBeNull();
  });
});
