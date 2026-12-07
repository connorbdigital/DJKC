/**
 * The page audit, as the Studio runs it.
 *
 * The rules live in `commerce/src/siteAudit.ts` and are imported rather than
 * copied. That is the whole point: a checker that exists twice checks two
 * different things within a month, and the one people trust is whichever ran last.
 * The shop's `/api/audit` and this tab answer with the same words because they are
 * the same function.
 *
 * The browser cannot read another site's HTML, so the four files are fetched
 * through `/api/site?raw=` — the Studio's existing guarded proxy (https only,
 * public hosts, no credentials, default port, a timeout and a byte ceiling). This
 * module does the orchestration and nothing else: fetch four things, hand them to
 * the engine, keep the report.
 */

import { auditPage, reportText, type Report } from "../../commerce/src/siteAudit";

export type AuditFetch = (url: string) => Promise<{ ok: boolean; status: number; text: string }>;

export interface AuditOutcome {
  ok: true;
  report: Report;
  /** Which of the three side files were actually read, for the honesty line. */
  sources: { robots: string; sitemap: string; llms: string };
}

export interface AuditFailure {
  ok: false;
  error: string;
}

/** The URL a `?raw=` call needs: absolute, encoded, and same-origin. */
export const rawPath = (target: string): string => `/api/site?raw=${encodeURIComponent(target)}`;

/** `https://example.co.uk/a-page` → `https://example.co.uk`, for the three side files. */
export function originOf(target: string): string | null {
  try {
    return new URL(target).origin;
  } catch {
    return null;
  }
}

const read = async (fetchImpl: AuditFetch, target: string): Promise<string | null> => {
  try {
    const answer = await fetchImpl(rawPath(target));
    return answer.ok && answer.text.trim() ? answer.text : null;
  } catch {
    return null;
  }
};

/**
 * Audit one page. Never throws: a failure is an answer, because the tab has to say
 * what happened rather than show a spinner that stops.
 */
export async function auditUrl(target: string, fetchImpl: AuditFetch, now: Date = new Date()): Promise<AuditOutcome | AuditFailure> {
  const origin = originOf(target);
  if (!origin) return { ok: false, error: "That is not an address. Paste a full URL, including https://." };

  const page = await read(fetchImpl, target);
  if (page === null) {
    return { ok: false, error: "That page could not be read — it may be down, or refusing this checker." };
  }

  const [robots, sitemap, llms] = await Promise.all([
    read(fetchImpl, `${origin}/robots.txt`),
    read(fetchImpl, `${origin}/sitemap.xml`),
    read(fetchImpl, `${origin}/llms.txt`),
  ]);

  const report = auditPage({ url: target, html: page, robots, sitemap, llms }, now);
  const size = (value: string | null) => (value === null ? "not read" : `${value.length} bytes`);
  return { ok: true, report, sources: { robots: size(robots), sitemap: size(sitemap), llms: size(llms) } };
}

/** The report as the plain text that gets pasted into a message or a brief. */
export const auditAsText = (report: Report, now: Date = new Date()): string => reportText(report, now);

/** One line for a pitch sheet or an Atlas note: what to fix first, or that there is nothing. */
export function headline(report: Report): string {
  if (report.score === null) return `${report.checks.length} checks, none decidable from what was served`;
  const first = report.first[0];
  return first
    ? `${report.score}% — first fix: ${first}`
    : `${report.score}% — nothing in the HTML is working against it`;
}

/** Groups in the order a reader should meet them. */
export const GROUP_ORDER = ["seo", "aeo", "geo", "product", "service"] as const;

export const GROUP_LABEL: Record<string, string> = {
  seo: "SEO — found by a search engine",
  aeo: "AEO — chosen as the answer",
  geo: "GEO — named by a generative engine",
  product: "Product page",
  service: "Service page",
};

/**
 * The Studio's proxy, as an `AuditFetch`.
 *
 * `/api/site?raw=` answers text/plain, so `response.json()` is not available for
 * a refusal — the body is either the page or an error written as plain text.
 * Exported from here rather than pasted into each component: two copies of a
 * fetch wrapper is two different ideas of what a failure looks like.
 */
export const proxyFetch: AuditFetch = async (url) => {
  const response = await fetch(url, { headers: { accept: "text/plain" } });
  const text = await response.text();
  if (!response.ok) {
    try {
      const body = JSON.parse(text) as { error?: string };
      return { ok: false, status: response.status, text: body.error ?? text };
    } catch {
      return { ok: false, status: response.status, text };
    }
  }
  return { ok: true, status: response.status, text };
};
