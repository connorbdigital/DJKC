import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_SETTINGS,
  DEFAULT_SWEEP,
  importAliExpress,
  parseBenchmarks,
  parseMinor,
  priceAgainstUkMarket,
  sweepFile,
  sweepUndercut,
  upliftNeeded,
} from "./aliExpressImport";
import { marginFor } from "./margin";
import { importCsv } from "./importProducts";
import { productFacts, deliveryLine } from "./siteModel";
import { listPrice } from "./catalog";

/**
 * The rules being tested are commercial, not technical: a line may only go on
 * the shop if the UK market allows a price at which the shop's own cost model
 * still works. Every test that matters here would fail on a shop that prices
 * as "cost × 2.2 and hope".
 */

/** The worked example people actually run, so a test and the documented output cannot drift. */
const FIXTURE = new URL("../examples/aliexpress-export-sample.csv", import.meta.url).pathname;

const HEADER = "SKU,Product Name,Price,Shipping,UK Price,Image,Category,Ships From,Orders";

const row = (over: Partial<Record<string, string>> = {}) =>
  [
    over.SKU ?? "1005001",
    over["Product Name"] ?? "Stoneware mug 350ml",
    over.Price ?? "3.20",
    over.Shipping ?? "1.80",
    over["UK Price"] ?? "18.00",
    over.Image ?? "https://ae.example/mug.jpg",
    over.Category ?? "Home",
    over["Ships From"] ?? "CN",
    over.Orders ?? "4200",
  ].join(",");

describe("reading money out of a supplier file", () => {
  it("accepts the shapes a seller actually writes", () => {
    expect(parseMinor("£12.34")).toBe(1234);
    expect(parseMinor("12,34")).toBe(1234);
    expect(parseMinor("USD 9.99")).toBe(999);
    expect(parseMinor(" 7 ")).toBe(700);
  });

  it("refuses what is not money rather than reading it as zero", () => {
    expect(parseMinor("")).toBeNull();
    expect(parseMinor("free")).toBeNull();
    expect(parseMinor("-3")).toBeNull();
  });
});

describe("pricing against the UK market", () => {
  it("prices under the UK benchmark, not at a multiple of cost", () => {
    const priced = priceAgainstUkMarket({ benchmarkMinor: 1_800, tradeMinor: 500 });
    expect(priced.ok).toBe(true);
    /* 10% under £18 is £16.20, ending .99 like a price rather than a sum. */
    expect(priced.retailMinor).toBe(1_599);
    expect(priced.retailMinor).toBeLessThan(1_800);
  });

  it("never prices above the benchmark it is trying to beat", () => {
    for (const benchmark of [999, 1_000, 1_599, 2_499, 12_999]) {
      const priced = priceAgainstUkMarket({ benchmarkMinor: benchmark, tradeMinor: 300 });
      expect(priced.retailMinor, String(benchmark)).toBeLessThan(benchmark);
    }
  });

  it("proves the margin on the market price with the shop's own cost model", () => {
    const priced = priceAgainstUkMarket({ benchmarkMinor: 1_800, tradeMinor: 500 });
    const expected = marginFor({ retailMinor: 1_599, tradeMinor: 500 });
    expect(priced.margin.profitMinor).toBe(expected.profitMinor);
    expect(priced.margin.marginBps).toBe(expected.marginBps);
  });

  it("refuses a line that cannot hold 20% at a competitive price, in numbers", () => {
    /* A £14 UK benchmark with £9 of cost: the market will not pay what the model needs. */
    const priced = priceAgainstUkMarket({ benchmarkMinor: 1_400, tradeMinor: 900 });
    expect(priced.ok).toBe(false);
    expect(priced.reason).toMatch(/£/);
    expect(priced.reason).toMatch(/%/);
    expect(priced.reason).toMatch(/Not listed/);
  });

  it("refuses a line that loses money at any price in the market", () => {
    const priced = priceAgainstUkMarket({ benchmarkMinor: 1_000, tradeMinor: 2_000 });
    expect(priced.ok).toBe(false);
    expect(priced.margin.profitable).toBe(false);
  });

  it("refuses to price against nothing at all", () => {
    const noBenchmark = priceAgainstUkMarket({ benchmarkMinor: 0, tradeMinor: 500 });
    expect(noBenchmark.ok).toBe(false);
    expect(noBenchmark.reason).toMatch(/No UK benchmark/);

    const noCost = priceAgainstUkMarket({ benchmarkMinor: 1_800, tradeMinor: 0 });
    expect(noCost.ok).toBe(false);
    expect(noCost.reason).toMatch(/landed cost/);
  });

  it("honours a deeper undercut by pricing lower, and a tighter one by pricing higher", () => {
    const deep = priceAgainstUkMarket({ benchmarkMinor: 3_000, tradeMinor: 500, settings: { undercutBps: 2_000 } });
    const shallow = priceAgainstUkMarket({ benchmarkMinor: 3_000, tradeMinor: 500, settings: { undercutBps: 1_00 } });
    expect(deep.retailMinor).toBeLessThan(shallow.retailMinor);
  });
});

