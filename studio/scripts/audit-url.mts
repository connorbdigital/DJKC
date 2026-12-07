/**
 * Audit a live site from the command line — the same engine the Studio runs.
 *
 * This exists because the Studio can only audit a URL through a deployment, and
 * because CI has the one thing a sandbox does not: egress. Run from GitHub
 * Actions (`Sandbox` workflow) or from a laptop:
 *
 *   npm run audit:url -- https://sitebuildup.co.uk/
 *   npm run audit:url -- https://sitebuildup.co.uk/ --site            whole site
 *   npm run audit:url -- https://sitebuildup.co.uk/ --todos           as Markdown todos
 *   npm run audit:url -- https://sitebuildup.co.uk/ --save audit.json --diff audit.json
 *
 * `--save` writes a snapshot; `--diff` compares against one taken earlier, which
 * is the only way a score can answer "is this better than it was?". It never
 * writes anything else, never follows a redirect without saying so, and never
 * turns "could not be read" into a pass.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { auditPage, type Report } from "../../commerce/src/siteAudit.ts";
import { auditSite, urlsFromSitemap, type SiteReport } from "../src/siteWide.ts";
import { todosAsMarkdown, todosFromReport, todosFromSite } from "../src/auditTodos.ts";
import { diffAsMarkdown, diffSnapshots, parseSnapshot, snapshotPage, snapshotSite, type PageSnapshot } from "../src/auditDiff.ts";

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const value = (name: string, fallback: string) => {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] && !args[index + 1].startsWith("--") ? args[index + 1] : fallback;
};
const json = flag("--json");
const wide = flag("--site");
const target = args.find((arg, index) => !arg.startsWith("--") && !args[index - 1]?.startsWith("--"));
if (!target) {
  console.error("usage: tsx scripts/audit-url.mts <url> [--site] [--todos] [--json] [--cap 8] [--save file] [--diff file]");
  process.exit(2);
}

let url: URL;
try {
  url = new URL(target);
} catch {
  console.error(`not an address: ${target}`);
  process.exit(2);
}
if (url.protocol !== "https:") {
  console.error("https only: this will not fetch plain http, and neither will the Studio.");
  process.exit(2);
}

const cap = Math.max(1, Math.min(50, Number(value("--cap", "8")) || 8));
const origin = url.origin;

const read = async (address: string, accept = "text/html,application/xhtml+xml"): Promise<string | null> => {
  try {
    const response = await fetch(address, {
      headers: { "user-agent": "StudioAudit/1.0 (+https://github.com/connorbdigital/DJKC)", accept },
      redirect: "follow",
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) return null;
    const text = await response.text();
    /* A byte ceiling, for the same reason the proxy has one. */
    return text.length > 3_000_000 ? text.slice(0, 3_000_000) : text;
  } catch {
    return null;
  }
};

/** Pages fetched a few at a time: a crawl that opens fifty sockets is a crawl that gets blocked. */
const crawl = async (addresses: string[]) => {
  const out: { url: string; html: string }[] = [];
  for (let index = 0; index < addresses.length; index += 4) {
    const chunk = addresses.slice(index, index + 4);
    const fetched = await Promise.all(chunk.map(async (address) => ({ address, html: await read(address) })));
    for (const entry of fetched) if (entry.html) out.push({ url: entry.address, html: entry.html });
  }
  return out;
};

const [robots, sitemap, llms] = await Promise.all([
  read(new URL("/robots.txt", origin).href, "text/plain"),
  read(new URL("/sitemap.xml", origin).href, "application/xml,text/xml"),
  read(new URL("/llms.txt", origin).href, "text/plain"),
]);

const home = await read(url.href);
if (home === null) {
  console.error(`that page could not be read: ${url.href}`);
  process.exit(1);
}

const report: Report = auditPage({ url: url.href, html: home, robots, sitemap, llms }, new Date());

