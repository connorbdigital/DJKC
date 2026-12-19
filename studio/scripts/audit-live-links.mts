/**
 * Check the links that leave this repository, against the live internet.
 *
 *   npm run links:live            # fetch them all
 *   npm run links:live -- --list  # print what it would fetch, fetch nothing
 *   npm run links:live -- --only=vercel --limit=5
 *
 * This is the half the offline audit refuses to guess at (`docs/LINKS.md`): 160
 * addresses on other people's servers. It is meant to run on a runner, on a schedule,
 * in `.github/workflows/links.yml` — and it exits non-zero when a link is gone or
 * erroring, so a dead link fails the run instead of being noticed in six months.
 *
 * A 403 is reported, and is not a failure: most servers refuse every program, which
 * says nothing about whether a person can reach the page.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildAtlas } from "../src/atlas.ts";
import { externalLinks, isFailure, judgeLive, liveAsMarkdown, liveLine, type FetchResult, type LiveRow } from "../src/liveLinks.ts";
import { literalLinks, studioLinks } from "../src/linkAudit.ts";
import { KNOWN_DOWN } from "../src/resources.ts";
import { readdirSync, readFileSync, statSync } from "node:fs";

const args = process.argv.slice(2);
const flag = (name: string): string | undefined => args.find((arg) => arg.startsWith(`--${name}=`))?.split("=").slice(1).join("=");
const has = (name: string) => args.includes(`--${name}`);

const studio = new URL("..", import.meta.url).pathname;
const repo = join(studio, "..");

/* The same links the offline audit gathers, so the two cannot disagree about what
   the Studio emits. The literals are included: a link typed into a component leaves
   the repository just as much as one in a data file. */
const CONTENT_MODULES = new Set([
  "studio/src/builder.ts",
  "studio/src/templateSites.ts",
  "studio/src/pageProxy.ts",
  "studio/src/components/Anatomy.tsx",
]);

const sources: { path: string; text: string }[] = [];
const collect = (dir: string) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      if (entry !== "node_modules") collect(full);
      continue;
    }
    if (!/\.(tsx?|html)$/.test(entry) || /\.test\.tsx?$/.test(entry)) continue;
    sources.push({ path: `studio/${full.slice(studio.length).replace(/^\//, "")}`, text: readFileSync(full, "utf8") });
  }
};
collect(join(studio, "src"));

const outside = externalLinks([...studioLinks(buildAtlas()), ...literalLinks(sources, CONTENT_MODULES)]);

/* A link the Studio already records as down is not fetched: fetching it every week to
   be told again that it is down is 66 requests' worth of waste and a red run for a fact
   we already know and already print. It is reported, with the date and the reason the
   Studio gives, so it stays visible instead of quietly disappearing. */
const down = new Map(KNOWN_DOWN.map((entry) => [entry.href, entry]));
const declared = outside.filter((link) => down.has(link.url));
const all = outside.filter((link) => !down.has(link.url));

const only = flag("only");
const limit = Number(flag("limit") ?? "0");
let targets = only ? all.filter((link) => link.url.includes(only)) : all;
if (limit > 0) targets = targets.slice(0, limit);

if (has("list")) {
  for (const target of targets) console.log(`${target.url}  ← ${target.sources.length} place${target.sources.length === 1 ? "" : "s"}`);
  for (const link of declared) console.log(`${link.url}  ← declared down: ${down.get(link.url)?.why}`);
  console.log(`${targets.length} of ${all.length} outside links would be fetched; ${declared.length} declared down and left alone.`);
  process.exit(0);
}

/**
 * One link, once.
 *
 * HEAD first because it is cheap, GET when a server answers HEAD with a refusal it
 * would not give a GET (403/405/501) — the verdict is about the page, not about the
 * method. Ten seconds, no retries, and a user agent that says who is calling: a
 * fetcher in a mask gets what it deserves.
 */
async function fetchOne(url: string): Promise<FetchResult> {
  const attempt = async (method: "HEAD" | "GET"): Promise<Response> =>
    fetch(url, {
      method,
      redirect: "follow",
      signal: AbortSignal.timeout(10_000),
      headers: {
        "user-agent": "DJKC-Studio-Link-Audit/1.0 (+https://github.com/connorbdigital/DJKC)",
        accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
      },
    });

  try {
    let response = await attempt("HEAD");
    if ([403, 405, 501].includes(response.status)) response = await attempt("GET");
    return { status: response.status, finalUrl: response.url };
  } catch (error) {
    /* The error names the failure: DNS, refusal, timeout, TLS. Say which. */
    const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    return { error: message.replace(/\s+/g, " ").slice(0, 160) };
  }
}

const rows: LiveRow[] = declared.map<LiveRow>((link) => ({
  url: link.url,
  verdict: "declared",
  why: `${down.get(link.url)?.why ?? "declared down"} — ${down.get(link.url)?.label ?? link.url}`,
  sources: link.sources,
}));
const CONCURRENCY = 6;
for (let index = 0; index < targets.length; index += CONCURRENCY) {
  const batch = targets.slice(index, index + CONCURRENCY);
  const results = await Promise.all(batch.map(async (target) => {
    const result = await fetchOne(target.url);
    return { ...judgeLive(target.url, result), sources: target.sources };
  }));
  rows.push(...results);
  for (const row of results) console.log(`${row.verdict.padEnd(10)} ${row.status ?? "—"} ${row.url}`);
  /* A short pause between batches: the point is to check links, not to hammer a
     server belonging to somebody who never asked for this. */
  if (index + CONCURRENCY < targets.length) await new Promise((resolve) => setTimeout(resolve, 250));
}

for (const row of declared) console.log(`declared   — ${row.url} (not fetched: ${down.get(row.url)?.why})`);

rows.sort((a, b) => (isFailure(a) === isFailure(b) ? a.url.localeCompare(b.url) : isFailure(a) ? -1 : 1));

const taken = new Date().toISOString();
const target = join(repo, "docs", "LINKS-LIVE.md");
let markdown = liveAsMarkdown(rows, taken);

/* If the only thing that changed is when it was taken, the file is left alone: a commit
   that says "same as last week, but Tuesday" is noise in a history, and noise in a
   history is how a report stops being read. */
try {
  const previous = readFileSync(target, "utf8");
  const body = (text: string) => text.replace(/^Taken .*$/m, "");
  if (body(previous) === body(markdown)) markdown = previous.trimEnd();
} catch {
  /* First run: nothing to compare against. */
}
writeFileSync(target, `${markdown}\n`);

const failures = rows.filter(isFailure);
console.log("");
console.log(liveLine(rows));
console.log(`wrote docs/LINKS-LIVE.md — ${rows.length} links checked at ${taken}.`);

/* The step summary the workflow prints, so a failure is readable without opening an
   artifact: the line, then the broken links and where in the Studio they appear. */
if (process.env.GITHUB_STEP_SUMMARY) {
  writeFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    [
      "## Every outside link",
      "",
      liveLine(rows),
      "",
      ...failures.map((row) => `- \`${row.url}\` — ${row.why}`),
      "",
      "Full table: `docs/LINKS-LIVE.md`, in the run's artifacts.",
      "",
    ].join("\n"),
  );
}

if (failures.length) {
  console.error(`\n${failures.length} link${failures.length === 1 ? "" : "s"} broken:`);
  for (const row of failures) console.error(`  ${row.url} — ${row.why} — from ${row.sources.join(", ")}`);
  process.exitCode = 1;
}