describe("importing a listing export", () => {
  it("lists a line that works and writes the shop's own columns", () => {
    const result = importAliExpress(HEADER + "\n" + row());
    expect(result.stats).toMatchObject({ rows: 1, listed: 1, refused: 0 });
    const header = result.csv.split("\n")[0];
    expect(header).toContain("Product ID");
    expect(header).toContain("Origin");
    expect(result.csv).toContain("AE-STONEWARE-MUG-350ML");
    expect(result.csv).toContain("CN");
  });

  it("refuses a row with no UK benchmark rather than guessing a price", () => {
    const result = importAliExpress(HEADER + "\n" + row({ "UK Price": "" }));
    expect(result.stats.listed).toBe(0);
    expect(result.refused[0]!.reason).toMatch(/No UK benchmark/);
  });

  it("refuses a row with no image — no image, no listing", () => {
    const result = importAliExpress(HEADER + "\n" + row({ Image: "" }));
    expect(result.stats.refused).toBe(1);
    expect(result.refused[0]!.reason).toMatch(/image/i);
  });

  it("takes the lane from the seller's warehouse, so a UK-warehoused row is not filed as Chinese", () => {
    const result = importAliExpress(
      HEADER + "\n" + row({ SKU: "a", "Ships From": "United Kingdom" }) + "\n" + row({ SKU: "b", "Ships From": "CN" })
    );
    expect(result.stats.byLane).toEqual({ uk: 1, cn: 1 });
  });

  it("warns when a landed cost crosses £135, because the customer pays at the door", () => {
    const result = importAliExpress(HEADER + "\n" + row({ Price: "150.00", Shipping: "0", "UK Price": "320.00" }));
    expect(result.stats.listed).toBe(1);
    expect(result.priced[0]!.warnings.join(" ")).toMatch(/over £135/);
  });

  it("says out loud that a China-direct line is legal here and banned on eBay and Amazon", () => {
    const result = importAliExpress(HEADER + "\n" + row());
    expect(result.warnings.join(" ")).toMatch(/banned on eBay and Amazon/);
  });

  it("never invents a GTIN, an MPN or a stock count", () => {
    const result = importAliExpress(HEADER + "\n" + row());
    const cells = result.csv.split("\n")[1]!.split(",");
    /* Product ID, Name, Description, RRP, Compare At, Stock, Status, Image, Brand, Category, EAN, MPN … */
    expect(cells[5]).toBe("0"); // stock: theirs, not counted as ours
    expect(cells[8]).toBe("AliExpress"); // brand: named, not hidden
    expect(cells[10]).toBe(""); // EAN: nobody's guess
    expect(cells[11]).toBe(""); // MPN
  });

  it("produces a CSV the shop's own importer can read", () => {
    const result = importAliExpress(HEADER + "\n" + row());
    const imported = importCsv(result.csv);
    expect(imported.stats.rows).toBe(1);
    expect(imported.stats.imported).toBe(1);
    const product = imported.products[0]!;
    expect(product.attributes?.origin).toBe("cn");
    expect(listPrice(product)!.amount).toBe(1_599);
  });

  it("keeps the promise honest: a Chinese line says 10–20 days on its page", () => {
    const result = importAliExpress(HEADER + "\n" + row());
    const product = importCsv(result.csv).products[0]!;
    expect(deliveryLine(product)).toContain("10–20 working days");
    expect(deliveryLine(product)).toContain("China");
    const facts = productFacts(product);
    expect(facts.find((fact) => fact.label === "Ships from")).toBeTruthy();
    expect(facts.find((fact) => fact.label === "Import charges")!.value).toMatch(/import|duty/i);
  });

  it("leaves a UK-warehoused line on the UK promise", () => {
    const result = importAliExpress(HEADER + "\n" + row({ "Ships From": "UK warehouse" }));
    const product = importCsv(result.csv).products[0]!;
    expect(product.attributes?.origin).toBeUndefined();
    /* £15.99 is under the free-delivery threshold, so the line is the ordinary
       UK one — the point is that it is not a lane line. */
    expect(deliveryLine(product)).toMatch(/delivery · free over/);
    expect(deliveryLine(product)).not.toMatch(/dispatched from/);
  });

  it("reports a row with no name instead of dropping it silently", () => {
    const result = importAliExpress(HEADER + '\n' + row({ "Product Name": "" }));
    expect(result.stats.refused).toBe(1);
    expect(result.refused[0]!.reason).toMatch(/no product name/i);
  });

  it("defaults are a decision, and they are stated", () => {
    expect(DEFAULT_SETTINGS.undercutBps).toBe(1_000);
    expect(DEFAULT_SETTINGS.minMarginBps).toBe(2_000);
  });
});

