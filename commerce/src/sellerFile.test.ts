import { describe, expect, it } from "vitest";
import { SELLER, sellerGaps, sellingGuard } from "./seller";
import { flagsToSellerFile, mergeSeller, parseSellerFile } from "./sellerFile";

const filled = {
  legalForm: "limited",
  legalName: "Hearth & Grain Ltd",
  companyNumber: "12345678",
  registeredAddress: "1 Mill Lane, Leeds LS1 1AA",
  returnsAddress: "Returns, 1 Mill Lane, Leeds LS1 1AA",
  vatNumber: "Not VAT registered",
};

describe("the seller file", () => {
  it("leaves the built-in seller alone when there is no file", () => {
    const merged = mergeSeller(SELLER, null);
    expect(merged.seller).toEqual(SELLER);
    expect(merged.changed).toEqual([]);
  });

  it("fills the gaps and says what changed", () => {
    const merged = mergeSeller(SELLER, filled);
    expect(merged.seller.legalName).toBe("Hearth & Grain Ltd");
    expect(merged.seller.legalForm).toBe("limited");
    expect(merged.changed.map((entry) => entry.field)).toContain("companyNumber");
    expect(sellerGaps(merged.seller)).toEqual([]);
  });

  it("is what lets the shop sell, and the built-in seller is what stops it", () => {
    expect(sellingGuard(SELLER, true).ok).toBe(false);
    expect(sellingGuard(mergeSeller(SELLER, filled).seller, true).ok).toBe(true);
  });

  it("treats an empty string as a deliberate gap, not as no change", () => {
    const merged = mergeSeller(mergeSeller(SELLER, filled).seller, { vatNumber: "" });
    expect(merged.seller.vatNumber).toBeNull();
    expect(sellerGaps(merged.seller).map((gap) => gap.field)).toEqual(["vatNumber"]);
  });

  it("keeps a name over the door whatever the file says", () => {
    expect(mergeSeller(SELLER, { tradingName: "  " }).seller.tradingName).toBe(SELLER.tradingName);
  });

  it("reports a typo rather than silently dropping it", () => {
    /* The typo has to survive the type system to be tested at all: a file written by
       hand is not type-checked, and this is the shape of one that is not. */
    const typo = { companyNmuber: "123" } as unknown as Partial<Record<keyof typeof SELLER, unknown>>;
    expect(mergeSeller(SELLER, typo).unknown).toEqual(["companyNmuber"]);
  });

  it("describes a file it cannot read", () => {
    expect(parseSellerFile("").error).toMatch(/empty/);
    expect(parseSellerFile("{nope").error).toMatch(/not valid JSON/);
    expect(parseSellerFile("[]").error).toMatch(/not a JSON object/);
    expect(parseSellerFile('{"legalName":"X"}').file).toEqual({ legalName: "X" });
  });

  it("reads the flags the command takes", () => {
    const { file, unknown } = flagsToSellerFile(["--legal", "Hearth & Grain Ltd", "--number=12345678", "--form", "limited", "stray"]);
    expect(file.legalName).toBe("Hearth & Grain Ltd");
    expect(file.companyNumber).toBe("12345678");
    expect(file.legalForm).toBe("limited");
    expect(unknown).toEqual(["stray"]);
  });

  it("takes 'none' for VAT as the honest answer rather than a blank", () => {
    expect(flagsToSellerFile(["--vat", "none"]).file.vatNumber).toBe("Not VAT registered");
  });
});
