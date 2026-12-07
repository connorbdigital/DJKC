/**
 * An audit is a photograph; what a person wants is the film.
 *
 * A score on its own cannot answer "is this getting better?", because the only
 * honest answer is a comparison with the same measurement taken earlier. This
 * takes two runs of either report — one page's or a whole site's — and says what
 * broke, what got fixed, and what appeared or vanished since. It is deliberately
 * a pure function over two snapshots: no clock, no network, no storage, so the
 * same pair always produces the same sentence and a test can hold it still.
 *
 * A snapshot is small and JSON-shaped on purpose: it is meant to be committed,
 * read in a pull request, and diffed by git as well as by this file.
 */
import type { Report } from "../../commerce/src/siteAudit";
import type { SiteReport } from "./siteWide";

export interface PageSnapshot {
  url: string;
  score: number | null;
  /** Check ids that failed, in the order the report gave them. */
  failed: string[];
}

export interface AuditSnapshot {
  /** ISO date the run happened, as the run reported it. */
  taken: string;
  /** "page" for one address, "site" for a crawl. Mixed snapshots are refused. */
  kind: "page" | "site";
  /** What was measured: a URL for a page, an origin for a site. */
  source: string;
  pages: PageSnapshot[];
}

export interface AuditDiff {
  /** Positive means the average score rose. Null when either run had no score. */
  scoreDelta: number | null;
  /** Checks that failed before and pass now, across every page. */
  fixed: { url: string; check: string }[];
  /** Checks that passed (or were undecided) before and fail now. */
  broken: { url: string; check: string }[];
  /** Pages in this run that the earlier one did not have. */
  appeared: string[];
  /** Pages the earlier run had that this one does not. */
  vanished: string[];
  /** One sentence, the same one every time, for the same two snapshots. */
  summary: string;
}

const average = (pages: PageSnapshot[]): number | null => {
  const scored = pages.filter((page) => page.score !== null).map((page) => page.score as number);
  return scored.length ? Math.round(scored.reduce((total, score) => total + score, 0) / scored.length) : null;
};

/** A report as a snapshot. `taken` is passed in so a caller can pin the clock. */
export function snapshotPage(url: string, report: Report, taken: string): AuditSnapshot {
  return {
    taken,
    kind: "page",
    source: url,
    pages: [{ url, score: report.score, failed: report.checks.filter((check) => check.verdict === "fail").map((check) => check.id) }],
  };
}

/** A whole-site report as a snapshot: the site's own checks plus each page's. */
export function snapshotSite(origin: string, report: SiteReport, taken: string, pages: PageSnapshot[] = []): AuditSnapshot {
  return {
    taken,
    kind: "site",
    source: origin,
    pages: [{ url: origin, score: report.score, failed: report.checks.filter((check) => check.verdict === "fail").map((check) => check.id) }, ...pages],
  };
}

/** Snapshots from several projects, which is what a fleet-wide run produces. */
export function mergeSnapshots(snapshots: AuditSnapshot[], taken: string): AuditSnapshot {
  return {
    taken,
    kind: "site",
    source: snapshots.map((snapshot) => snapshot.source).join(" "),
    pages: snapshots.flatMap((snapshot) => snapshot.pages),
  };
}

const sentence = (diff: Omit<AuditDiff, "summary">, kind: AuditSnapshot["kind"]): string => {
  const parts: string[] = [];
  const noun = kind === "page" ? "check" : "check";
  if (diff.scoreDelta !== null) {
    parts.push(diff.scoreDelta === 0 ? "the score is unchanged" : `the score ${diff.scoreDelta > 0 ? "rose" : "fell"} ${Math.abs(diff.scoreDelta)} point${Math.abs(diff.scoreDelta) === 1 ? "" : "s"}`);
  } else {
    parts.push("there is no score to compare");
  }
  if (diff.fixed.length) parts.push(`${diff.fixed.length} ${noun}${diff.fixed.length === 1 ? "" : "s"} fixed`);
  if (diff.broken.length) parts.push(`${diff.broken.length} newly failing`);
  if (diff.appeared.length) parts.push(`${diff.appeared.length} page${diff.appeared.length === 1 ? "" : "s"} new`);
  if (diff.vanished.length) parts.push(`${diff.vanished.length} gone`);
  if (parts.length === 1) parts.push("nothing moved");
  return `${parts.join(", ")}.`.replace(/^./, (first) => first.toUpperCase());
};

