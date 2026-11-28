/**
 * The tracked links, and the markup they belong in.
 *
 *   npm run links                                   # every product → Aosom on Awin
 *   npm run links -- --retailer=amazon-uk
 *   npm run links -- --retailer=aosom --to="https://www.aosom.co.uk/p/1234" --p=HG-1001
 *   npm run links -- --retailer=aosom --markup=shop    # <a> tags + the disclosure
 *
 * It refuses rather than guessing: no publisher id, no tag, or a destination that
 * is not the retailer's own host all stop it with the exact thing to fix. A link
 * that cannot be attributed is worse than no link, because it looks like one.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { DISCLOSURE, RETAILERS, anchor, retailerById, trackedUrl } from "../src/affiliateLinks.js";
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

const retailerId = args.get("retailer") ?? "aosom";
const retailer = retailerById(retailerId);
if (!retailer) {
  console.error(`No retailer ${retailerId}. Known: ${RETAILERS.map((entry) => entry.id).join(", ")}`);
  process.exit(1);
}

const env = process.env as Record<string, string | undefined>;
const explicitTo = args.get("to");
const explicitProduct = args.get("p");
const markup = args.get("markup") === "true" || args.get("markup") === "shop";

/* One link for one product, or the whole catalogue at the retailer's front door. */
const products = explicitTo
  ? [{ id: explicitProduct ?? "link", title: explicitProduct ?? "this product" }]
  : await (async () => {
      const file = args.get("file") ?? path.join("catalogue", "products.csv");
      const table = parseCsv(await readFile(file, "utf8"));
      return table.rows.map((row) => ({
        id: row["Product ID"] ?? row["id"] ?? "(no id)",
        title: row["Product Name"] ?? row["title"] ?? "(no name)",
      }));
    })();

const built = products.map((product) => ({
  product,
  result: trackedUrl({
    retailerId,
    ...(explicitTo ? { destination: explicitTo } : {}),
    page: args.get("page") ?? "shop",
    product: product.id,
    env,
  }),
}));

const failures = built.filter((entry) => !entry.result.ok);
if (failures.length === built.length) {
  const first = failures[0]!.result;
  if (!first.ok) {
    console.error(`Nothing was built: ${first.reason}`);
    if (first.fix) console.error(first.fix);
    console.error("");
    console.error("Then: AWIN_PUBLISHER_ID=your-id npm run links");
  }
  process.exit(2);
}

for (const { product, result } of built) {
  if (!result.ok) {
    console.log(`# ${product.title} — skipped: ${result.reason}`);
    continue;
  }
  if (markup) {
    console.log(anchor({ href: result.url, label: `${product.title} at ${result.retailer.name}`, retailer: result.retailer }));
  } else {
    console.log(`${product.id.padEnd(10)} ${result.url}`);
  }
}

if (markup) {
  console.log("");
  console.log(`<!-- Required beside the links, not in a footer nobody scrolls to. -->`);
  console.log(`<p class="disclosure">${DISCLOSURE}</p>`);
}

console.log("");
console.log(`${built.length - failures.length} link(s) for ${retailer.name} · disclosure: ${markup ? "included above" : "add it to the page"}`);
