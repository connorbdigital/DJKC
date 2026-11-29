/**
 * npm run import:aliexpress -- <export.csv>
 *
 * Reads an AliExpress (or DSers/AutoDS) export, prices every row against the UK
 * market using the shop's own cost model, and writes a catalogue file the build
 * can consume. It writes a **new** file and never edits `catalogue/products.csv`,
 * because a script that can overwrite the shop's catalogue is a script that can
 * empty it.
 *
 * The report is the point. A row that cannot be both competitive and profitable
 * is refused with the numbers in the refusal, before anything is uploaded.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  importAliExpress,
  DEFAULT_SETTINGS,
  parseBenchmarks,
  sweepFile,
  sweepUndercut,
  upliftNeeded,
} from "../src/aliExpressImport";
import { format, money } from "../src/money";

const args = process.argv.slice(2);
const wantsSweep = args.includes("--sweep") || process.env.SWEEP === "1";
const benchmarkArg = args.find((arg) => arg.startsWith("--benchmarks="));
const source = args.find((arg) => !arg.startsWith("--"));
if (!source) {
  console.error(
    "usage: npm run import:aliexpress -- <aliexpress-export.csv>\n\n" +
      "Export the listings you are considering (AliExpress → My orders/DSers → export, or paste\n" +
      "into a spreadsheet with columns: SKU, Product Name, Price, Shipping, UK Price, Image,\n" +
      "Category, Ships From, Orders). The UK Price column is required: it is the price the same\n" +
      "product sells for on a UK site, and it is what the shop prices against."
  );
  process.exit(1);
}

if (!existsSync(source)) {
  console.error(`No such file: ${source}`);
  process.exit(1);
}

const settings = {
  undercutBps: Number(process.env.UNDERCUT_BPS ?? DEFAULT_SETTINGS.undercutBps),
  minMarginBps: Number(process.env.MIN_MARGIN_BPS ?? DEFAULT_SETTINGS.minMarginBps),
};

const pct = (bps: number) => `${(bps / 100).toFixed(1)}%`;
const text = readFileSync(source, "utf8");
const benchmarks = benchmarkArg
  ? parseBenchmarks(readFileSync(benchmarkArg.replace("--benchmarks=", ""), "utf8"))
  : undefined;
const result = importAliExpress(text, settings, { benchmarks });

/* The sweep answers "what if I undercut by less" before a single line is written,
   because the undercut is the only dial that changes the price and it is easier
   to read seven rungs than to guess at one. */
if (wantsSweep) {
  const rows = sweepFile(text, { settings });
  console.log("\nundercut   lines   profit (one of each)   avg margin");
  for (const row of rows) {
    const mark = row.undercutBps === settings.undercutBps ? " ←" : "";
    console.log(
      `${(row.undercutBps / 100).toFixed(1).padStart(6)}%   ${String(row.listed).padStart(5)}   ` +
        `${format(money(row.profitMinor, "GBP")).padStart(19)}   ${pct(row.averageMarginBps).padStart(10)}${mark}`
    );
  }
  for (const line of result.priced) {
    const rungs = sweepUndercut({ benchmarkMinor: line.benchmarkMinor, tradeMinor: line.tradeMinor, settings });
    const at = (bps: number) => rungs.find((rung) => rung.undercutBps === bps);
    const five = at(settings.undercutBps / 2);
    const ten = at(settings.undercutBps);
    console.log(`\n  ${line.name}`);
    console.log(
      "    " +
        rungs.map((rung) => `${(rung.undercutBps / 100).toFixed(1)}% ${format(money(rung.retailMinor, "GBP"))}${rung.ok ? "" : " ✗"}`).join("  ")
    );
    if (five && ten) {
      const uplift = upliftNeeded(five.profitMinor, ten.profitMinor);
      if (uplift !== null) {
        console.log(
          `    ${format(money(ten.retailMinor, "GBP"))} earns ${format(money(ten.profitMinor, "GBP"))} an order against ` +
            `${format(money(five.profitMinor, "GBP"))} at ${format(money(five.retailMinor, "GBP"))}: the deeper price must sell ` +
            `${pct(uplift)} more to be worth it (${format(money(five.profitMinor - ten.profitMinor, "GBP"))} given away).`
        );
      }
    }
  }
  console.log("");
}
const out = path.resolve("catalogue/products-aliexpress.csv");

/* The to-do is written even when nothing is listable, because "nothing is
   listable" usually means "nobody has priced these yet". */
if (result.needsBenchmark.length) {
  const todoPath = path.resolve("catalogue/aliexpress-todo.csv");
  writeFileSync(todoPath, result.todoCsv, "utf8");
  console.log(`\n${result.needsBenchmark.length} rows need a UK price — wrote ${path.relative(process.cwd(), todoPath)}`);
  console.log("  fill in UK Price (and ideally the URL) then: npm run import:aliexpress -- " + source + " --benchmarks=catalogue/aliexpress-todo.csv");
}

if (!result.stats.listed) {
  console.error(`\nNothing to write: ${result.stats.rows} rows read, 0 listable.\n`);
  for (const refusal of result.refused.slice(0, 20)) {
    console.error(`  ${refusal.sku}  ${refusal.name}\n     ${refusal.reason}`);
  }
  process.exit(1);
}

writeFileSync(out, result.csv, "utf8");

const sorted = [...result.priced].sort((a, b) => a.marginBps - b.marginBps);

console.log(`\naliexpress   ${result.stats.rows} rows read from ${path.basename(source)}`);
console.log(`pricing      ${(settings.undercutBps / 100).toFixed(0)}% under the UK benchmark, ${(settings.minMarginBps / 100).toFixed(0)}% minimum net margin`);
console.log(`listed       ${result.stats.listed}`);
for (const [lane, count] of Object.entries(result.stats.byLane)) {
  console.log(`  ${lane.toUpperCase().padEnd(3)} ${count} — ${lane === "uk" ? "2–4 working days" : lane === "eu" ? "4–7 working days" : lane === "us" ? "5–9 working days" : "10–20 working days"}`);
}
console.log(`refused      ${result.stats.refused}`);
console.log(`thinnest     ${sorted[0]!.name} — ${pct(sorted[0]!.marginBps)} (${format(money(sorted[0]!.profitMinor, "GBP"))} an order)`);
console.log(`healthiest   ${sorted.at(-1)!.name} — ${pct(sorted.at(-1)!.marginBps)}`);

if (result.refused.length) {
  console.log("\nwhy the rest are not listed");
  for (const refusal of result.refused.slice(0, 15)) {
    console.log(`  ${refusal.sku}\n    ${refusal.reason}`);
  }
  if (result.refused.length > 15) console.log(`  … and ${result.refused.length - 15} more`);
}

if (result.warnings.length) {
  console.log("\nbefore anything goes live");
  for (const warning of new Set(result.warnings)) console.log(`  · ${warning}`);
}

const perLine = result.priced.flatMap((line) => line.warnings.map((warning) => `${line.sku}: ${warning}`));
if (perLine.length) {
  console.log("\nline notes");
  for (const note of [...new Set(perLine)].slice(0, 20)) console.log(`  · ${note}`);
}

console.log(`\nwrote        ${path.relative(process.cwd(), out)}`);
console.log("next         npm run site catalogue/products-aliexpress.csv  — then read the pages before publishing");
