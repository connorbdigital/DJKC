/**
 * The bench, pointed at every page this repository builds.
 *
 * One page at a time answers "is this page quotable". Seventy-three at once
 * answers the question a person actually has — **which pages are worst, and are
 * they the ones people read** — and it answers it without a network, because the
 * pages are already on disk after a build.
 *
 * The output is two things: a ranked table for the tab, and a snapshot in the
 * shape `auditDiff.ts` already understands, so "is it better than last time" is
 * the same diff the site audit uses rather than a second kind of memory.
 */
import { answerAudit, scoreOf, type AnswerCheck, type AnswerReport } from "./aeoGeo";
import { shellReport, type ShellReport } from "./pageShell";
import { diffSnapshots, type AuditDiff, type AuditSnapshot } from "./auditDiff";

export interface SweptPage {
  url: string;
  title: string;
  /**
   * What a reader without JavaScript gets, when the page is a shell. Present here
   * because a score of zero on a client-rendered page is not a measurement of the
   * copy — it is a measurement of the framework, and the difference has to travel
   * with the number or every reader of the table will misread it.
   */
  shell?: {
    verdict: ShellReport["verdict"];
    /** Words in the authored page, scripts and fallback removed. */
    visibleWords: number;
    /** Words in the page's `<noscript>` block, which a non-JS reader does get. */
    noscriptWords: number;
    payloadWords: number;
    framework: string | null;
    /** Which text the audit read: the payload, the fallback, or the document. */
    source: ShellReport["source"];
  };
  /** True when the audit ran on text other than the document itself. */
  recovered?: boolean;
  /**
   * The page asks not to be indexed. It is still measured, but it is not work: a
   * noindex page cannot fail a check about being found.
   */
  private?: boolean;
  aeo: number | null;
  geo: number | null;
  failed: number;
  /** The first thing wrong, in the order the bench lists it. */
  worst: string;
  /** Failing check ids, so the tab can group them without re-running the audit. */
  checks: string[];
}

export interface AnswerSweep {
  taken: string;
  pages: SweptPage[];
  average: { aeo: number | null; geo: number | null };
  /** Worst first: the order a person should work in. */
  ranked: SweptPage[];
  /** Which checks fail most often across the build: the templates' own habits. */
  common: { id: string; name: string; count: number }[];
  /** The failures as one line, for a summary that has no room for a table. */
  line: string;
}

const average = (values: (number | null)[]): number | null => {
  const scored = values.filter((value): value is number => value !== null);
  return scored.length ? Math.round(scored.reduce((total, value) => total + value, 0) / scored.length) : null;
};

/**
 * A page's place in the queue: the two scores added, lowest first. A page neither
 * engine could judge at all goes last, because "we cannot tell" is not "worst" —
 * but a page that scored zero on both is first, which is the whole point.
 */
const score = (page: SweptPage): number => {
  if (page.aeo === null && page.geo === null) return 999;
  return (page.aeo ?? 0) + (page.geo ?? 0);
};

/**
 * The text to audit, and what the page is.
 *
 * A shell is audited on the text its own payload carries, because otherwise every
 * finding is about an empty document. The crawler's view is kept beside it: a page
 * that scores well here and shows one word to a crawler is exactly the page this
 * whole detour exists to make visible.
 */
export function textForAudit(page: { url: string; html: string }): { html: string; shell: ShellReport; recovered: boolean } {
  const shell = shellReport(page.html);
  const recovered = shell.verdict === "shell" && shell.source !== "document" && shell.recoveredHtml.length > 0;
  return { html: recovered ? shell.recoveredHtml : page.html, shell, recovered };
}

export function sweepAnswers(pages: { url: string; html: string }[], taken = new Date().toISOString()): AnswerSweep {
  const counted = new Map<string, { name: string; count: number }>();
  const swept: SweptPage[] = pages.map((page) => {
    const judged = textForAudit(page);
    const report = answerAudit({ url: page.url, html: judged.html });
    const failures = report.checks.filter((check) => check.verdict === "fail");
    const entry: SweptPage = {
      url: page.url,
      title: report.title || page.url,
      aeo: report.answers.aeo.score,
      geo: report.answers.geo.score,
      failed: failures.length,
      worst: failures[0]?.name ?? "nothing failing",
      checks: failures.map((check) => `${check.engine}:${check.id}`),
    };
    if (/<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(page.html)) entry.private = true;
    if (judged.shell.verdict === "shell") {
      entry.shell = {
        verdict: judged.shell.verdict,
        visibleWords: judged.shell.visibleWords,
        noscriptWords: judged.shell.noscriptWords,
        payloadWords: judged.shell.payloadWords,
        framework: judged.shell.framework,
        source: judged.shell.source,
      };
      entry.recovered = judged.recovered;
    }
    for (const check of report.checks) {
      if (check.verdict !== "fail") continue;
      const key = `${check.engine}:${check.id}`;
      const entry = counted.get(key) ?? { name: check.name, count: 0 };
      entry.count += 1;
      counted.set(key, entry);
    }
    return entry;
  });
  const common = [...counted.entries()]
    .map(([id, entry]) => ({ id, name: entry.name, count: entry.count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
  const aeo = average(swept.map((page) => page.aeo));
  const geo = average(swept.map((page) => page.geo));
  const failing = swept.filter((page) => page.failed > 0).length;
  return {
    taken,
    pages: swept,
    average: { aeo, geo },
    ranked: [...swept].sort((a, b) => score(a) - score(b)),
    common,
    line: `${swept.length} page${swept.length === 1 ? "" : "s"} · ${aeo ?? "—"}% answer engine · ${geo ?? "—"}% generative · ${failing} with a failure`,
  };
}

/** The sweep as the snapshot shape the diff engine already reads. */
export function sweepSnapshot(sweep: AnswerSweep): AuditSnapshot {
  return {
    taken: sweep.taken,
    kind: "site",
    source: "the pages this repository builds",
    pages: sweep.pages.map((page) => ({
      url: page.url,
      score: page.aeo !== null && page.geo !== null ? Math.round((page.aeo + page.geo) / 2) : (page.aeo ?? page.geo),
      failed: page.checks,
    })),
  };
}

/** This sweep against the last one, in the words the diff engine already uses. */
export function sweepDiff(previous: AuditSnapshot | null, sweep: AnswerSweep): AuditDiff {
  return diffSnapshots(previous, sweepSnapshot(sweep));
}

/** A report as the one line a copy button writes. */
export function reportLine(report: AnswerReport): string {
  const aeo = scoreOf(report.checks, "aeo");
  const geo = scoreOf(report.checks, "geo");
  return `${aeo.score ?? "—"}% AEO · ${geo.score ?? "—"}% GEO · ${report.checks.filter((check: AnswerCheck) => check.verdict === "fail").length} failures`;
}
