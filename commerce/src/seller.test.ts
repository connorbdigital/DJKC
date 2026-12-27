import { describe, expect, it } from "vitest";
import { SELLER, sellerGaps, sellerLines, sellingGuard, type Seller } from "./seller";

const complete: Seller = {
  tradingName: "Hearth & Grain",
  legalForm: "limited",
  legalName: "Hearth & Grain Ltd",
  companyNumber: "12345678",
  vatNumber: "GB123456789",
  registeredAddress: "1 Warehouse Lane, Leeds LS1 1AA",
  returnsAddress: "Returns, Unit 4, Leeds LS2 2BB",
  email: "hello@example.com",
  phone: "+44 113 000 0000",
};

describe("who the customer is buying from", () => {
  it("names every gap, and says what the customer is owed", () => {
    const gaps = sellerGaps(SELLER);
    expect(gaps.map((gap) => gap.field)).toEqual(["legalName", "vatNumber", "registeredAddress", "returnsAddress"]);
    for (const gap of gaps) expect(gap.why.length).toBeGreaterThan(20);
  });

  it("publishes only the facts that exist", () => {
    const lines = sellerLines(SELLER);
    expect(lines[0]).toEqual({ label: "Trading as", value: "Hearth & Grain" });
    expect(lines.map((line) => line.label)).not.toContain("Company number");
    expect(lines.map((line) => line.label)).toContain("Contact email");
  });

  it("lets a demonstration shop render, and says why it cannot sell", () => {
    const guard = sellingGuard(SELLER, false);
    expect(guard.ok).toBe(true);
    expect(guard.headline).toContain("cannot sell");
    expect(guard.detail).toContain("Proprietor name");
  });

  it("refuses to switch selling on while a detail is missing", () => {
    const guard = sellingGuard(SELLER, true);
    expect(guard.ok).toBe(false);
    expect(guard.headline).toContain("refused");
    expect(guard.detail).toContain("Returns address");
  });

  it("lets a sole trader pass without a company number, because there is none", () => {
    const soleTrader: Seller = {
      ...complete,
      legalForm: "sole-trader",
      legalName: "Jane Smith",
      companyNumber: null,
    };
    expect(sellerGaps(soleTrader)).toEqual([]);
    expect(sellingGuard(soleTrader, true)).toMatchObject({ ok: true });
    const labels = sellerLines(soleTrader).map((line) => line.label);
    expect(labels).toContain("Legal form");
    expect(labels).toContain("Business address");
    expect(labels).not.toContain("Company number");
  });

  it("passes a complete seller, and treats whitespace as missing", () => {
    expect(sellingGuard(complete, true)).toMatchObject({ ok: true });
    const nearly = { ...complete, companyNumber: "   " };
    expect(sellerGaps(nearly).map((gap) => gap.field)).toEqual(["companyNumber"]);
  });
});
