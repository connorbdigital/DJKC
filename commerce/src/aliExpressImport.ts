import { marginFor, retailForTarget, type Margin } from "./margin";
import type { CostModel } from "./margin";
import { parseCsv, valueFor, type Row } from "./csv";
import { laneFrom, type LaneId } from "./lanes";

/**
 * AliExpress, priced from the market instead of from the cost.
 *
 * The usual dropshipping arithmetic is "cost × 2.2 and hope", which produces a
 * shop that is either too expensive to sell or too cheap to live. This does the
 * opposite: a UK listing of the same product sets the ceiling, the shop's own
 * cost model (`margin.ts`) decides whether the gap is enough, and a line that
 * cannot be both competitive and profitable is **refused with the numbers**
 * rather than quietly listed at a loss.
 *
 * Three rules, in order:
 *
 *  1. No UK benchmark, no listing. A price with nothing to compare it to is a
 *     guess wearing a price tag.
 *  2. Price at the benchmark minus an undercut — the market decides, not the cost.
 *  3. Prove the margin on that price. If it fails the floor, the line is refused
 *     and the refusal says what price would have worked and what the market allows.
 *
 * The output is a catalogue CSV in this shop's own columns, so the existing
 * importer validates it and the existing build renders it. Discovery stays on
 * AliExpress; nothing is bought or listed by this file.
 */

export interface AliExpressSettings {
  /** How deep below the UK benchmark to price, in basis points. */
  undercutBps: number;
  /** The net margin a line must clear before it may be listed. */
  minMarginBps: number;
  /** Cost model overrides — the same one the margin report uses. */
  model?: Partial<CostModel>;
  /** Prefix for generated product IDs, so an imported line is never mistaken for a hand-written one. */
  idPrefix: string;
}

export const DEFAULT_SETTINGS: AliExpressSettings = {
  undercutBps: 1_000, // 10% below the cheapest UK listing we can find
  minMarginBps: 2_000, // 20% of net revenue
  idPrefix: "AE",
};

export interface MarketPrice {
  /** What the same product sells for in the UK, in pence. */
  benchmarkMinor: number;
  /** What this shop would charge, in pence. */
  retailMinor: number;
  /** Item plus carriage from the seller, in pence. */
  tradeMinor: number;
  margin: Margin;
  ok: boolean;
  /** Why it was refused, in numbers rather than adjectives. */
  reason?: string;
}

/** Ends .99 — a price people read as a price, not a calculation. */
const toNinetyNine = (minor: number) => Math.floor(minor / 100) * 100 + 99;

/**
 * Price against the UK market, then test the margin on that price.
 *
 * `retailForTarget` is used only to *explain* a refusal: it answers "what would
 * this have to cost to work", which is the number that tells you whether the
 * product is wrong or the supplier is.
 */
