#!/usr/bin/env tsx
/**
 * `npm run seller` — put your own facts into the shop.
 *
 *   npm run seller                                   what is still missing
 *   npm run seller -- --legal "Hearth & Grain Ltd"   set one fact
 *   npm run seller -- --email .. --phone ..          set several
 *   npm run seller -- --clear vatNumber              put a gap back
 *
 * It writes `seller.json` next to `package.json`, which is git-ignored: company
 * details are the shop owner's, not the repository's. The build reads the file,
 * the seller page names what it finds, and `SELLING=on` stays refused until
 * nothing is missing — which is the whole point of the check.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { SELLER, sellerGaps } from "../src/seller";
import { SELLER_FLAGS, flagsToSellerFile, mergeSeller, parseSellerFile, type SellerFile } from "../src/sellerFile";

const FILE = new URL("../seller.json", import.meta.url);
const argv = process.argv.slice(2);

const read = (): SellerFile => {
  if (!existsSync(FILE)) return {};
  const parsed = parseSellerFile(readFileSync(FILE, "utf8"));
  if (parsed.error) {
    console.error(`seller.json could not be read — ${parsed.error}. Nothing was changed.`);
    process.exitCode = 1;
    return {};
  }
  return parsed.file ?? {};
};

const current = read();
if (process.exitCode) process.exit();

if (argv.includes("--help") || argv.includes("-h")) {
  console.log("Set the facts a UK shop has to publish before it can take an order.\n");
  for (const entry of SELLER_FLAGS) console.log(`  --${entry.flag.padEnd(8)} ${entry.hint}`);
  console.log("\n  --clear <field>   remove a value and put the gap back");
  console.log("\nWritten to seller.json, which is git-ignored. The build never invents a value.");
  process.exit();
}

/* Flags, in the shape the file uses. `--clear` blanks a field deliberately. */
const wanted: SellerFile = { ...current };
const { file: parsedFlags, unknown } = flagsToSellerFile(argv.filter((token, index) => {
  /* Values belong to the flag before them; flagsToSellerFile already handles that,
     so only strip the --clear pairs here. */
  return argv[index - 1] !== "--clear" && token !== "--clear";
}));
Object.assign(wanted, parsedFlags);

const clears = argv.flatMap((token, index) => (token === "--clear" ? [argv[index + 1] ?? ""] : []));
for (const field of clears) {
  const match = SELLER_FLAGS.find((entry) => entry.field === field || entry.flag === field);
  if (!match) {
    console.error(`--clear: "${field}" is not a seller field. Try one of: ${SELLER_FLAGS.map((entry) => entry.field).join(", ")}`);
    process.exit(1);
  }
  wanted[match.field] = "";
}

if (unknown.length) {
  console.error(`Not understood: ${unknown.join(", ")}. Run npm run seller -- --help.`);
  process.exit(1);
}

const touched = Object.keys(parsedFlags).length > 0 || clears.length > 0;
if (touched) {
  writeFileSync(FILE, `${JSON.stringify(wanted, null, 2)}\n`);
}

const merged = mergeSeller(SELLER, wanted);
const gaps = sellerGaps(merged.seller);
const set = SELLER_FLAGS.length - gaps.length;

console.log(`seller.json ${touched ? "written" : "unchanged"} — ${set} of ${SELLER_FLAGS.length} facts in place.`);
for (const entry of SELLER_FLAGS) {
  const value = String(merged.seller[entry.field] ?? "").trim();
  console.log(`  ${value ? "✓" : "·"} ${entry.field}: ${value || `missing — ${entry.hint}`}`);
}
if (gaps.length) {
  console.log(`\n${gaps.length} missing, so the shop still cannot take a card:`);
  for (const gap of gaps) console.log(`  ${gap.label} — ${gap.why}`);
  console.log("\nFill them in, then the shop page publishes them and SELLING=on is allowed.");
} else {
  console.log("\nNothing missing. The seller page publishes all of it, and SELLING=on is allowed.");
}
