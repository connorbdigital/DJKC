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
import { readdirSync, readFileSync, statSync, existsSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { auditPage, type Report } from "../../commerce/src/siteAudit.ts";
import { freshTodos, todosAsMarkdown, todosFromReport } from "../src/auditTodos.ts";
import { diffAsMarkdown, diffSnapshots, parseSnapshot, type AuditSnapshot } from "../src/auditDiff.ts";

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

/*
 * Which host to judge the pages as. It matters: the sitemap check asks whether
 * this page's host appears in sitemap.xml, so auditing a build as `studio.example`
 * reports all 73 pages as missing from a sitemap that lists the real host — a
 * failure invented by the harness, not the site. Take the host the sitemap itself
 * declares, and let `AUDIT_ORIGIN` override it.
 */
const sitemapOrigin = (() => {
  const match = sitemap?.match(/<loc>\s*(https?:\/\/[^/\s<]+)/);
  return match ? match[1] : "https://studio.example";
})();
const origin = (process.env.AUDIT_ORIGIN ?? sitemapOrigin).replace(/\/$/, "");

const reports: { file: string; report: Report }[] = files.map((file) => {
  const url = `${origin}/${relative(join(root, "dist"), file).replace(/index\.html$/, "").replace(/\\/g, "/")}`;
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

/*
 * This run against the last committed one. A score is a photograph; the diff is
 * the only thing that answers "is this better than it was?". The baseline lives
 * at `docs/AUDIT-SNAPSHOT.json` and is written by `--write`, so it moves in a
 * commit and a reviewer can see the movement in the same place as the code.
 */
const snapshotPath = new URL("../../docs/AUDIT-SNAPSHOT.json", import.meta.url);
const current: AuditSnapshot = {
  taken: new Date().toISOString(),
  kind: "site",
  source: origin,
  pages: reports.map((entry) => ({
    url: `${origin}/${entry.file.replace(/^dist\//, "").replace(/index\.html$/, "")}`,
    score: entry.report.score,
    failed: entry.report.checks.filter((check) => check.verdict === "fail").map((check) => check.id),
  })),
};
const previous = existsSync(snapshotPath) ? parseSnapshot(readFileSync(snapshotPath, "utf8")) : null;

/*
 * The same run, said as work: every failing check becomes a todo entry, so the
 * audit does not end at a number. Repeats collapse — seventy pages missing the
 * same canonical is one job, not seventy — and the id is stable, so running this
 * again next week updates the existing entry instead of adding a twin.
 *
 *   npm run audit:self -- --todos      print the Markdown
 *   npm run audit:self -- --write      write it to ../docs/AUDIT-TODOS.md
 */
const wantTodos = process.argv.includes("--todos");
const wantWrite = process.argv.includes("--write");

if (wantTodos || wantWrite) {
  const raised = reports.flatMap((entry) => todosFromReport("studio", entry.report));
  const { fresh, known } = freshTodos([], raised);
  const count = new Map<string, number>();
  for (const todo of raised) count.set(todo.id, (count.get(todo.id) ?? 0) + 1);
  const markdown = todosAsMarkdown(
    fresh.map((todo) => {
      const pages = count.get(todo.id) ?? 1;
      return pages > 1 ? { ...todo, why: `${todo.why} (${pages} of ${reports.length} pages)` } : todo;
    }),
    `The Studio's own ${reports.length} pages — ${new Date().toISOString().slice(0, 10)}`
  );
  if (wantWrite) {
    writeFileSync(new URL("../../docs/AUDIT-TODOS.md", import.meta.url), `${markdown}\n`);
    writeFileSync(snapshotPath, `${JSON.stringify(current, null, 2)}\n`);
    console.log(`wrote docs/AUDIT-TODOS.md — ${fresh.length} entries${known ? `, ${known} repeats collapsed` : ""}`);
    if (previous) {
      console.log("");
      console.log(diffAsMarkdown(diffSnapshots(previous, current), `Since the snapshot of ${previous.taken.slice(0, 10)}`));
    }
  } else {
    console.log(markdown);
  }
}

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