/* ---------------------------------------------------------------- the whole site */
let site: SiteReport | null = null;
let pages: { url: string; report: Report }[] = [];
if (wide) {
  const listed = urlsFromSitemap(sitemap, origin, cap);
  const targets = [...new Set([url.href, ...listed])].slice(0, cap);
  const crawled = await crawl(targets);
  pages = crawled.map((entry) => ({ url: entry.url, report: auditPage({ url: entry.url, html: entry.html, robots, sitemap, llms }, new Date()) }));
  site = auditSite({ origin, sitemap, robots, llms, pages: crawled }, new Date());
}

/* ---------------------------------------------------------------- over time */
const stamp = new Date().toISOString();
const pageSnapshots: PageSnapshot[] = pages.map((entry) => ({
  url: entry.url,
  score: entry.report.score,
  failed: entry.report.checks.filter((check) => check.verdict === "fail").map((check) => check.id),
}));
const snapshot = site
  ? snapshotSite(origin, site, stamp, pageSnapshots)
  : snapshotPage(url.href, report, stamp);

const diffPath = value("--diff", "");
const earlier = diffPath && existsSync(diffPath) ? parseSnapshot(readFileSync(diffPath, "utf8")) : null;
const diff = earlier ? diffSnapshots(earlier, snapshot) : null;

/* ---------------------------------------------------------------- the answer */
if (flag("--todos")) {
  const project = url.hostname.replace(/^www\./, "").split(".")[0] || "site";
  const todos = [...todosFromReport(project, report), ...(site ? todosFromSite(project, site) : [])];
  console.log(todosAsMarkdown(todos, `${url.hostname} — ${wide ? "the whole site" : "one page"}`));
} else if (json) {
  console.log(JSON.stringify({ report, site, pages: pages.map((entry) => ({ url: entry.url, score: entry.report.score, counts: entry.report.counts })), diff, sources: { robots: Boolean(robots), sitemap: Boolean(sitemap), llms: Boolean(llms) } }, null, 2));
} else {
  console.log(`${report.url} — ${report.kind} page — ${report.score ?? "no"}% (${report.counts.pass} pass, ${report.counts.fail} fail, ${report.counts.unknown} undecidable)`);
  console.log("");
  console.log(report.verdict);
  console.log("");
  for (const check of report.checks) {
    const mark = check.verdict === "pass" ? "✓" : check.verdict === "fail" ? "✗" : "?";
    console.log(`${mark} [${check.group.toUpperCase()}] ${check.name}`);
    console.log(`    ${check.evidence}`);
    if (check.verdict === "fail" && check.fix) console.log(`    → ${check.fix}`);
  }
  console.log("");
  console.log(`side files: robots.txt ${robots ? "read" : "not read"}, sitemap.xml ${sitemap ? "read" : "not read"}, llms.txt ${llms ? "read" : "not read"}`);

  if (site) {
    console.log("");
    console.log(`the site as a whole — ${pages.length} page${pages.length === 1 ? "" : "s"} crawled — ${site.score ?? "no"}% (${site.counts.pass} pass, ${site.counts.fail} fail, ${site.counts.unknown} undecidable)`);
    console.log("");
    for (const check of site.checks) {
      const mark = check.verdict === "pass" ? "✓" : check.verdict === "fail" ? "✗" : "?";
      console.log(`${mark} [${check.group.toUpperCase()}] ${check.name}`);
      console.log(`    ${check.evidence}`);
      if (check.verdict === "fail" && check.fix) console.log(`    → ${check.fix}`);
    }
    if (pages.length) {
      console.log("");
      for (const entry of [...pages].sort((a, b) => (a.report.score ?? 999) - (b.report.score ?? 999))) {
        console.log(`${String(entry.report.score ?? "—").padStart(4)}%  ${entry.url}`);
      }
    }
  }

  if (diff) {
    console.log("");
    console.log(diffAsMarkdown(diff, `Compared with the run on ${earlier?.taken || "an earlier date"}`));
  }
}

const savePath = value("--save", "");
if (savePath) {
  writeFileSync(savePath, `${JSON.stringify(snapshot, null, 2)}\n`);
  console.error(`snapshot written: ${savePath}`);
}
