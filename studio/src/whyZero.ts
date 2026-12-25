/**
 * Why a page reads zero: the document behind the number.
 *
 * A shell scores badly for a reason that has nothing to do with its writing, and a
 * table of scores cannot say so. This module turns the sweep into the explanation:
 * for every page that renders in the browser, what a reader without JavaScript
 * actually receives, what the page's own payload carries, and which of those the
 * score was measured on.
 *
 * It exists because the same conversation keeps happening — "it says 0, is the copy
 * bad?" — and the answer is almost always "the copy is fine; nothing can see it".
 */

import type { ShellReport } from "./pageShell";

export interface ZeroRow {
  url: string;
  /** The host, which is also how the rows group. */
  site: string;
  framework: string | null;
  /** What a reader without JavaScript gets, and where it came from. */
  visibleWords: number;
  noscriptWords: number;
  payloadWords: number;
  source: ShellReport["source"];
  /** The words the score was actually measured on. */
  measuredOn: number;
  aeo: number | null;
  geo: number | null;
  seo: number | null;
  /** The page's own line, from `shellReport`. */
  line: string;
}

export interface ZeroInput {
  url: string;
  report: ShellReport;
  aeo?: number | null;
  geo?: number | null;
  seo?: number | null;
}

const hostOf = (url: string): string => {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
};

/** Every page that cannot be read without JavaScript, emptiest first. */
export function zeroRows(rows: ZeroInput[]): ZeroRow[] {
  return rows
    .filter((row) => row.report.verdict === "shell")
    .map((row) => ({
      url: row.url,
      site: hostOf(row.url),
      framework: row.report.framework,
      visibleWords: row.report.visibleWords,
      noscriptWords: row.report.noscriptWords,
      payloadWords: row.report.payloadWords,
      source: row.report.source,
      measuredOn: row.report.count,
      aeo: row.aeo ?? null,
      geo: row.geo ?? null,
      seo: row.seo ?? null,
      line: row.report.line,
    }))
    .sort((a, b) => a.visibleWords + a.noscriptWords - (b.visibleWords + b.noscriptWords) || a.url.localeCompare(b.url));
}

/** The one-line summary the runner prints: how many, and how many have nothing at all. */
export function zeroLine(rows: ZeroRow[]): string {
  const empty = rows.filter((row) => row.visibleWords + row.noscriptWords === 0).length;
  const recoverable = rows.filter((row) => row.source === "payload").length;
  return `${rows.length} page${rows.length === 1 ? "" : "s"} render in the browser · ${empty} show a crawler nothing at all · ${recoverable} carry their words in a payload the audit can read.`;
}

/** The document, with the reading that produced each row. */
export function whyZeroAsMarkdown(rows: ZeroRow[]): string {
  const lines = [
    "# Why a page can read zero",
    "",
    zeroLine(rows),
    "",
    "A client-rendered page is not an empty page, and it is not a page a crawler can read either. Both halves are true at once, which is why a bare score misleads: the number below was measured on **the text the page's own payload carries**, not on the empty document a request for the URL returns.",
    "",
    "Two things follow, and they are different jobs:",
    "",
    "- **If a row says `payload`** — the copy exists and is decent. Nothing that does not run JavaScript can see it. The fix is rendering (prerender it, server-render it, or emit a noscript summary), not writing.",
    "- **If a row says `noscript`** — the author thought about a reader without JavaScript. What that reader gets is what the answer engines quote; it is short, but it is honest, and it is the fallback to build on.",
    "- **If a row says `document`** — there is nothing to read at all. That page is invisible to everything except a browser.",
    "",
    "| page | what a crawler gets | payload | measured on | AEO | GEO | SEO |",
    "| --- | --- | --- | --- | --- | --- | --- |",
  ];
  for (const row of rows) {
    const noJs = row.visibleWords + row.noscriptWords;
    lines.push(
      `| ${row.url.replace(/^https?:\/\//, "")} | ${noJs} word${noJs === 1 ? "" : "s"}${
        row.framework ? ` · ${row.framework}` : ""
      } | ${row.payloadWords} | ${row.source} (${row.measuredOn}) | ${row.aeo ?? "—"} | ${row.geo ?? "—"} | ${row.seo ?? "—"} |`,
    );
  }
  lines.push("", "## What each row means", "");
  for (const row of rows) {
    lines.push(`### ${row.url.replace(/^https?:\/\//, "")}`, "", row.line, "");
  }
  return lines.join("\n");
}