describe("the undercut sweep", () => {
  it("prices each rung, and profit falls as the rung gets deeper", () => {
    const rungs = sweepUndercut({ benchmarkMinor: 2600, tradeMinor: 530 });
    expect(rungs.map((rung) => rung.undercutBps)).toEqual(DEFAULT_SWEEP);
    const profits = rungs.map((rung) => rung.profitMinor);
    for (let i = 1; i < profits.length; i += 1) expect(profits[i]).toBeLessThanOrEqual(profits[i - 1]!);
    expect(rungs[0]!.retailMinor).toBe(2599); // at the market, not above it
    expect(rungs.at(-1)!.retailMinor).toBe(1999);
  });

  it("marks the rungs that fail the floor instead of pretending they are listable", () => {
    /* £9.99 against a £10.50 market cannot clear 20% at any depth. */
    const rungs = sweepUndercut({ benchmarkMinor: 1050, tradeMinor: 620 });
    expect(rungs.every((rung) => !rung.ok)).toBe(true);
    expect(rungs.every((rung) => rung.profitMinor < 0 || rung.marginBps < 2_000)).toBe(true);
  });

  it("treats a zero undercut as the market price, never a penny above it", () => {
    const rungs = sweepUndercut({ benchmarkMinor: 1_999, tradeMinor: 500 });
    expect(rungs[0]!.retailMinor).toBeLessThanOrEqual(1_999);
  });
});

describe("what a deeper price has to win", () => {
  it("is the profit given up, as a share of what the deeper price still earns", () => {
    /* £9.13 an order becomes £8.32: 0.81/8.32 = 9.7% more orders to break even. */
    expect(upliftNeeded(913, 832)).toBe(974);
  });

  it("agrees that giving up half the profit needs twice the orders", () => {
    expect(upliftNeeded(800, 400)).toBe(10_000);
    expect(upliftNeeded(400, 400)).toBe(0);
  });

  it("refuses to put a number on a loss, because no uplift fixes one", () => {
    expect(upliftNeeded(900, -50)).toBeNull();
    expect(upliftNeeded(0, 300)).toBeNull();
  });
});

