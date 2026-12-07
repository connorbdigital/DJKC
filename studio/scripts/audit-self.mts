/**
 * Audit this Studio's own built pages with the same engine it audits other
 * people's with.
 *
 * Why it exists: a checker nobody points at themselves is a checker written from
 * memory. Every template page, every process page and the Studio's own front page
 * is run through `commerce/src/siteAudit.ts` here, so the rules are exercised
 * against real output before they are quoted to anyone, and a regression in the
 * templates shows up as a number rather than as a complaint from a customer.
 *
 * Run it after a build:
 *
 *   npm run build && npm run audit:self
 *
 * The files are read from disk rather than fetched: no server, no network, no key.
 * The side files (`robots.txt`, `sitemap.xml`, `llms.txt`) are read from the build
 * too, for whichever page is being audited — so the "geo" checks are decidable
 * here exactly as they are in production.
 */
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { auditPage, type Report } from "../../commerce/src/siteAudit.ts";

const root = new URL("..", import.meta.url).pathname;
const dry = process.argv.includes("--json");

const walk = (dir: string, out: string[] = []): string[] => {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry.startsWith(".")) continue;
    const full = join(dir, entry);
    const info = statSync(full);
    if (info.isDirectory()) walk(full, out);
    else if (entry.endsWith(".html")) out.push(full);
  }
  return out;
};

const files = [...walk(join(root, "dist"))];
const read = (name: string): string | null => {
  const path = join(root, "dist", name);
  return existsSync(path) ? readFileSync(path, "utf8") : null;
};
const robots = read("robots.txt");
const sitemap = read("sitemap.xml");
const llms = read("llms.txt");

const reports: { file: string; report: Report }[] = files.map((file) => {
  const url = `https://studio.example/${relative(join(root, "dist"), file).replace(/index\.html$/, "").replace(/\\/g, "/")}`;
  return { file: relative(root, file), report: auditPage({ url, html: readFileSync(file, "utf8"), robots, sitemap, llms }, new Date()) };
});

const passing = reports.filter((entry) => entry.report.score !== null && entry.report.score >= 90).length;
const failing = reports.filter((entry) => entry.report.counts.fail > 0).length;
const unscored = reports.filter((entry) => entry.report.score === null).length;
const average = reports.filter((entry) => entry.report.score !== null).length
  ? Math.round(
      reports.filter((entry) => entry.report.score !== null).reduce((total, entry) => total + (entry.report.score as number), 0) /
        reports.filter((entry) => entry.report.score !== null).length
    )
  : null;

if (dry) {
  console.log(JSON.stringify({ files: reports.length, average, passing, failing, unscored, reports: reports.map((entry) => ({ file: entry.file, score: entry.report.score, counts: entry.report.counts, first: entry.report.first.slice(0, 2) })) }, null, 2));
} else {
  console.log(`audited ${reports.length} built pages · average ${average ?? "—"}% · ${passing} at 90+ · ${failing} with a failure · ${unscored} undecidable`);
  console.log("");
  /* The ten worst, because a list of 127 pages sorted by name is a list nobody reads. */
  const worst = [...reports].sort((a, b) => (a.report.score ?? 999) - (b.report.score ?? 999)).slice(0, 10);
  for (const entry of worst) {
    console.log(`${String(entry.report.score ?? "—").padStart(4)}%  ${entry.file}`);
    for (const fix of entry.report.first.slice(0, 2)) console.log(`        → ${fix}`);
  }
  /* Which checks fail most often across the whole build: the templates' own habits. */
  const failures = new Map<string, number>();
  for (const entry of reports) for (const check of entry.report.checks) if (check.verdict === "fail") failures.set(check.id, (failures.get(check.id) ?? 0) + 1);
  const common = [...failures.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  if (common.length) {
    console.log("");
    console.log("the checks that fail most often:");
    for (const [id, count] of common) console.log(`  ${String(count).padStart(3)}× ${id}`);
  }
}