export function priceAgainstUkMarket(input: {
  benchmarkMinor: number;
  tradeMinor: number;
  settings?: Partial<AliExpressSettings>;
}): MarketPrice {
  const settings = { ...DEFAULT_SETTINGS, ...input.settings };
  const benchmarkMinor = Math.max(0, Math.round(input.benchmarkMinor));
  const tradeMinor = Math.max(0, Math.round(input.tradeMinor));

  if (!benchmarkMinor || !tradeMinor) {
    const margin = marginFor({ retailMinor: benchmarkMinor, tradeMinor, model: settings.model });
    return {
      benchmarkMinor,
      retailMinor: benchmarkMinor,
      tradeMinor,
      margin,
      ok: false,
      reason: !benchmarkMinor
        ? "No UK benchmark price — nothing to price against, so nothing goes on the shop."
        : "No cost from the listing — without a landed cost there is no margin to prove.",
    };
  }

  const ceiling = Math.round((benchmarkMinor * (10_000 - settings.undercutBps)) / 10_000);
  const retailMinor = Math.max(99, nextPrice(toNinetyNine(ceiling), ceiling));
  const margin = marginFor({ retailMinor, tradeMinor, model: settings.model });

  if (margin.profitMinor <= 0) {
    const needed = retailForTarget({ tradeMinor, targetBps: settings.minMarginBps, model: settings.model });
    const needs = needed.retailMinor ? `£${(needed.retailMinor / 100).toFixed(2)}` : "no price";
    return {
      benchmarkMinor,
      retailMinor,
      tradeMinor,
      margin,
      ok: false,
      reason: `At £${(retailMinor / 100).toFixed(2)} — ${(settings.undercutBps / 100).toFixed(0)}% under a £${(benchmarkMinor / 100).toFixed(2)} UK benchmark — this loses ${(Math.abs(margin.profitMinor) / 100).toFixed(2)} an order. It would need ${needs}, which is above the market. Not listed.`,
    };
  }

  if (margin.marginBps < settings.minMarginBps) {
    const needed = retailForTarget({ tradeMinor, targetBps: settings.minMarginBps, model: settings.model });
    const needs = needed.retailMinor ? `£${(needed.retailMinor / 100).toFixed(2)}` : "no achievable price";
    return {
      benchmarkMinor,
      retailMinor,
      tradeMinor,
      margin,
      ok: false,
      reason: `Only ${(margin.marginBps / 100).toFixed(1)}% net at £${(retailMinor / 100).toFixed(2)}; this shop lists nothing under ${(settings.minMarginBps / 100).toFixed(0)}%. It needs ${needs} against a £${(benchmarkMinor / 100).toFixed(2)} benchmark. Not listed.`,
    };
  }

  return { benchmarkMinor, retailMinor, tradeMinor, margin, ok: true };
}

/** Keep the .99 ending without ever pricing above the ceiling the market allows. */
function nextPrice(candidate: number, ceiling: number): number {
  if (candidate <= ceiling) return candidate;
  /* ceiling under a pound: give up the .99 rather than the margin. */
  return Math.min(ceiling, Math.max(99, candidate - 100));
}

/**
 * The discount sweep: what a deeper undercut does to the money.
 *
 * A 10% undercut is a *conversion* decision, not a profit decision. Profit per
 * order peaks at the shallowest price the market will tolerate, and every extra
 * percent of discount buys fewer pounds of profit. So the only honest question is
 * "how many more orders does this discount have to win to pay for itself", and
 * that is arithmetic, not opinion — `upliftNeeded` answers it exactly.
 */
export interface SweepPoint {
  undercutBps: number;
  retailMinor: number;
  profitMinor: number;
  marginBps: number;
  /** Whether the line survives the minimum-margin floor at this price. */
  ok: boolean;
}

/** Zero (at the market), then 5%, 7.5%, 10%, 12.5%, 15%, 20% under it. */
export const DEFAULT_SWEEP = [0, 500, 750, 1_000, 1_250, 1_500, 2_000];

export function sweepUndercut(input: {
  benchmarkMinor: number;
  tradeMinor: number;
  undercutsBps?: number[];
  settings?: Partial<AliExpressSettings>;
}): SweepPoint[] {
  const merged = { ...DEFAULT_SETTINGS, ...input.settings };
  return (input.undercutsBps ?? DEFAULT_SWEEP).map((undercutBps) => {
    const priced = priceAgainstUkMarket({
      benchmarkMinor: input.benchmarkMinor,
      tradeMinor: input.tradeMinor,
      settings: { ...merged, undercutBps },
    });
    return {
      undercutBps,
      retailMinor: priced.retailMinor,
      profitMinor: priced.margin.profitMinor,
      marginBps: priced.margin.marginBps,
      ok: priced.ok,
    };
  });
}

/**
 * How many extra orders a deeper price has to win before it beats the shallower
 * one, in basis points of order volume. £4 an order at 10% under vs £4.80 at 5%
 * under needs 20% more orders to break even; anything less and the discount was a
 * donation. Null when either price loses money — there is no uplift worth a loss.
 */