describe("sweeping the whole file", () => {
  const text = readFileSync(FIXTURE, "utf8");

  it("lists fewer lines and earns less per line as the undercut deepens", () => {
    const rows = sweepFile(text);
    expect(rows[0]!.undercutBps).toBe(0);
    expect(rows[0]!.listed).toBeGreaterThanOrEqual(rows.at(-1)!.listed);
    expect(rows[0]!.profitMinor).toBeGreaterThan(rows.at(-1)!.profitMinor);
  });

  it("carries the marking for the setting in force, so the table shows where you are", () => {
    const rows = sweepFile(text, { settings: { undercutBps: 1_250 } });
    expect(rows.find((row) => row.undercutBps === 1_250)).toBeTruthy();
  });
});

describe("pricing a bulk pull", () => {
  const bulk = [
    HEADER,
    row({ SKU: "111", "UK Price": "18.00" }),
    /* no UK price, because the seller could not have one */
    [ "222", "Cane laundry basket", "4.60", "1.20", "", "https://ae.example/basket.jpg", "Home", "CN", "900" ].join(","),
    [ "333", "Jute doormat", "3.10", "1.90", "", "https://ae.example/doormat.jpg", "Home", "UK", "5100" ].join(","),
  ].join("\n");

  it("writes a to-do of exactly the rows nobody has priced yet", () => {
    const result = importAliExpress(bulk);
    expect(result.needsBenchmark.map((todo) => todo.sku)).toEqual(["222", "333"]);
    const lines = result.todoCsv.trim().split("\n");
    expect(lines[0]).toBe("SKU,Product Name,UK Price,Benchmark URL");
    expect(lines).toHaveLength(3);
    expect(lines[1]).toContain("Cane laundry basket");
  });

  it("reads a benchmark file keyed by SKU, whatever case the SKU is in", () => {
    const table = parseBenchmarks("SKU,UK Price,Benchmark URL\n222,24.00,https://www.dunelm.com/x\n333,,https://example.com/y\n");
    expect(table.size).toBe(1); // the blank price is not a benchmark
    expect(table.get("222")?.priceMinor).toBe(2_400);
    expect(table.get(" 222 ")?.source).toContain("dunelm");
    expect(table.get("333")).toBeUndefined();
  });

  it("prices the row from the to-do once it comes back filled in", () => {
    const benchmarks = parseBenchmarks("SKU,UK Price,Benchmark URL\n222,24.00,https://www.dunelm.com/x\n333,19.00,https://www.therange.co.uk/y\n");
    const result = importAliExpress(bulk, {}, { benchmarks });
    expect(result.needsBenchmark).toEqual([]);
    expect(result.priced.map((line) => line.name).sort()).toEqual(["Cane laundry basket", "Jute doormat", "Stoneware mug 350ml"]);
  });

  it("still refuses a row nobody can price, rather than guessing one", () => {
    const result = importAliExpress(bulk, {}, { benchmarks: parseBenchmarks("SKU,UK Price\n222,24.00\n") });
    expect(result.stats.listed).toBe(2);
    expect(result.refused.map((refusal) => refusal.sku)).toContain("333");
    expect(result.refused.find((refusal) => refusal.sku === "333")?.reason).toMatch(/No UK benchmark price/);
  });
});

describe("a pull the size of a category, not a shortlist", () => {
  it("handles five thousand rows without falling over", () => {
    const lines = [HEADER];
    for (let i = 0; i < 5_000; i += 1) {
      lines.push([`${9_000_000 + i}`, `Wholesale line ${i}`, "4.00", "1.00", "22.00", `https://ae.example/${i}.jpg`, "Home", "CN", "900"].join(","));
    }
    const started = Date.now();
    const result = importAliExpress(lines.join("\n"));
    expect(result.stats.rows).toBe(5_000);
    expect(result.stats.listed).toBeGreaterThan(4_000);
    expect(Date.now() - started).toBeLessThan(5_000);
  });
});
