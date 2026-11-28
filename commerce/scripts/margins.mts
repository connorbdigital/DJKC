/**
 * Which of these products can actually be sold, before buying any stock.
 *
 *   npm run margins                                  # the sample catalogue
 *   npm run margins -- --file feeds/aosom-2026-11-20.csv
 *   npm run margins -- --trade=0.68 --target=0.12
 *
 * The trade price is the one number a supplier feed usually does not carry, so it
 * is assumed at a share of the RRP (default 65%, the middle of the 60–70% the
 * trade research found) and *labelled as an assumption* on every line. Replace it
 * with a real figure the moment there is an invoice: `--trade` takes a share of
 * RRP, and every verdict changes with it.
 *
 * Nothing here is a promise about a supplier's prices. It is the arithmetic that
 * decides whether a catalogue is worth importing at all.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { judgeProduct, marginFor, money, percent, tradeFromRrp, UK_COSTS } from "../src/margin.js";
import { parseCsv } from "../src/csv.js";

const args = new Map(
  process.argv
    .slice(2)
    .filter((argument) => argument.startsWith("--"))
    .map((argument) => {
      const [key, value = "true"] = argument.replace(/^--/, "").split("=");
      return [key!, value] as const;
    }),
);

const file = args.get("file") ?? path.join("catalogue", "products.csv");
const tradeShare = Number(args.get("trade") ?? 0.65);
const targetBps = Math.round(Number(args.get("target") ?? 0.1) * 10_000);

if (!Number.isFinite(tradeShare) || tradeShare <= 0 || tradeShare >= 1) {
  console.error("--trade takes a share of RRP between 0 and 1, e.g. --trade=0.65");
  process.exit(1);
}
if (!Number.isFinite(targetBps) || targetBps <= 0 || targetBps >= 10_000) {
  console.error("--target takes a share of net revenue between 0 and 1, e.g. --target=0.1");
  process.exit(1);
}

const text = await readFile(file, "utf8");
const table = parseCsv(text);
const rows = table.rows;

/** Whatever the file calls its price and its name. */
const pick = (row: Record<string, string>, names: string[]) => {
  for (const name of names) {
    const key = Object.keys(row).find((candidate) => candidate.toLowerCase() === name);
    if (key && row[key]) return row[key]!;
  }
  return "";
};
const minor = (value: string) => Math.round(Number(String(value).replace(/[^0-9.]/g, "")) * 100) || 0;

const products = rows
  .map((row) => {
    const retailMinor = minor(pick(row, ["rrp", "price", "retail price", "variant price"]));
    const tradeMinor = tradeFromRrp(retailMinor, Math.round(tradeShare * 10_000));
    return {
      id: pick(row, ["product id", "id", "handle", "sku"]) || "(no id)",
      title: pick(row, ["product name", "title", "name"]) || "(no name)",
      retailMinor,
      tradeMinor,
    };
  })
  .filter((product) => product.retailMinor > 0);

if (!products.length) {
  console.error(`No prices found in ${file}. This reads RRP, Price or Variant Price.`);
  process.exit(2);
}

const verdicts = products
  .map((product) => judgeProduct({ ...product, targetBps }))
  .sort((a, b) => b.margin.profitMinor - a.margin.profitMinor);

console.log(`file          ${file}`);
console.log(`products      ${verdicts.length}`);
console.log(`trade price   ${(tradeShare * 100).toFixed(0)}% of RRP — an assumption, not an invoice`);
console.log(`target        ${percent(targetBps)} of net revenue`);
console.log(`costs         VAT ${(UK_COSTS.vatRateBps / 100).toFixed(0)}%, card ${(UK_COSTS.cardRateBps / 100).toFixed(2)}% + ${money(UK_COSTS.cardFixedMinor)}, carriage ${money(UK_COSTS.carriageCostMinor)}, returns provision 50p`);
console.log("");

const header = ["verdict", "product", "retail", "trade", "profit", "margin", "needed"];
const width = Math.max(...verdicts.map((verdict) => verdict.title.length), 20);
console.log(header[0]!.padEnd(17) + "product".padEnd(width + 2) + "retail".padStart(8) + "trade".padStart(8) + "profit".padStart(9) + "margin".padStart(8) + "  needed");

for (const verdict of verdicts.slice(0, 40)) {
  const needed = verdict.verdict === "raise the price" ? money(verdict.neededForTarget.retailMinor ?? 0) : "";
  console.log(
    verdict.verdict.padEnd(17) +
      verdict.title.slice(0, width).padEnd(width + 2) +
      money(verdict.retailMinor).padStart(8) +
      money(verdict.tradeMinor).padStart(8) +
      money(verdict.margin.profitMinor).padStart(9) +
      percent(verdict.margin.marginBps).padStart(8) +
      (needed ? `  ${needed}` : ""),
  );
}

const counts = verdicts.reduce<Record<string, number>>((total, verdict) => {
  total[verdict.verdict] = (total[verdict.verdict] ?? 0) + 1;
  return total;
}, {});
const average = verdicts.reduce((total, verdict) => total + verdict.margin.profitMinor, 0) / verdicts.length;

console.log("");
console.log(`sell ${counts.sell ?? 0} · raise the price ${counts["raise the price"] ?? 0} · leave it ${counts["leave it"] ?? 0}`);
console.log(`average profit ${money(Math.round(average))} per sale at these prices`);
console.log(
  average < 1_000
    ? "That is under £10 a sale before advertising. Either raise the multiple or sell bigger baskets."
    : "Workable, if the traffic is free — advertising at £20 a sale would still swamp it on the thin ones.",
);

/* The worked example, so the arithmetic is visible rather than trusted. */
if (verdicts.length) {
  const first = verdicts[0]!;
  const margin = marginFor({ retailMinor: first.retailMinor, tradeMinor: first.tradeMinor });
  console.log("");
  console.log(`the best one, line by line — ${first.title}`);
  console.log(`  retail ${money(margin.retailMinor)} − VAT ${money(margin.vatMinor)} = net ${money(margin.netMinor)}`);
  console.log(`  − trade ${money(margin.tradeMinor)} − carriage ${money(margin.carriageMinor)} − card ${money(margin.cardMinor)} − returns ${money(margin.returnsMinor)}`);
  console.log(`  = ${money(margin.profitMinor)} (${percent(margin.marginBps)} of net)`);
}