/**
 * Two runs, compared. Order does not matter to the answer, and a page that
 * exists in both is compared check by check rather than by score alone — a page
 * that fixed one thing and broke another has not improved, whatever the number did.
 */
export function diffSnapshots(before: AuditSnapshot | null, after: AuditSnapshot): AuditDiff {
  if (!before) {
    const fresh = { scoreDelta: null, fixed: [], broken: [], appeared: after.pages.map((page) => page.url), vanished: [] };
    return { ...fresh, summary: `First run — ${after.pages.length} page${after.pages.length === 1 ? "" : "s"}, nothing to compare with yet.` };
  }
  const old = new Map(before.pages.map((page) => [page.url, page]));
  const now = new Map(after.pages.map((page) => [page.url, page]));
  const fixed: AuditDiff["fixed"] = [];
  const broken: AuditDiff["broken"] = [];
  const appeared: string[] = [];
  const vanished: string[] = [];

  for (const [url, page] of now) {
    const previous = old.get(url);
    if (!previous) {
      appeared.push(url);
      continue;
    }
    for (const check of page.failed) if (!previous.failed.includes(check)) broken.push({ url, check });
    for (const check of previous.failed) if (!page.failed.includes(check)) fixed.push({ url, check });
  }
  for (const url of old.keys()) if (!now.has(url)) vanished.push(url);

  const delta = average(before.pages) !== null && average(after.pages) !== null ? (average(after.pages) as number) - (average(before.pages) as number) : null;
  const partial = { scoreDelta: delta, fixed, broken, appeared, vanished };
  return { ...partial, summary: sentence(partial, after.kind) };
}

/** Reading a committed snapshot back, without trusting its shape. */
export function parseSnapshot(text: string): AuditSnapshot | null {
  try {
    const parsed = JSON.parse(text) as Partial<AuditSnapshot>;
    if (!parsed || typeof parsed !== "object") return null;
    if (parsed.kind !== "page" && parsed.kind !== "site") return null;
    if (typeof parsed.source !== "string" || !Array.isArray(parsed.pages)) return null;
    const pages = parsed.pages
      .filter((page): page is PageSnapshot => Boolean(page) && typeof page.url === "string")
      .map((page) => ({
        url: page.url,
        score: typeof page.score === "number" ? page.score : null,
        failed: Array.isArray(page.failed) ? page.failed.filter((id): id is string => typeof id === "string") : [],
      }));
    return { taken: typeof parsed.taken === "string" ? parsed.taken : "", kind: parsed.kind, source: parsed.source, pages };
  } catch {
    return null;
  }
}

/** The diff as the handful of lines a person would read in a pull request. */
export function diffAsMarkdown(diff: AuditDiff, label = "Since the last run"): string {
  const lines = [`## ${label}`, "", diff.summary, ""];
  if (diff.broken.length) {
    lines.push("**Newly failing**", "");
    for (const entry of diff.broken.slice(0, 25)) lines.push(`- \`${entry.check}\` — ${entry.url}`);
    if (diff.broken.length > 25) lines.push(`- …and ${diff.broken.length - 25} more`);
    lines.push("");
  }
  if (diff.fixed.length) {
    lines.push("**Fixed**", "");
    for (const entry of diff.fixed.slice(0, 25)) lines.push(`- \`${entry.check}\` — ${entry.url}`);
    if (diff.fixed.length > 25) lines.push(`- …and ${diff.fixed.length - 25} more`);
    lines.push("");
  }
  if (diff.appeared.length) lines.push(`**New pages**: ${diff.appeared.join(", ")}`, "");
  if (diff.vanished.length) lines.push(`**Gone**: ${diff.vanished.join(", ")}`, "");
  return lines.join("\n").trimEnd();
}
