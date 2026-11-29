import { describe, expect, it } from "vitest";
import {
  IMPORT_THRESHOLD_MINOR,
  LANES,
  PARTNERS,
  STOCKED_LANES,
  deliveryPromise,
  importChargesFor,
  laneById,
  partnersIn,
  type LaneId,
} from "./lanes";

/**
 * The lanes are the shop's promises about distance, and the failure being guarded
 * against is not a typo — it is a plausible sentence that is wrong: a US parcel
 * promised in three days, a Chinese one promised without duty, or a partner
 * marked "verified" because it was remembered rather than read.
 */

const ids: LaneId[] = ["uk", "eu", "us", "cn"];

describe("the four lanes", () => {
  it("covers exactly the four countries a parcel can leave from", () => {
    expect(LANES.map((lane) => lane.id)).toEqual(ids);
  });

  it("never promises a window backwards or zero-length", () => {
    for (const lane of LANES) {
      expect(lane.days[0], lane.id).toBeGreaterThan(0);
      expect(lane.days[1], lane.id).toBeGreaterThanOrEqual(lane.days[0]);
    }
  });

  it("gets slower the further the parcel travels", () => {
    const order = ids.map((id) => laneById(id).days[0]);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("says where each parcel leaves from, in words, not a code", () => {
    for (const lane of LANES) {
      expect(lane.shipsFrom.length, lane.id).toBeGreaterThan(8);
      expect(lane.customs.length, lane.id).toBeGreaterThan(20);
      expect(lane.returnsTo.length, lane.id).toBeGreaterThan(20);
      expect(lane.cannotPromise.length, lane.id).toBeGreaterThan(20);
    }
  });

  it("writes the delivery promise in working days", () => {
    expect(deliveryPromise("uk")).toBe("2–4 working days");
    expect(deliveryPromise("cn")).toBe("10–20 working days");
  });

  it("refuses a lane it does not have", () => {
    expect(() => laneById("mars" as LaneId)).toThrow(/unknown lane/);
  });
});

describe("import charges", () => {
  it("sets the threshold at £135, in pence", () => {
    expect(IMPORT_THRESHOLD_MINOR).toBe(13_500);
  });

  it("never charges the customer anything for UK stock, at any value", () => {
    for (const value of [0, 5_000, 13_499, 13_500, 500_000]) {
      const charge = importChargesFor("uk", value);
      expect(charge.applies, String(value)).toBe(false);
      expect(charge.headline).toMatch(/already in the UK/);
    }
  });

  it("says duty does not apply under the threshold, without pretending the goods are local", () => {
    for (const id of ["eu", "us", "cn"] as LaneId[]) {
      const charge = importChargesFor(id, 9_000);
      expect(charge.applies, id).toBe(false);
      expect(charge.headline, id).toMatch(/VAT is charged at checkout/);
      expect(charge.detail, id).not.toMatch(/already in the UK/);
    }
  });

  it("warns about VAT, duty and the carrier's fee at the threshold and above", () => {
    for (const id of ["eu", "us", "cn"] as LaneId[]) {
      const atThreshold = importChargesFor(id, IMPORT_THRESHOLD_MINOR);
      expect(atThreshold.applies, id).toBe(true);
      expect(atThreshold.headline, id).toMatch(/import/);
      expect(atThreshold.detail, id).toMatch(/20%/);
      expect(atThreshold.detail, id).toMatch(/duty/i);
      expect(atThreshold.detail, id).toMatch(/£8–£12/);
      expect(importChargesFor(id, 900_000).applies, id).toBe(true);
    }
  });

  it("counts the consignment, not the item — two £90 chairs are an import", () => {
    expect(importChargesFor("cn", 9_000).applies).toBe(false);
    expect(importChargesFor("cn", 9_000 * 2).applies).toBe(true);
  });
});

describe("the partners", () => {
  it("gives every lane at least one warehouse or agent to work with", () => {
    for (const id of ids) expect(partnersIn(id).length, id).toBeGreaterThan(0);
  });

  it("lists each partner once", () => {
    const names = PARTNERS.map((partner) => partner.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("never claims a fact came off a partner's own page without a page to point at", () => {
    for (const partner of PARTNERS) {
      expect(partner.url, partner.name).toMatch(/^https:\/\//);
      expect(partner.verified === "own-site" || partner.verified === "not re-checked", partner.name).toBe(true);
      expect(partner.holds.length, partner.name).toBeGreaterThan(10);
      expect(partner.use.length, partner.name).toBeGreaterThan(10);
    }
  });

  it("keeps the honest split visible: some checked, some only remembered", () => {
    const own = PARTNERS.filter((partner) => partner.verified === "own-site");
    expect(own.length).toBeGreaterThanOrEqual(3);
    /* If every partner were suddenly "verified", this file would be lying. */
    expect(own.length).toBeLessThan(PARTNERS.length);
  });

  it("does not pretend AliExpress is a fulfilment partner", () => {
    const ali = PARTNERS.find((partner) => partner.name === "AliExpress")!;
    expect(ali.region).toBe("cn");
    expect(ali.use).toMatch(/sample/i);
    expect(ali.use).toMatch(/banned/i);
  });

  it("stocks only the UK lane today, and says so rather than implying four", () => {
    expect(STOCKED_LANES).toEqual(["uk"]);
  });
});
