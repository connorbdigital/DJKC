/**
 * The SEO lane, pointed at exactly the pages the answer lane reads.
 *
 * The AEO and GEO bench had a sweep: every built page, scored, worst first, the
 * failures counted across the whole build so a template's habit is visible as a
 * habit rather than as seventy separate problems. SEO had a per-project audit and
 * a pull request nobody read. That asymmetry is the thing this file fixes.
 *
 * It does not re-implement search-engine checks — there is already an engine in
 * `commerce/src/siteAudit.ts`, the one behind the shop's own `/audit.html`, and
 * two checkers with two opinions is worse than one. What is added here is the
 * *shape*: the same ranked table, the same counts, the same snapshot, so the
 * three readers can be compared line by line instead of being three tabs apart.
 *
 * What none of this can see is listed in `SEO_BLIND` and repeated in the tab:
 * rankings, traffic, backlinks, Core Web Vitals and whether anybody clicks are
 * not in a page's HTML, and a checker that guesses at them is a checker to
 * distrust.
 */
import { auditPage, type Check, type Report } from "../../commerce/src/siteAudit";

export interface SeoPage {
  url: string;
  title: string;
  /** Percentage of decidable search-engine checks that passed, or null. */
  score: number | null;
  failed: number;
  /** The first failing check, in the engine's own order. */
  worst: string;
  /** Failing check ids, so the tab can group them without re-auditing. */
  checks: string[];
}

export interface SeoLane {
  taken: string;
  pages: SeoPage[];
  average: number | null;
  /** Worst first: the order a person should work in. */
  ranked: SeoPage[];
  /** Which checks fail most often across the build. */
  common: { id: string; name: string; count: number }[];
  line: string;
}

/** The search-engine checks only, from a full report. */
export function seoChecks(report: Report): Check[] {
  return report.checks.filter((check) => check.group === "seo");
}

/** The search half of one page, in the same words the engine uses everywhere. */
export function seoOf(url: string, html: string, extras: { robots?: string | null; sitemap?: string | null } = {}): {
  report: Report;
  score: number | null;
  failed: number;
  worst: string;
} {
  const report = auditPage({ url, html, robots: extras.robots ?? null, sitemap: extras.sitemap ?? null });
  const checks = seoChecks(report);
  const failed = checks.filter((check) => check.verdict === "fail");
  const decided = checks.filter((check) => check.verdict !== "unknown");
  const score = decided.length ? Math.round((100 * (decided.length - failed.length)) / decided.length) : null;
  return { report, score, failed: failed.length, worst: failed[0]?.name ?? "nothing failed" };
}

const average = (values: (number | null)[]): number | null => {
  const scored = values.filter((value): value is number => value !== null);
  return scored.length ? Math.round(scored.reduce((total, value) => total + value, 0) / scored.length) : null;
};

export function sweepSeo(pages: { url: string; html: string }[], taken = new Date().toISOString()): SeoLane {
  const swept: SeoPage[] = [];
  const counts = new Map<string, { name: string; count: number }>();

  for (const page of pages) {
    const { report, score } = seoOf(page.url, page.html);
    const failing = seoChecks(report).filter((check) => check.verdict === "fail");
    swept.push({
      url: page.url,
      title: report.verdict.split(".")[0] ?? page.url,
      score,
      failed: failing.length,
      worst: failing[0]?.name ?? "nothing failed",
      checks: failing.map((check) => check.id),
    });
    for (const check of failing) {
      const existing = counts.get(check.id);
      if (existing) existing.count += 1;
      else counts.set(check.id, { name: check.name, count: 1 });
    }
  }

  const ranked = [...swept].sort((left, right) => {
    if (left.score === null && right.score === null) return 0;
    if (left.score === null) return 1;
    if (right.score === null) return -1;
    return left.score - right.score;
  });

  const mean = average(swept.map((page) => page.score));
  const common = [...counts.entries()]
    .map(([id, value]) => ({ id, ...value }))
    .sort((left, right) => right.count - left.count);
  const worstHabit = common[0];

  return {
    taken,
    pages: swept,
    average: mean,
    ranked,
    common,
    line: swept.length
      ? `${swept.length} ${swept.length === 1 ? "page" : "pages"}, ${mean ?? 0}% average for a search engine${
          worstHabit ? ` — ${worstHabit.count} of them ${worstHabit.name.toLowerCase()}` : ""
        }.`
      : "no pages to read: build first, then sweep.",
  };
}

/** The checks that are not in any page, said once so the tab does not imply otherwise. */
export const SEO_BLIND: { what: string; where: string }[] = [
  { what: "Where it ranks, and for which words", where: "Search Console, and nowhere else — no page contains its own position" },
  { what: "Traffic, impressions, click-through", where: "Analytics, or Search Console's performance report" },
  { what: "Backlinks and their quality", where: "A crawler like Ahrefs, Majestic or the Search Console links report" },
  { what: "Core Web Vitals in the field", where: "CrUX, via PageSpeed Insights — the lab number is not the field number" },
  { what: "Whether the page is indexed, and how long it took", where: "Search Console's URL inspection" },
  { what: "Whether the words win a snippet", where: "The search result itself, over weeks" },
];

/** The lane as Markdown, for `docs/`. */
export function seoAsMarkdown(lane: SeoLane, perPage = 12): string {
  const lines = [
    "# SEO sweep — every built page, worst first",
    "",
    lane.line,
    "",
    "| Page | Score | First thing wrong |",
    "| --- | --- | --- |",
    ...lane.ranked.slice(0, perPage).map((page) => `| ${page.url} | ${page.score === null ? "—" : `${page.score}%`} | ${page.worst} |`),
    "",
    "## Failing most often",
    "",
    ...(lane.common.length ? lane.common.map((entry) => `- **${entry.name}** — ${entry.count} pages`) : ["- Nothing fails everywhere, which is itself worth checking."]),
    "",
    "## What no page can tell us",
    "",
    ...SEO_BLIND.map((entry) => `- **${entry.what}** — ${entry.where}.`),
    "",
  ];
  return lines.join("\n");
}
