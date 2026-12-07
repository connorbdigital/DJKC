/**
 * SEO and AEO, per project.
 *
 * The Studio could already audit one pasted URL — the engine is
 * `commerce/src/siteAudit.ts`, and it is imported rather than copied, so a
 * verdict here and a verdict on the shop's own `/audit.html` are the same
 * verdict. What it could not do was answer the question people actually have:
 * **which of my projects is in worse shape than the others, and why**.
 *
 * That is what this module is. It takes the projects from Anything, decides which
 * of them have a published URL worth auditing at all (an unpublished project
 * cannot be crawled, and saying "0%" about one would be a lie dressed as a mark),
 * sorts the rest worst-first, and rolls the per-group numbers up so a person can
 * see "SEO fine, AEO nothing" without reading forty checks.
 *
 * The three groups are the engine's own, named for a person rather than a crawler:
 * SEO is what a search engine needs, AEO is what an answer engine needs (a
 * question in the heading and the answer in the first line), and GEO is what a
 * generative engine needs (machine-readable files and claims that can be checked).
 * What none of them can see is listed in `NOT_VISIBLE` — rankings, traffic,
 * backlinks and Core Web Vitals are not in a page's HTML, and a checker that
 * guesses at them is a checker nobody should quote.
 */
import { auditPage, type Group, type Report } from "../../commerce/src/siteAudit";

/** What an audit needs from a project: its name and its published address. */
export interface AuditableProject {
  id: string;
  name: string;
  url: string | null;
}

export interface AuditedProject {
  id: string;
  name: string;
  url: string;
  report: Report;
}

export interface SkippedProject {
  id: string;
  name: string;
  reason: string;
}

/**
 * The projects with something to audit, and the ones without, each said plainly.
 *
 * A project with no published URL is not a failure and not a zero: there is
 * nothing to crawl yet. It is kept in its own list so the tab can show it without
 * scoring it.
 */
export function auditable(projects: AuditableProject[]): { audit: { id: string; name: string; url: string }[]; skipped: SkippedProject[] } {
  const audit: { id: string; name: string; url: string }[] = [];
  const skipped: SkippedProject[] = [];
  for (const project of projects) {
    if (!project.url) {
      skipped.push({ id: project.id, name: project.name, reason: "not published yet — there is nothing for a crawler to read" });
      continue;
    }
    if (!/^https:\/\//i.test(project.url)) {
      skipped.push({ id: project.id, name: project.name, reason: "not an https address, so it will not be fetched" });
      continue;
    }
    audit.push({ id: project.id, name: project.name, url: project.url });
  }
  return { audit, skipped };
}

/** One group's numbers, and a score that is null when nothing could be decided. */
export function groupScore(report: Report, group: Group): { pass: number; fail: number; unknown: number; score: number | null } {
  const checks = report.checks.filter((check) => check.group === group);
  const pass = checks.filter((check) => check.verdict === "pass").length;
  const fail = checks.filter((check) => check.verdict === "fail").length;
  const unknown = checks.filter((check) => check.verdict === "unknown").length;
  const decided = pass + fail;
  return { pass, fail, unknown, score: decided ? Math.round((pass / decided) * 100) : null };
}

export const AUDIT_GROUPS: { id: Group; label: string; what: string }[] = [
  {
    id: "seo",
    label: "SEO",
    what: "What a search engine needs to index the page and choose it for a query: a title of the right length, a description, one h1, a canonical, no accidental noindex, and a sitemap that lists it.",
  },
  {
    id: "aeo",
    label: "AEO",
    what: "What an answer engine needs to quote it: the question in the heading, the answer in the first line under it, an FAQ block with the same words, and no answer that only appears after a script runs.",
  },
  {
    id: "geo",
    label: "GEO",
    what: "What a generative engine needs to trust it: machine-readable files (llms.txt, a sitemap, a robots.txt that names the crawlers), structured data it can validate, a named author, and dates that move when the page does.",
  },
];

/**
 * What no amount of reading one page can tell you.
 *
 * This list is not humility, it is the difference between a checker and a
 * horoscope: none of these are in the HTML, and every one of them is something a
 * person will ask about.
 */
export const NOT_VISIBLE: { what: string; where: string }[] = [
  { what: "Where it ranks, for which query", where: "Google Search Console, or the SERP itself" },
  { what: "How many people came, or from where", where: "Vercel Web Analytics, or Search Console" },
  { what: "Who links to it", where: "Search Console's links report; nothing on the page knows" },
  { what: "Core Web Vitals as a real visitor felt them", where: "Search Console's field data, or Vercel Speed Insights" },
  { what: "Whether a crawler was blocked by a firewall", where: "Search Console's URL inspector" },
  { what: "Whether two pages on the site share a title", where: "an audit of the whole site, not of one page" },
  { what: "Whether the structured data validates", where: "Google's Rich Results Test — this reads it, it does not run it" },
];

