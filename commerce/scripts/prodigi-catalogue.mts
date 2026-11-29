/**
 * Turn Prodigi's product catalogue into rows this shop can import.
 *
 * Prodigi can already *fulfil* an order (`src/suppliers/prodigi.ts`), but until now
 * nothing told the shop *what to sell*. `GET /v4.0/products` is that list, and this
 * script is the one step between their catalogue and `catalogue/products.csv`.
 *
 *   PRODIGI_API_KEY=xxx npm run catalogue:prodigi
 *   npm run catalogue:prodigi -- --from prodigi-products.json
 *   npm run catalogue:prodigi -- --from prodigi-products.json --out catalogue/prodigi.csv
 *
 * What it will not do, on purpose:
 *
 *   - invent a GTIN. Prodigi publishes none, so the EAN column stays empty and the
 *     row is imported without a barcode rather than with a plausible-looking number.
 *   - invent stock. Printed goods are produced after they are paid for, so every row
 *     says "Made to order", which the importer reads as schema.org BackOrder.
 *   - drop a variant silently. Anything skipped is printed with its SKU, the field
 *     that was wrong, and what happened to it.
 *   - touch `catalogue/products.csv`. Merging hand-written products with a supplier
 *     file is a decision, not a side effect; the CSV is written somewhere else and
 *     you copy in what you want.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { readProdigiCatalogue, toProdigiCsv, roundTrips } from "../src/prodigiCatalog.js";

const args = process.argv.slice(2);
const flag = (name: string, fallback = ""): string => {
  const index = args.indexOf(`--${name}`);
  if (index === -1) return fallback;
  const value = args[index + 1];
  return value && !value.startsWith("--") ? value : fallback;
};

const from = flag("from");
const out = flag("out", "catalogue/prodigi-catalogue.csv");
const baseUrl = flag("base", process.env.PRODIGI_API_BASE?.trim() || "https://api.prodigi.com/v4.0");
const key = (process.env.PRODIGI_API_KEY ?? "").trim();
const markup = Number.parseFloat(flag("markup", "2.2"));

if (!Number.isFinite(markup) || markup <= 1) {
  console.error(`--markup must be a number above 1 (it multiplies the cost). Got "${flag("markup")}".`);
  process.exit(1);
}

const fail = (lines: string[]): never => {
  console.error(lines.join("\n"));
  process.exit(1);
};

let body: unknown;
if (from) {
  const path = resolve(from);
  try {
    body = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    fail([
      `Could not read ${path}.`,
      error instanceof Error ? `  ${error.message}` : "",
      "",
      "If Prodigi sent an HTML error page instead of JSON (a wrong key does that),",
      "the file will not parse. Save the raw response and check it opens as JSON.",
    ].filter(Boolean));
  }
  console.log(`read       ${path}`);
} else {
  if (!key) {
    fail([
      "Nothing was fetched. This needs a Prodigi key.",
      "",
      "  PRODIGI_API_KEY=xxx npm run catalogue:prodigi",
      "",
      `It calls GET ${baseUrl}/products and writes ${out}.`,
      "To work offline instead, save the JSON yourself and pass --from <file>.",
      "",
      "The catalogue endpoint is on the live API, not the sandbox: the sandbox has",
      "no product list of its own. Use a live key, or use --from.",
    ]);
  }
  const url = `${baseUrl}/products`;
  console.log(`fetching   ${url}`);
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { "X-API-Key": key, Accept: "application/json" },
    });
  } catch (error) {
    fail([`Prodigi could not be reached: ${error instanceof Error ? error.message : String(error)}`]);
  }
  const text = await response.text();
  if (!response.ok) {
    fail([
      `Prodigi answered ${response.status} ${response.statusText}.`,
      "",
      text.slice(0, 600),
      "",
      "401/403 means the key is wrong or is a sandbox key used against the live host.",
    ]);
  }
  try {
    body = JSON.parse(text);
  } catch {
    fail([`Prodigi answered ${response.status} but not with JSON:`, "", text.slice(0, 600)]);
  }
}

const catalogue = readProdigiCatalogue(body, { markup });
const { summary, rows, issues } = catalogue;

if (rows.length === 0) {
  fail([
    "No importable rows came out of that document.",
    "",
    "Expected a v4.0 shape: { products: [ { sku, description, variants: [ { sku, prices } ] } ] }.",
    "A variant needs a GBP price to be priced at all; anything else is listed as skipped.",
    issues.length ? `\nWhat it did find:\n${issues.map((issue) => `  ${issue.sku} ${issue.field}: ${issue.problem}`).join("\n")}` : "",
  ].filter(Boolean));
}

const csv = toProdigiCsv(rows);
const target = resolve(out);
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, csv, "utf8");

const money = (pence: number | null) => (pence === null ? "-" : `£${(pence / 100).toFixed(2)}`);

console.log(
  [
    "",
    "catalogue",
    `  products      ${summary.products}`,
    `  variants      ${summary.variants}`,
    `  priced        ${summary.priced} (cost × ${markup}, rounded up to .99)`,
    `  cheapest      ${money(summary.cheapestPence)} at cost`,
    `  dearest       ${money(summary.dearestPence)} at cost`,
    `  not sold      ${summary.skipped}`,
    "",
    "not carried over",
    "  barcode       none — Prodigi publishes no GTINs, so EAN is blank rather than guessed",
    "  stock         none — made to order, so schema.org availability is BackOrder",
    "  image         placeholder art — the feed has no photographs, and none were invented",
    `  file          ${out}`,
    "",
  ].join("\n"),
);

if (issues.length > 0) {
  console.log(`skipped or repaired (${issues.length}):`);
  for (const issue of issues) {
    console.log(`  ${issue.action.padEnd(8)} ${issue.sku.padEnd(24)} ${issue.field}: ${issue.problem}`);
  }
  console.log("");
}

/* The point of writing a file is that the importer can read it back. Check here
   rather than discovering it after a copy-paste into products.csv. */
if (!roundTrips(csv)) {
  fail([`${out} was written but does not read back with all ${rows[0] ? Object.keys(rows[0]).length : 0} columns. That is a bug in the writer, not in the feed.`]);
}

console.log(
  [
    "It reads back. Next, in order:",
    `  1. open ${out} and read the titles and prices — they are machine-written`,
    "  2. copy only the rows you want into catalogue/products.csv, keeping its header",
    "  3. npm test && npm run site",
    "  4. npm run smoke:prodigi with a real SKU before taking money for a print",
  ].join("\n"),
);
