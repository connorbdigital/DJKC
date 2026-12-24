/**
 * Read every page this repository builds, for the two engines that quote.
 *
 * The AEO & GEO tab reads one page at a time, which answers "is this page
 * quotable". This answers the question that comes next — **which of the pages we
 * ship are worst** — by running the same bench over `dist/**\/*.html` and writing
 * the result where the tab can fetch it.
 *
 * Three files, each with a reason:
 *
 *   public/answers.json        the ranking the tab reads (a build artifact, ignored by git)
 *   docs/ANSWERS-SNAPSHOT.json the run to compare against next time (committed)
 *   docs/ANSWERS.md            the failures as Markdown todos, for the todo page
 *
 * Run it after a build: `npm run build && npm run answers`.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { answerAudit } from "../src/aeoGeo.ts";
import { sweepAnswers, sweepDiff, sweepSnapshot } from "../src/answerSweep.ts";
import { todosFromAnswer } from "../src/answerTodos.ts";
import { freshTodos, todosAsMarkdown } from "../src/auditTodos.ts";
import { diffAsMarkdown, parseSnapshot } from "../src/auditDiff.ts";
import { seoAsMarkdown, sweepSeo } from "../src/seoParity.ts";
import { buildWorkbench, workbenchAsMarkdown } from "../src/workbench.ts";
import { shellReport } from "../src/pageShell.ts";
import { whyZeroAsMarkdown, zeroLine, zeroRows } from "../src/whyZero.ts";

const root = new URL("..", import.meta.url).pathname;

const walk = (dir: string, out: string[] = []): string[] => {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry.startsWith(".")) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (entry.endsWith(".html")) out.push(full);
  }
  return out;
};

const sitemap = existsSync(join(root, "dist", "sitemap.xml")) ? readFileSync(join(root, "dist", "sitemap.xml"), "utf8") : null;
const origin = sitemap?.match(/<loc>\s*(https?:\/\/[^/\s<]+)/)?.[1] ?? "https://studio.example";

const files = walk(join(root, "dist"));
const pages = files.map((file) => ({
  url: `${origin}/${relative(join(root, "dist"), file).replace(/index\.html$/, "").replace(/\\/g, "/")}`,
  html: readFileSync(file, "utf8"),
}));

if (pages.length === 0) {
  console.error("no built pages: run `npm run build` first");
  process.exit(1);
}

/*
 * The three real sites, when the Snapshots workflow has saved them. They are read
 * from the same files the AEO & GEO tab reads, so the ranking and the tab cannot
 * disagree about what a page says — and a laptop with the network unplugged still
 * gets the answer, because the copies are in the repository.
 */
const manifestPath = join(root, "public", "snapshots", "manifest.json");
const saved = existsSync(manifestPath)
  ? (JSON.parse(readFileSync(manifestPath, "utf8")) as { taken?: string; sites?: Record<string, { pages: { url: string; file: string }[] }> })
  : null;
if (saved?.sites) {
  for (const site of Object.values(saved.sites)) {
    for (const page of site.pages ?? []) {
      const file = join(root, "public", page.file);
      if (!existsSync(file)) continue;
      pages.push({ url: page.url, html: readFileSync(file, "utf8") });
    }
  }
  console.log(`including ${Object.keys(saved.sites).length} saved site(s) from ${saved.taken?.slice(0, 10) ?? "an earlier run"}`);
}

const sweep = sweepAnswers(pages);
const snapshot = sweepSnapshot(sweep);
const snapshotPath = new URL("../../docs/ANSWERS-SNAPSHOT.json", import.meta.url);
const previous = existsSync(snapshotPath) ? parseSnapshot(readFileSync(snapshotPath, "utf8")) : null;
const diff = previous ? sweepDiff(previous, sweep) : null;

/* Written to `public/` and, when a build has run, to `dist/` as well: vite copies
   `public/` before this script runs, so a file written only to `public/` is one
   build behind what the deployed tab actually fetches. */
const answerJson = `${JSON.stringify({ sweep, diff }, null, 2)}\n`;
writeFileSync(new URL("../public/answers.json", import.meta.url), answerJson);
if (existsSync(join(root, "dist"))) writeFileSync(join(root, "dist", "answers.json"), answerJson);
writeFileSync(snapshotPath, `${JSON.stringify(snapshot, null, 2)}\n`);