/** The line under a project's name: how it did, in numbers and in words. */
export function seoLine(report: Report): string {
  const { counts, score } = report;
  if (score === null) return `${counts.unknown} checks could not be decided — nothing here is a verdict.`;
  return `${counts.pass} pass · ${counts.fail} fail${counts.unknown ? ` · ${counts.unknown} not decidable` : ""} · ${score}%`;
}

/**
 * Worst first, and the ones that could not be scored last.
 *
 * The list is a work queue, not a leaderboard: the project with the most failures
 * is the one to open first, and a project where nothing could be decided is not
 * better than one with three failures — it is unknown, and it goes at the end
 * where it cannot be mistaken for a good result.
 */
export function rankAudits(audits: AuditedProject[]): AuditedProject[] {
  const weight = (audit: AuditedProject) => {
    const score = audit.report.score;
    return score === null ? 1_000 : score;
  };
  return [...audits].sort((a, b) => weight(a) - weight(b) || b.report.counts.fail - a.report.counts.fail || a.name.localeCompare(b.name));
}

export interface SeoSummary {
  audited: number;
  scored: number;
  average: number | null;
  best: { name: string; score: number } | null;
  worst: { name: string; score: number } | null;
  /** Group totals across every audited project, so "AEO is the hole" is visible. */
  groups: Record<Group, { pass: number; fail: number; unknown: number; score: number | null }>;
  failures: number;
}

/** The account, in one paragraph's worth of numbers. */
export function seoSummary(audits: AuditedProject[]): SeoSummary {
  const scored = audits.filter((audit) => audit.report.score !== null);
  const groups = Object.fromEntries(AUDIT_GROUPS.map((group) => [group.id, { pass: 0, fail: 0, unknown: 0, score: null }])) as SeoSummary["groups"];
  for (const group of AUDIT_GROUPS) {
    for (const audit of audits) {
      const score = groupScore(audit.report, group.id);
      groups[group.id].pass += score.pass;
      groups[group.id].fail += score.fail;
      groups[group.id].unknown += score.unknown;
    }
    const decided = groups[group.id].pass + groups[group.id].fail;
    groups[group.id].score = decided ? Math.round((groups[group.id].pass / decided) * 100) : null;
  }
  const ranked = scored
    .map((audit) => ({ name: audit.name, score: audit.report.score as number }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return {
    audited: audits.length,
    scored: scored.length,
    average: scored.length ? Math.round(ranked.reduce((total, entry) => total + entry.score, 0) / scored.length) : null,
    best: ranked[0] ?? null,
    worst: ranked[ranked.length - 1] ?? null,
    groups,
    failures: audits.reduce((total, audit) => total + audit.report.counts.fail, 0),
  };
}

/** Run the engine over one project. Never throws: a failure is an answer. */
export function auditProject(
  project: { id: string; name: string; url: string },
  input: { html: string; robots?: string | null; sitemap?: string | null; llms?: string | null },
  now: Date = new Date()
): AuditedProject {
  return { id: project.id, name: project.name, url: project.url, report: auditPage({ url: project.url, ...input }, now) };
}

/**
 * The brief that follows an audit: the failures, worst first, as work.
 *
 * It carries the checks' own `fix` lines rather than a summary of them, because
 * the engine already wrote the one action that turns each failure into a pass,
 * and rewriting those is how two versions of the same advice start to disagree.
 */
export function auditBrief(project: { name: string }, report: Report, max = 12_000): string {
  const failures = report.checks.filter((check) => check.verdict === "fail");
  if (!failures.length) {
    return `The page ${report.url} passes every check that could be decided (${report.counts.pass}). Nothing to fix from this audit. What it cannot see — rankings, traffic, backlinks, field data — is in Search Console, not here.`;
  }
  const lines = [
    `Fix the ${failures.length} failing checks on ${report.url} (project: ${project.name}), in this order. One change per check; do not restyle the page.`,
    "",
    ...failures.map((check, index) => `${index + 1}. [${check.group.toUpperCase()}] ${check.name}\n   Found: ${check.evidence}\n   Do: ${check.fix}`),
    "",
    `Checks already passing: ${report.counts.pass}. Do not break one to fix another — re-run the audit before you stop and say which check ids changed.`,
  ];
  return lines.join("\n").slice(0, max);
}
