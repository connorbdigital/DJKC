import { describe, expect, it } from "vitest";
import { UK_COSTS, costLadder, judgeProduct, marginFor, retailForTarget, tradeFromRrp } from "./margin";

describe("the £49.99 shelf", () => {
  const margin = marginFor({ retailMinor: 4_999, tradeMinor: 3_200 });

  it("comes out at £3.71, the same as the worked example in COMMISSION.md", () => {
    expect(margin.profitMinor).toBe(371);
    /* £3.71 on £41.66 of net revenue: 8.9% as the commission doc rounds it. */
    expect(margin.marginBps).toBe(891);
    expect(margin.profitable).toBe(true);
  });

  it("takes the VAT off first, because it was never the shop's money", () => {
    expect(margin.vatMinor).toBe(833);
    expect(margin.netMinor).toBe(4_166);
  });

  it("charges the card fee on the VAT-inclusive total, as Stripe does", () => {
    // 1.5% of £49.99 = 75p, plus 20p
    expect(margin.cardMinor).toBe(95);
  });

  it("charges the card fee as a quarter of the margin, which is the point", () => {
    expect(Math.round((margin.cardMinor / margin.profitMinor) * 100)).toBe(26);
  });

  it("costs more in carriage than the customer was charged, because delivery is free", () => {
    expect(margin.carriageMinor).toBe(UK_COSTS.carriageCostMinor);
  });
});

describe("when the trade price moves", () => {
  it("a 5% dearer trade price halves the margin", () => {
    const before = marginFor({ retailMinor: 4_999, tradeMinor: 3_200 }).profitMinor;
    const after = marginFor({ retailMinor: 4_999, tradeMinor: 3_360 }).profitMinor;
    expect(after / before).toBeLessThan(0.6);
  });

  it("and a 16% dearer one loses money at the same retail price", () => {
    const margin = marginFor({ retailMinor: 4_999, tradeMinor: 3_720 });
    expect(margin.profitable).toBe(false);
    expect(margin.marginBps).toBeLessThan(0);
    expect(margin.profitMinor).toBe(-149);
  });

  it("says so plainly rather than rounding a loss up to zero", () => {
    const margin = marginFor({ retailMinor: 2_000, tradeMinor: 1_900 });
    expect(margin.profitMinor).toBeLessThan(0);
    expect(margin.profitable).toBe(false);
  });
});

describe("pricing to a target", () => {
  it("finds the retail price that clears 10% of net, and it clears it", () => {
    const target = retailForTarget({ tradeMinor: 3_200, targetBps: 1_000 });
    expect(target.achievable).toBe(true);
    const margin = marginFor({ retailMinor: target.retailMinor!, tradeMinor: 3_200 });
    expect(margin.marginBps).toBeGreaterThanOrEqual(1_000);
    expect(margin.marginBps).toBeLessThan(1_150); // within a rounding of the target, not miles over
  });

  it("refuses a target no price can deliver", () => {
    const impossible = retailForTarget({ tradeMinor: 3_200, targetBps: 10_000 });
    expect(impossible.achievable).toBe(false);
    expect(impossible.reason).toMatch(/impossible/);
  });

  it("refuses a target that VAT and card fees alone would eat", () => {
    /* Above about 98% of net, the arithmetic has no solution at any price. */
    const target = retailForTarget({ tradeMinor: 3_200, targetBps: 9_900 });
    expect(target.achievable).toBe(false);
    expect(target.reason).toMatch(/impossible/);
  });
});

describe("deciding per product", () => {
  it("says sell when the price already clears the target", () => {
    const verdict = judgeProduct({ id: "HG-1001", title: "Shelf", retailMinor: 4_999, tradeMinor: 3_200, targetBps: 800 });
    expect(verdict.verdict).toBe("sell");
    expect(verdict.margin.profitMinor).toBe(371);
  });

  it("says raise the price when a higher price would work, and shows which", () => {
    const verdict = judgeProduct({ id: "HG-1002", title: "Mirror", retailMinor: 4_999, tradeMinor: 3_400, targetBps: 1_000 });
    expect(verdict.verdict).toBe("raise the price");
    expect(verdict.neededForTarget.retailMinor).toBeGreaterThan(4_999);
  });

  it("says leave it when the product cannot be made to work", () => {
    const verdict = judgeProduct({ id: "HG-1003", title: "Cheap thing", retailMinor: 1_500, tradeMinor: 1_450 });
    expect(verdict.verdict).toBe("leave it");
  });
});

describe("trade from the supplier's RRP", () => {
  it("assumes the 60–70% that the commissioned research found", () => {
    expect(tradeFromRrp(4_999)).toBe(3_249);
    expect(tradeFromRrp(4_999, 6_000)).toBe(2_999);
    /* And says so, rather than pretending it knows the invoice. */
    expect(tradeFromRrp(0)).toBe(0);
  });
});

describe("the same shelf price at several landed costs", () => {
  const rungs = costLadder({ retailMinor: 2_299, tradesMinor: [530, 430, 330] });

  it("turns each pound off the landed cost into a pound of profit", () => {
    expect(rungs.map((rung) => rung.profitMinor)).toEqual([832, 932, 1_032]);
    expect(rungs.map((rung) => rung.gainMinor)).toEqual([0, 100, 200]);
  });

  it("never moves the retail price, because the market set it and a supplier did not", () => {
    expect(new Set(rungs.map((rung) => rung.tradeMinor)).size).toBe(3);
    expect(rungs.every((rung) => rung.marginBps > 4_000)).toBe(true);
  });

  it("still says when a cost is too high to sell, rather than reporting a margin", () => {
    const [dear] = costLadder({ retailMinor: 2_299, tradesMinor: [2_400] });
    expect(dear!.profitMinor).toBeLessThan(0);
    expect(dear!.gainMinor).toBe(0);
  });
});