export function upliftNeeded(profitShallowMinor: number, profitDeepMinor: number): number | null {
  if (profitShallowMinor <= 0 || profitDeepMinor <= 0) return null;
  return Math.round(((profitShallowMinor - profitDeepMinor) / profitDeepMinor) * 10_000);
}

export interface SweepTotals {
  undercutBps: number;
  listed: number;
  /** Profit if exactly one of every listable line sells, in pence. */
  profitMinor: number;
  averageMarginBps: number;
}

/** Run the whole file at each undercut, so the table answers the file, not a row. */
export function sweepFile(text: string, input: { undercutsBps?: number[]; settings?: Partial<AliExpressSettings> } = {}): SweepTotals[] {
  return (input.undercutsBps ?? DEFAULT_SWEEP).map((undercutBps) => {
    const result = importAliExpress(text, { ...input.settings, undercutBps });
    const profitMinor = result.priced.reduce((sum, line) => sum + line.profitMinor, 0);
    const averageMarginBps = result.priced.length
      ? Math.round(result.priced.reduce((sum, line) => sum + line.marginBps, 0) / result.priced.length)
      : 0;
    return { undercutBps, listed: result.priced.length, profitMinor, averageMarginBps };
  });
}

export interface PricedLine {
  sku: string;
  name: string;
  lane: LaneId;
  benchmarkMinor: number;
  retailMinor: number;
  tradeMinor: number;
  marginBps: number;
  profitMinor: number;
  warnings: string[];
}

export interface Refusal {
  sku: string;
  name: string;
  reason: string;
}

export interface AliExpressImport {
  /** The catalogue CSV, in this shop's columns, with an Origin column. */
  csv: string;
  priced: PricedLine[];
  refused: Refusal[];
  warnings: string[];
  /** Rows waiting on a UK price, and the same rows as a file to fill in. */
  needsBenchmark: BenchmarkTodo[];
  todoCsv: string;
  stats: { rows: number; listed: number; refused: number; byLane: Record<string, number> };
}

/**
 * The benchmark file: the one piece of work that cannot be automated.
 *
 * A UK price is a judgement — is this the same material, the same size, the same
 * pack count? — so the flow is built to let that judgement happen in a
 * spreadsheet, in bulk, over a week, instead of blocking the import. Pull the
 * listings, let the tool write a to-do of every row that needs a price, fill it
 * in, run it again with `--benchmarks`.
 */
export interface Benchmark {
  priceMinor: number;
  /** Where the price came from, so the row can be defended later. */
  source: string;
}

export interface BenchmarkTable {
  get(sku: string): Benchmark | undefined;
  size: number;
}

const BENCHMARK_COLUMNS = {
  sku: ["sku", "product id", "item id", "id"],
  price: ["uk price", "benchmark", "market price", "uk benchmark", "uk retail"],
  source: ["benchmark url", "url", "source", "link", "where"],
};

/** Reads `SKU,UK Price,Benchmark URL` — the only three columns that matter here. */
export function parseBenchmarks(text: string): BenchmarkTable {
  const table = parseCsv(text);
  const bySku = new Map<string, Benchmark>();
  for (const row of table.rows) {
    const sku = valueFor(row, BENCHMARK_COLUMNS.sku).trim();
    const priceMinor = parseMinor(valueFor(row, BENCHMARK_COLUMNS.price));
    if (!sku || priceMinor === null || priceMinor <= 0) continue;
    bySku.set(sku.toLowerCase(), { priceMinor, source: valueFor(row, BENCHMARK_COLUMNS.source).trim() });
  }
  return { get: (sku: string) => bySku.get(sku.trim().toLowerCase()), size: bySku.size };
}

export interface ImportOptions {
  /** Prices filled in elsewhere, keyed by the supplier's SKU. */
  benchmarks?: BenchmarkTable;
}

