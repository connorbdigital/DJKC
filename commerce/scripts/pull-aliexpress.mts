/**
 * Pull a category from AliExpress's product API, into the nine columns the
 * importer already reads.
 *
 *   ALIEXPRESS_APP_KEY=… ALIEXPRESS_APP_SECRET=… \
 *     npm run pull:aliexpress -- --keywords="bamboo shelf" --pages=3 --shipping=2.50
 *
 *   … --category=100003070 --pages=20 --out=catalogue/aliexpress-raw.csv
 *   … --dry-run        the signed request, so a refusal can be read without a call
 *
 * Two things are required rather than defaulted, because a default would be a
 * quiet lie:
 *
 *   - **`--shipping`.** The product query returns a price, not freight, and the
 *     margin model needs both. Passing `--shipping=0` is allowed — it is a claim
 *     that the seller ships free — but it has to be a claim somebody made.
 *   - **The keys.** Without an approved app there is nothing to pull, and the
 *     message says which variables and where they come from.
 *
 * The `UK Price` column is written empty on purpose. `npm run import:aliexpress`
 * turns an empty benchmark into a to-do row, which is where the human judgement
 * belongs.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  MAX_PAGES,
  PRODUCT_QUERY_METHOD,
  aliTimestamp,
  productQuery,
  pullCategory,
  signedRequest,
  toCsv,
} from "../src/aliexpressApi.js";

const args = new Map(
  process.argv
    .slice(2)
    .filter((argument) => argument.startsWith("--"))
    .map((argument) => {
      const [key, value = "true"] = argument.replace(/^--/, "").split("=");
      return [key!, value] as const;
    }),
);

const appKey = (process.env.ALIEXPRESS_APP_KEY ?? "").trim();
const secret = (process.env.ALIEXPRESS_APP_SECRET ?? "").trim();
const pages = Number(args.get("pages") ?? 1);
const pageSize = Number(args.get("page-size") ?? 50);
const shippingRaw = args.get("shipping");
const out = args.get("out") ?? path.join("catalogue", "aliexpress-raw.csv");
const dryRun = args.has("dry-run");
const keywords = args.get("keywords") ?? "";
const categoryId = args.get("category") ?? "";
const sort = args.get("sort") ?? "";
const pauseMs = Number(args.get("pause") ?? 1_500);

if (!appKey || !secret) {
  console.error(
    [
      "AliExpress needs an approved app first, and neither key is set.",
      "",
      "  1. Sign in at https://open.aliexpress.com and create an app (Affiliate or Dropshipping API).",
      "  2. Approval takes days; ask for the UK market in the request.",
      "  3. Then:  ALIEXPRESS_APP_KEY=… ALIEXPRESS_APP_SECRET=… npm run pull:aliexpress -- …",
      "",
      "Nothing was called and nothing was written.",
    ].join("\n"),
  );
  process.exit(1);
}

if (shippingRaw === undefined) {
  console.error(
    [
      "This needs --shipping=<amount in GBP per parcel>.",
      "",
      "The product query returns a price but not freight, and the margin model adds both.",
      "A blank freight makes every margin look better than it is — the one mistake that",
      "costs real money — so this makes you state the number:",
      "",
      "  --shipping=2.50      a typical UK-parcel assumption, applied to every row",
      "  --shipping=0         an explicit claim that the seller ships free",
      "",
      "The number is written into every row's Shipping column, so a later reader can see",
      "it was an assumption rather than an invoice.",
    ].join("\n"),
  );
  process.exit(1);
}

const shippingMinor = Math.round(Number(shippingRaw) * 100);
if (!Number.isFinite(shippingMinor) || shippingMinor < 0) {
  console.error("--shipping takes a number, e.g. --shipping=2.50");
  process.exit(1);
}
if (!Number.isFinite(pages) || pages < 1 || pages > MAX_PAGES) {
  console.error(`--pages takes 1 to ${MAX_PAGES}. A category is a night's work, not a crawl.`);
  process.exit(1);
}
if (!keywords.trim() && !categoryId.trim()) {
  console.error("Give a --keywords= search or a --category= id; an empty query returns whatever the key defaults to.");
  process.exit(1);
}

if (dryRun) {
  const request = signedRequest({
    appKey,
    secret,
    method: PRODUCT_QUERY_METHOD,
    params: productQuery({ page: 1, pageSize, keywords, categoryId, sort }),
    timestamp: aliTimestamp(),
  });
  /* The signature is shown; the secret is not, and is not in any of these values. */
  console.log(`POST ${request.endpoint}`);
  for (const [key, value] of Object.entries(request.params)) console.log(`  ${key}=${value}`);
  console.log("");
  console.log("Signed once, sent nowhere. If this is refused, read the code in the error: 15 is the signature, 11 is the daily cap.");
  process.exit(0);
}

console.log(
  `Pulling ${keywords ? `"${keywords}"` : `category ${categoryId}`} — up to ${pages} page${pages === 1 ? "" : "s"} of ${pageSize}, ` +
    `GB market, GBP, freight assumed at £${(shippingMinor / 100).toFixed(2)} a parcel.`,
);

const result = await pullCategory({
  appKey,
  secret,
  keywords,
  categoryId,
  sort,
  pages,
  pageSize,
  pauseMs,
  onPage: (page, got, total) => {
    console.log(`  page ${page}: ${got} products${total ? ` (of ${total} the search says exist)` : ""}`);
  },
});

if (!result.products.length) {
  console.error("");
  for (const error of result.errors) console.error(error);
  console.error("Nothing came back, so nothing was written. `--dry-run` shows the request that was sent.");
  process.exit(1);
}

await mkdir(path.dirname(out), { recursive: true });
await writeFile(out, toCsv(result.products, shippingMinor), "utf8");

const withoutImage = result.products.filter((product) => !product.imageUrl).length;
const fromUk = result.products.filter((product) => product.shipFrom === "UK").length;

console.log("");
console.log(`Wrote ${result.products.length} products to ${out} (${result.pages} page${result.pages === 1 ? "" : "s"}).`);
if (fromUk) console.log(`  ${fromUk} of them say they ship from the UK; the rest are blank, which the importer reads as China.`);
if (withoutImage) console.log(`  ${withoutImage} have no image, and the importer will refuse those rows until they do.`);
for (const error of result.errors) console.log(`  ${error}`);
console.log("");
console.log("Next, and it is the actual work:");
console.log(`  npm run import:aliexpress -- ${out}`);
console.log("    → writes catalogue/aliexpress-todo.csv: one line per product needing a UK price.");
console.log("  Fill in UK Price and Benchmark URL, then re-run with --benchmarks=catalogue/aliexpress-todo.csv.");