/* One project per page family, so a failure in the templates does not read as a
   failure in the process pages. */
const family = (url: string): string => {
  const path = url.replace(origin, "");
  const match = /^\/(templates|process|blog)\/([^/]+)/.exec(path);
  if (match) return `${match[1]}/${match[2]}`;
  if (path === "/" || path === "") return "studio";
  return path.split("/").filter(Boolean)[0] ?? "studio";
};

const raised = pages.flatMap((page, index) => todosFromAnswer(answerAudit({ url: page.url, html: page.html }), family(pages[index]!.url)));
const { fresh, known } = freshTodos([], raised);
const markdown = todosAsMarkdown(
  fresh.map((todo) => {
    const pages = raised.filter((entry) => entry.id === todo.id).length;
    return pages > 1 ? { ...todo, why: `${todo.why} (${pages} of ${sweep.pages.length} pages)` } : todo;
  }),
  `The pages this repository builds — AEO and GEO — ${sweep.taken.slice(0, 10)}`
);
writeFileSync(new URL("../../docs/ANSWERS.md", import.meta.url), `${markdown}\n`);

/* The same pages, for the third reader. One run, three verdicts: the tab reads
   `public/seo.json` beside `public/answers.json`, so the search lane and the
   answer lane can never be readings of two different builds. */
const seo = sweepSeo(pages);
const seoJson = `${JSON.stringify(seo, null, 2)}\n`;
writeFileSync(new URL("../public/seo.json", import.meta.url), seoJson);
if (existsSync(join(root, "dist"))) writeFileSync(join(root, "dist", "seo.json"), seoJson);
writeFileSync(new URL("../../docs/SEO-SWEEP.md", import.meta.url), `${seoAsMarkdown(seo)}\n`);

/* And the workbench, which is the sweep turned into work: every failure filed
   against the file that writes the page. Written here so the tab reads a finished
   reading of this build rather than fetching 90 pages in a browser. */
const bench = buildWorkbench(sweep, seo);
const benchJson = `${JSON.stringify(bench, null, 2)}\n`;
writeFileSync(new URL("../public/workbench.json", import.meta.url), benchJson);
if (existsSync(join(root, "dist"))) writeFileSync(join(root, "dist", "workbench.json"), benchJson);
writeFileSync(new URL("../../docs/WORKBENCH.md", import.meta.url), `${workbenchAsMarkdown(bench)}\n`);

/* And the explanation for the numbers that read like a verdict on the writing:
   every page that renders in the browser, what a crawler gets, and which text the
   score was actually measured on. */
const zero = zeroRows(
  pages.map((page) => {
    const swept = sweep.pages.find((entry) => entry.url === page.url);
    const seoPage = seo.pages.find((entry) => entry.url === page.url);
    return {
      url: page.url,
      report: shellReport(page.html),
      aeo: swept?.aeo ?? null,
      geo: swept?.geo ?? null,
      seo: seoPage?.score ?? null,
    };
  }),
);
writeFileSync(new URL("../../docs/WHY-ZERO.md", import.meta.url), `${whyZeroAsMarkdown(zero)}\n`);

console.log(sweep.line);
console.log(seo.line);
console.log(bench.line);
console.log(zeroLine(zero));
console.log("");
for (const page of sweep.ranked.slice(0, 10)) {
  console.log(`${String(page.aeo ?? "—").padStart(3)}% AEO ${String(page.geo ?? "—").padStart(3)}% GEO  ${page.url.replace(origin, "") || "/"}`);
}
if (sweep.common.length) {
  console.log("");
  console.log("the checks these pages fail most often:");
  for (const entry of sweep.common) console.log(`  ${String(entry.count).padStart(3)}× ${entry.name} (${entry.id})`);
}
if (diff) {
  console.log("");
  console.log(diffAsMarkdown(diff, `Compared with the run on ${previous?.taken.slice(0, 10) || "an earlier date"}`));
}
console.log("");
console.log(`wrote public/answers.json, public/seo.json, public/workbench.json, docs/ANSWERS-SNAPSHOT.json, docs/ANSWERS.md, docs/SEO-SWEEP.md, docs/WORKBENCH.md and docs/WHY-ZERO.md — ${fresh.length} todos${known ? `, ${known} repeats collapsed` : ""}`);