/** A row the shop cannot price yet, because nobody has said what it sells for in the UK. */
export interface BenchmarkTodo {
  sku: string;
  name: string;
  url: string;
}

const COLUMNS = {
  sku: ["sku", "product id", "item id", "id"],
  name: ["product name", "name", "title", "subject"],
  cost: ["price", "cost", "unit price", "supplier price"],
  shipping: ["shipping", "shipping cost", "freight", "delivery cost"],
  benchmark: ["uk price", "uk benchmark", "benchmark", "market price", "uk retail", "uk rrp"],
  image: ["image", "image url", "main image", "picture"],
  shipsFrom: ["ships from", "warehouse", "ship from", "origin"],
  url: ["url", "product url", "link", "listing"],
  orders: ["orders", "sold", "total orders"],
  category: ["category", "categories", "product type"],
};

/** Money in a supplier file arrives as "£12.34", "12,34", "USD 9.99" or nonsense. */
export const parseMinor = (raw: string): number | null => {
  const text = String(raw ?? "").replace(/[^\d.,-]/g, "").trim();
  if (!text) return null;
  const normalised = text.includes(",") && !text.includes(".") ? text.replace(",", ".") : text.replace(/,/g, "");
  const value = Number(normalised);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
};

const csvCell = (value: string) => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    /* a truncated slug can end on a separator — "coasters-set-" reads as an error */
    .replace(/-+$/g, "");

const HEADER = [
  "Product ID",
  "Product Name",
  "Product Description",
  "RRP",
  "Compare At",
  "Stock",
  "Stock Status",
  "Image URL",
  "Brand",
  "Category",
  "EAN",
  "MPN",
  "Colour",
  "Size",
  "Material",
  "Dimensions",
  "Weight",
  "Care",
  "Power",
  "Includes",
  "Origin",
];

/**
 * Turn an AliExpress/DSers-style export into rows this shop can build from.
 *
 * Nothing is invented: no GTIN (the seller publishes none we can trust), no
 * stock count (the stock is theirs, not ours), no review score, and no
 * description — the shop's own editorial check will refuse a line without one,
 * which is the correct outcome rather than a supplier's keyword soup in a
 * `<p>`.
 */
