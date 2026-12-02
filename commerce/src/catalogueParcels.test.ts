import { describe, expect, it } from "vitest";
import { CATALOGUE } from "../lib/catalogue.js";
import { parcelsOf } from "../lib/parcels.js";
import { priceBasket } from "../lib/pricing.js";

describe("the real catalogue, as parcels", () => {
  it("makes one UK parcel out of a basket of stock, and blocks nothing", () => {
    const priced = priceBasket(CATALOGUE, [
      { id: "HG-1001", qty: 1 },
      { id: "HG-1002", qty: 2 },
    ]);
    const parcels = parcelsOf(priced.lines ?? [], CATALOGUE);
    expect(parcels.parcels).toHaveLength(1);
    expect(parcels.parcels[0]!.origin).toBe("uk");
    expect(parcels.blocked).toBe(false);
  });
});
