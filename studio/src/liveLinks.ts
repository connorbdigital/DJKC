/**
 * The live link audit: the half the offline one cannot do.
 *
 * `linkAudit.ts` checks every link against what exists in this repository, and says
 * plainly that the 160 addresses on other people's servers are not checked — because
 * it runs with the network unplugged, and a link that works because the wifi is on is
 * not the same claim as a link that resolves.
 *
 * This is the other half, run on a runner instead of a laptop: it takes the same
 * gathered links, keeps the external ones, fetches each once, and sorts what comes
 * back into five verdicts. The sorting is the point, and it is deliberately generous:
 *
 *   - **ok** — 2xx or 3xx. It is there.
 *   - **blocked** — 401, 403, 405, 406, 429, or a Cloudflare "are you a robot" 999.
 *     The server refused *a program*, which says nothing about a person with a
 *     browser. A link audit that called these broken would cry wolf every week.
 *   - **gone** — 404 or 410. The page really is not there. This fails the run.
 *   - **error** — 5xx, DNS failure, refused connection, timeout. Also fails the run.
 *   - **redirected** — a 3xx to somewhere else, reported with where it goes. Not a
 *     failure: sites move, and a link that follows is doing its job. Said out loud so
 *     a redirect chain nobody meant is visible before it is a 404.
 *   - **declared** — the Studio already records this site as down, with the date and
 *     what was seen (`LINKS.down`). Printed every week, failing none of them: a known
 *     outage is not the same as a broken promise, and a checker that confuses the two
 *     is a checker everybody learns to ignore.
 *
 * Everything here except `fetchOne` is pure, so the judgement can be tested without a
 * network and the run itself can be dry-run on a laptop.
 */

import { classify, type LinkCheckable } from "./linkAudit";

export type LiveVerdict = "ok" | "redirected" | "blocked" | "gone" | "error" | "unchecked" | "declared";

export interface LiveRow {
  url: string;
  verdict: LiveVerdict;
  /** The HTTP status, when there was one. */
  status?: number;
  /** Where it ends up, when it redirects. */
  to?: string;
  /** The failure, in words, when there is one. */
  why: string;
  /** Everywhere in the Studio that link appears. */
  sources?: string[];
}

/** The links that leave the repository: unique, sorted, and nothing else. */
export function externalLinks(links: LinkCheckable[]): { url: string; sources: string[] }[] {
  const byUrl = new Map<string, string[]>();
  for (const link of links) {
    const href = link.href.trim();
    /* Only the ones the offline audit could not answer. A GitHub blob link is an
       address, but it is a link into this repository, and file existence settles it
       without a network. */
    if (classify(href).kind !== "external") continue;
    const sources = byUrl.get(href) ?? [];
    if (!sources.includes(link.source)) sources.push(link.source);
    byUrl.set(href, sources);
  }
  return [...byUrl.entries()]
    .map(([url, sources]) => ({ url, sources }))
    .sort((a, b) => a.url.localeCompare(b.url));
}

export interface FetchResult {
  /** The final status after redirects, when the request finished. */
  status?: number;
  /** The final URL, when there was one. */
  finalUrl?: string;
  /** The failure the request itself threw, in words. */
  error?: string;
}

/**
 * What a result means for a link.
 *
 * The generous half is deliberate and documented above: a 403 from a site that
 * blocks bots is not a broken link, and an audit that says it is will be ignored
 * within a month.
 */
export function judgeLive(url: string, result: FetchResult): LiveRow {
  const base = { url, ...(result.status !== undefined ? { status: result.status } : {}) };
  if (result.error) {
    return { ...base, verdict: "error", why: result.error };
  }
  const status = result.status ?? 0;
  const redirected = Boolean(result.finalUrl) && result.finalUrl !== url;
  const to = redirected ? result.finalUrl : undefined;

  if (status >= 200 && status < 300) {
    return { ...base, ...(to ? { to } : {}), verdict: to ? "redirected" : "ok", why: to ? `Goes to ${to}.` : "2xx." };
  }
  if (status >= 300 && status < 400) {
    return { ...base, ...(to ? { to } : {}), verdict: "redirected", why: to ? `Redirects to ${to}.` : `${status} redirect.` };
  }
  if ([401, 403, 405, 406, 429, 999].includes(status)) {
    return { ...base, verdict: "blocked", why: `The server refused a program (${status}), which is not the same as refusing a person.` };
  }
  if (status === 404 || status === 410) {
    return { ...base, verdict: "gone", why: `Gone: ${status}.` };
  }
  if (status >= 500) {
    return { ...base, verdict: "error", why: `The server is unwell: ${status}.` };
  }
  return { ...base, verdict: "error", why: status ? `Unexpected status ${status}.` : "No status and no error: the request answered nothing." };
}

/** Only these two are failures of the promise. */
export const isFailure = (row: LiveRow): boolean => row.verdict === "gone" || row.verdict === "error";

export function liveLine(rows: LiveRow[]): string {
  const count = (verdict: LiveVerdict) => rows.filter((row) => row.verdict === verdict).length;
  const failed = rows.filter(isFailure).length;
  const declared = count("declared");
  return `${rows.length} links outside the repository · ${count("ok")} answered · ${count("redirected")} redirect · ${count("blocked")} refuse programs · ${count("unchecked")} not reached${
    declared ? ` · ${declared} declared down` : ""
  } · ${failed ? `**${failed} broken**` : "nothing broken"}.`;
}

export function liveAsMarkdown(rows: LiveRow[], taken: string): string {
  const failures = rows.filter(isFailure);
  const lines = [
    "# Every outside link, checked against the live internet",
    "",
    `Taken ${taken.slice(0, 19).replace("T", " ")} UTC by \`.github/workflows/links.yml\`.`,
    "",
    liveLine(rows),
    "",
    "The offline audit (`npm run links`, `docs/LINKS.md`) checks every link against this repository and refuses to guess about other people's servers. This is that guess made properly: each address fetched once, with a polite user agent, ten seconds of patience and no retries.",
    "",
    "A **403** here is not a broken link — it is a server telling a program to go away, which most of them do to every program. Only a **gone** (404/410) or an **error** (5xx, DNS, refused, timeout) means the promise is not kept.",
    "",
  ];
  if (failures.length) {
    lines.push("## Broken", "");
    for (const row of failures) {
      lines.push(`- \`${row.url}\` — ${row.why}${row.sources?.length ? ` — from ${row.sources.join(", ")}` : ""}`);
    }
    lines.push("");
  } else {
    lines.push("Nothing is broken: every outside link answers, or asks a program to go away.", "");
  }

  const declared = rows.filter((row) => row.verdict === "declared");
  if (declared.length) {
    lines.push("## Declared down, not counted against the run", "");
    for (const row of declared) {
      lines.push(`- \`${row.url}\` — ${row.why}`);
    }
    lines.push("");
  }

  lines.push("| link | verdict | status | where it goes |", "| --- | --- | --- | --- |");
  for (const row of rows) {
    lines.push(`| ${row.url.replace(/^https?:\/\//, "")} | ${row.verdict} | ${row.status ?? "—"} | ${row.to ? row.to.replace(/^https?:\/\//, "") : row.why} |`);
  }
  lines.push("");
  return lines.join("\n");
}
