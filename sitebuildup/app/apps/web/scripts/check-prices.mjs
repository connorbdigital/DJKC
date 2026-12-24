#!/usr/bin/env node
/**
 * Fails when the price list and `/services` disagree.
 *
 * `masterServices.ts` is what /services renders; `priceList.ts` is what every
 * other page, the footer and llms.txt read. They are two files with the same
 * numbers in them, which is exactly how a site ends up quoting £4,997 for an app
 * on the home page and £6,995 on the services page. So the build checks them.
 *
 * Plain Node and regexes on purpose: it has to run in a build step that has no
 * React, no TypeScript and no node_modules.
 *
 *   node scripts/check-prices.mjs      # exits 1 with the differing lines
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const servicesFile = path.join(appRoot, "src/data/masterServices.ts");
const priceFile = path.join(appRoot, "src/data/priceList.ts");

/** `[{ id, tiers: [{ name, price }] }]` from masterServices.ts. */
function readServices() {
  const text = fs.readFileSync(servicesFile, "utf8");
  const services = [];
  let service = null;
  let tier = null;
  for (const line of text.split("\n")) {
    let hit = line.match(/^\s{4}id: "([^"]+)"/);
    if (hit) {
      service = { id: hit[1], tiers: [] };
      services.push(service);
      tier = null;
      continue;
    }
    if (!service) continue;
    hit = line.match(/^\s{8}name: "([^"]*)"/);
    if (hit) {
      tier = { name: hit[1], price: null };
      service.tiers.push(tier);
      continue;
    }
    hit = line.match(/^\s{8}price: (\d+)/);
    if (hit && tier) tier.price = Number(hit[1]);
  }
  return services;
}

/** The same, from priceList.ts, where the shape is one tier per line. */
function readPriceList() {
  const text = fs.readFileSync(priceFile, "utf8");
  const services = [];
  let service = null;
  for (const line of text.split("\n")) {
    let hit = line.match(/^\s{4}id: "([^"]+)"/);
    if (hit) {
      service = { id: hit[1], tiers: [] };
      services.push(service);
      continue;
    }
    hit = line.match(/\{ name: "([^"]*)", price: (\d+)/);
    if (hit && service) service.tiers.push({ name: hit[1], price: Number(hit[2]) });
  }
  return services.filter((entry) => entry.tiers.length > 0);
}

const services = readServices();
const list = readPriceList();
const problems = [];

if (services.length !== list.length) {
  problems.push(`masterServices has ${services.length} services, priceList has ${list.length}`);
}

const byId = new Map(list.map((entry) => [entry.id, entry]));
for (const service of services) {
  const match = byId.get(service.id);
  if (!match) {
    problems.push(`${service.id}: in masterServices, missing from priceList`);
    continue;
  }
  if (service.tiers.length !== match.tiers.length) {
    problems.push(
      `${service.id}: ${service.tiers.length} tiers on /services, ${match.tiers.length} in priceList`,
    );
  }
  service.tiers.forEach((tier, index) => {
    const other = match.tiers[index];
    if (!other) return;
    if (tier.name !== other.name) problems.push(`${service.id} tier ${index + 1}: "${tier.name}" vs "${other.name}"`);
    if (tier.price !== other.price) {
      problems.push(`${service.id} · ${tier.name}: £${tier.price} on /services, £${other.price} in priceList`);
    }
  });
}

for (const entry of list) {
  if (!services.some((service) => service.id === entry.id)) {
    problems.push(`${entry.id}: in priceList, not sold on /services`);
  }
}

const tiers = services.reduce((sum, service) => sum + service.tiers.length, 0);

// The homepage / /pricing catalogue (allServicesPricing.ts) must DERIVE its
// numbers from priceList.ts + masterServices.ts, never restate them: that
// file used to be a second hand-kept catalogue quoting different prices.
const adapter = fs.readFileSync(
  path.join(appRoot, "src/data/allServicesPricing.ts"),
  "utf8",
);
if (!adapter.includes('from "./priceList"') || !adapter.includes('from "./masterServices"')) {
  problems.push(
    "allServicesPricing.ts does not derive from priceList.ts + masterServices.ts (see its header)",
  );
}
if (/^\s{4}price: \d+/m.test(adapter)) {
  problems.push(
    "allServicesPricing.ts hard-codes tier prices again; derive them from priceList.ts",
  );
}

if (problems.length > 0) {
  console.error(`prices disagree (${problems.length}):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(`prices agree: ${services.length} services, ${tiers} tiers, one list.`);