export function importAliExpress(
  text: string,
  settings: Partial<AliExpressSettings> = {},
  options: ImportOptions = {}
): AliExpressImport {
  const merged = { ...DEFAULT_SETTINGS, ...settings };
  const table = parseCsv(text);
  const priced: PricedLine[] = [];
  const refused: Refusal[] = [];
  const needsBenchmark: BenchmarkTodo[] = [];
  const warnings: string[] = [];
  const rows: string[][] = [];
  const byLane: Record<string, number> = {};
  const usedIds = new Set<string>();

  table.rows.forEach((row: Row, index: number) => {
    const name = valueFor(row, COLUMNS.name);
    const skuRaw = valueFor(row, COLUMNS.sku) || `row-${index + 2}`;
    if (!name) {
      refused.push({ sku: skuRaw, name: "(no name)", reason: "The row has no product name." });
      return;
    }

    const cost = parseMinor(valueFor(row, COLUMNS.cost));
    const shipping = parseMinor(valueFor(row, COLUMNS.shipping)) ?? 0;
    /* The export's own UK price wins; the benchmark file fills in the rows where
       the seller could not possibly have one. */
    const supplied = options.benchmarks?.get(skuRaw);
    const benchmark = parseMinor(valueFor(row, COLUMNS.benchmark)) ?? supplied?.priceMinor ?? null;

    if (cost === null) {
      refused.push({ sku: skuRaw, name, reason: "The listing price could not be read as a number." });
      return;
    }
    if (benchmark === null) {
      needsBenchmark.push({ sku: skuRaw, name, url: valueFor(row, COLUMNS.url) });
      refused.push({
        sku: skuRaw,
        name,
        reason: "No UK benchmark price. Find the same product on a UK site first — a price with nothing to compare it to is a guess.",
      });
      return;
    }

    const tradeMinor = cost + shipping;
    const decision = priceAgainstUkMarket({ benchmarkMinor: benchmark, tradeMinor, settings: merged });
    if (!decision.ok) {
      refused.push({ sku: skuRaw, name, reason: decision.reason ?? "Refused." });
      return;
    }

    const lane = laneFrom(valueFor(row, COLUMNS.shipsFrom)) ?? "cn";
    const lineWarnings: string[] = [];

    if (tradeMinor >= 13_500) {
      lineWarnings.push(
        "Landed cost is over £135: a parcel at that value is an import, so the customer can be charged VAT and duty on the doorstep unless the duty is paid in advance."
      );
    }
    if (!valueFor(row, COLUMNS.image)) {
      lineWarnings.push("No image in the export: the shop cannot list a product without one.");
      refused.push({ sku: skuRaw, name, reason: "No image URL in the row." });
      return;
    }
    lineWarnings.push("The photograph belongs to the seller — get permission in writing or shoot your own before publishing.");
    if (lane === "cn") {
      lineWarnings.push("Chinese stock: the product page will say 10–20 working days and name the customs position.");
    }
    const orders = Number.parseInt(valueFor(row, COLUMNS.orders).replace(/\\D/g, ""), 10);
    if (Number.isFinite(orders) && orders > 0 && orders < 100) {
      lineWarnings.push(`Only ${orders} orders on the listing — a thin signal of reliability.`);
    }

    let id = `${merged.idPrefix}-${slugify(name).slice(0, 20).replace(/-+$/, "").toUpperCase()}`;
    if (usedIds.has(id)) id = `${id}-${priced.length + 2}`;
    usedIds.add(id);

    priced.push({
      sku: id,
      name,
      lane,
      benchmarkMinor: decision.benchmarkMinor,
      retailMinor: decision.retailMinor,
      tradeMinor: decision.tradeMinor,
      marginBps: decision.margin.marginBps,
      profitMinor: decision.margin.profitMinor,
      warnings: lineWarnings,
    });
    byLane[lane] = (byLane[lane] ?? 0) + 1;

    rows.push([
      id,
      name,
      "", // the shop's own copy, written by a person, not by the supplier
      (decision.retailMinor / 100).toFixed(2),
      "",
      "0",
      "Backorder", // the stock is the seller's; we order it after someone buys
      valueFor(row, COLUMNS.image),
      "AliExpress",
      valueFor(row, COLUMNS.category) || "General",
      "", // no GTIN: the seller publishes none we can verify
      "", // no MPN
      "", "", "", "", "", "", "", "",
      lane.toUpperCase(),
    ]);
  });

  if (priced.some((line) => line.lane === "cn")) {
    warnings.push(
      "Some lines are China-direct. That is legal on this shop and banned on eBay and Amazon, and every one of them needs the 10–20 day window and the customs note on its page."
    );
  }
  if (priced.length) {
    warnings.push("Every line needs a paragraph in catalogue/editorial.ts before the build will ship it — the supplier's description is not copy.");
  }

  const csv = [HEADER, ...rows].map((line) => line.map((cell) => csvCell(String(cell))).join(",")).join("\n") + "\n";

  if (needsBenchmark.length) {
    warnings.push(
      `${needsBenchmark.length} rows have no UK price yet. Fill in aliexpress-todo.csv (SKU, UK Price, Benchmark URL) and re-run with --benchmarks.`
    );
  }

  const todoCsv =
    [["SKU", "Product Name", "UK Price", "Benchmark URL"], ...needsBenchmark.map((todo) => [todo.sku, todo.name, "", todo.url])]
      .map((line) => line.map((cell) => csvCell(String(cell))).join(","))
      .join("\n") + "\n";

  return {
    csv,
    priced,
    refused,
    warnings,
    needsBenchmark,
    todoCsv,
    stats: { rows: table.rows.length, listed: priced.length, refused: refused.length, byLane },
  };
}
