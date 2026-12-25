#!/usr/bin/env node
/**
 * Fails the build when invented proof comes back.
 *
 * The site used to carry seven sets of case studies, a five-avatar "4.9/5 from
 * 500+ reviews" strip and a hero badge reading "4.9/5 — 200+ Reviews" — none of
 * them sourced, none of the clients real. Under the Digital Markets, Competition
 * and Consumers Act 2024 a review nobody gave is a banned commercial practice, and
 * the CMA can act without anyone having to prove a loss.
 *
 * Removing it once is easy. Keeping it out is a check, because the next person to
 * want a testimonial will reach for the same five-star layout. This is that check:
 * a price of the invented claims, run before every build.
 *
 *   node scripts/check-proof.mjs      # exits 1 with the file and line
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcRoot = path.join(appRoot, "src");

/** The clients and figures that were made up. */
const BANNED = [
  // Case-study clients that never existed
  /MedHealth Clinic/i,
  /RetailMax/i,
  /Thompson Legal/i,
  /HealthFirst Clinic/i,
  /FitLife/i,
  /ShopLocal/i,
  /TaskMaster Pro/i,
  /Artisan Jewelry/i,
  /The Golden Fork/i,
  /EcoCommerce Platform/i,
  /MedConnect/i,
  /FinanceFlow/i,
  /EduLearn/i,
  /RestaurantPro/i,
  // The review claims
  /\b4\.9\/5\b/,
  /\b200\+ (reviews|clients)\b/i,
  /\b500\+ reviews\b/i,
  /\d+% success rate/i,
];

/**
 * The stat-strip labels. These arrived as numbers, not sentences — "750+
 * Projects Delivered", "98% Client Satisfaction", "312% Average ROI" animated
 * in the home hero — so a checker that only reads prose walked straight past
 * them. The labels are banned wherever they appear outside long-form blog
 * posts, which may discuss satisfaction and ROI as concepts.
 */
const BANNED_LABELS = [
  /Projects Delivered/i,
  /Projects shipped/i,
  /Projects Completed/i,
  /Client Satisfaction/i,
  /Customer Satisfaction/i,
  /Satisfaction Rate/i,
  /Happy Clients/i,
  /Businesses Served/i,
  /Clients Served/i,
  /Successful Projects/i,
  /Average ROI/i,
  /ROI Delivered/i,
  /Project Success Rate/i,
  /Client retention/i,
  /Average review score/i,
  /Google Rating/i,
  /\b\d+\+ (businesses|clients|projects completed|successful projects)\b/i,
  /trusted by \d/i,
  /rating:\s*[45]\.\d/i,
  /5\.0 Rating/,
  /£4\.2M/,
  /127 (projects|businesses|websites)/i,
  /2,500\+ UK business owners/i,
];

/** Where the claims are discussed rather than made. */
const ALLOWED_FILES = new Set([
  // Comments explaining the removal, and the check itself.
  path.join(srcRoot, "app/portfolio/[slug]/page.tsx"),
  path.join(srcRoot, "components/case-studies/ProofSection.tsx"),
]);

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".next", ".vitest"].includes(entry.name)) continue;
      out.push(...walk(full));
    } else if (/\.(tsx?|mdx?)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

const hits = [];
for (const file of walk(srcRoot)) {
  if (ALLOWED_FILES.has(file)) continue;
  const lines = fs.readFileSync(file, "utf8").split("\n");
  lines.forEach((line, index) => {
    /* A line that is only a comment is discussing the removal, not making a claim. */
    const trimmed = line.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) return;
    const inBlog = file.includes(`${path.sep}blog${path.sep}`);
    const patterns = inBlog ? BANNED : [...BANNED, ...BANNED_LABELS];
    for (const pattern of patterns) {
      const hit = line.match(pattern);
      if (hit) hits.push(`${path.relative(appRoot, file)}:${index + 1}  ${hit[0]}`);
    }
  });
}

if (hits.length > 0) {
  console.error(`invented proof is back (${hits.length}):`);
  for (const hit of hits) console.error(`  ${hit}`);
  console.error("\nA review with no source is a banned practice under the DMCCA 2024.");
  process.exit(1);
}

console.log("proof: no invented clients, no unsourced ratings.");
