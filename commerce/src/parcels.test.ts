import { describe, expect, it } from "vitest";
import { IMPORT_THRESHOLD_MINOR, parcelsOf, parcelsText } from "../lib/parcels.js";

const catalogue = [
  { id: "UK-1", origin: undefined },
  { id: "UK-2" },
  { id: "CN-1", origin: "cn" },
  { id: "CN-2", origin: "cn" },
  { id: "EU-1", origin: "eu" },
];

const line = (id: string, priceMinor: number, qty = 1) => ({ id, qty, lineMinor: priceMinor * qty });

describe("a basket is a parcel, not a list of items", () => {
  it("treats two £90 lines from one warehouse as one £180 consignment", () => {
    const summary = parcelsOf([line("CN-1", 9000), line("CN-2", 9000)], catalogue);
    expect(summary.parcels).toHaveLength(1);
    expect(summary.parcels[0]!.valueMinor).toBe(18_000);
    expect(summary.crossing).toBe(1);
    expect(summary.blocked).toBe(true);
    expect(summary.headline).toContain("may be collected before delivery");
    expect(summary.atDoor?.fromMinor).toBeGreaterThan(0);
  });

  it("does not apply one product's threshold to another product's parcel", () => {
    const two = parcelsOf([line("CN-1", 9000), line("CN-2", 9000)], catalogue);
    const one = parcelsOf([line("CN-1", 9000), line("UK-1", 9000)], catalogue);
    expect(two.blocked).toBe(true);
    expect(one.blocked).toBe(false);
    expect(one.parcels).toHaveLength(2);
  });

  it("keeps UK stock free of the rule, whatever the basket is worth", () => {
    const summary = parcelsOf([line("UK-1", 90_000), line("UK-2", 40_000)], catalogue);
    expect(summary.foreign).toBe(0);
    expect(summary.blocked).toBe(false);
    expect(summary.atDoor).toBeNull();
    expect(summary.headline).toContain("UK stock");
  });

  it("puts the UK first and the heaviest foreign parcel next", () => {
    const summary = parcelsOf([line("EU-1", 5000), line("CN-1", 20_000), line("UK-1", 1000)], catalogue);
    expect(summary.parcels.map((parcel) => parcel.origin)).toEqual(["uk", "cn", "eu"]);
    expect(summary.parcels[0]!.crosses).toBe(false);
    expect(summary.parcels[1]!.crosses).toBe(true);
  });

  it("says the estimate is somebody else's charge, not a price", () => {
    const summary = parcelsOf([line("CN-1", 20_000)], catalogue);
    expect(summary.detail).toMatch(/duty/i);
    expect(summary.detail).toMatch(/handling/i);
    expect(summary.advice.join(" ")).toMatch(/split/i);
    expect(parcelsText(summary)).toContain("200.00");
  });

  it("knows the threshold HMRC set", () => {
    expect(IMPORT_THRESHOLD_MINOR).toBe(13_500);
    const justUnder = parcelsOf([line("CN-1", 13_499)], catalogue);
    const atIt = parcelsOf([line("CN-1", 13_500)], catalogue);
    expect(justUnder.blocked).toBe(false);
    expect(atIt.blocked).toBe(true);
  });

  it("says an empty basket is no parcel at all", () => {
    const summary = parcelsOf([], catalogue);
    expect(summary.parcels).toHaveLength(0);
    expect(summary.advice[0]).toContain("no parcel");
    expect(summary.blocked).toBe(false);
  });

  it("defaults a product with no stated warehouse to the UK, and never guesses abroad", () => {
    const summary = parcelsOf([line("UK-1", 1000), line("NOT-IN-CATALOGUE", 1000)], catalogue);
    expect(summary.foreign).toBe(0);
    expect(summary.parcels).toHaveLength(1);
  });
});
