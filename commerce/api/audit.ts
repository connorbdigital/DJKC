/**
 * `GET /api/audit?url=https://example.com/page` — the page, read the way three
 * different readers would read it.
 *
 * This endpoint fetches somebody else's website, which is the one thing a public
 * function must never do carelessly: without a guard it is a way to reach the
 * machine's own network from the internet. So the target is checked before every
 * request *and* before every redirect — a public URL that 302s to `10.0.0.5` is
 * the obvious dodge — only `http`/`https` on the standard ports is allowed, the
 * response is capped, and the whole thing times out rather than hanging.
 *
 * The judgement itself is in `src/siteAudit.ts` and is pure. This file only
 * fetches, and it says which of the four files it managed to read so a report can
 * admit what it could not check.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import { auditPage, reportText } from "../src/siteAudit.js";

const MAX_BYTES = 600_000;
const TIMEOUT_MS = 9_000;
const MAX_REDIRECTS = 2;

const json = (res: ServerResponse, status: number, body: unknown): void => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=3600");
  res.end(JSON.stringify(body));
};

const IPV4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

/** Reasons a hostname is not the public internet. Named so the refusal can explain itself. */
export function privateReason(hostname: string): string | null {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!host) return "no host";
  if (host === "localhost" || host.endsWith(".localhost")) return "localhost";
  /* Before the .internal rule: the metadata service is the one worth naming exactly,
     because it is the address that turns a URL field into a credential leak. */
  if (host === "metadata.google.internal" || host === "metadata" || host === "instance-data") return "the cloud metadata service";
  if (host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".home.arpa")) return "a private network name";
  if (host === "::1" || host === "::" || host.startsWith("fe80:") || host.startsWith("fd") || host.startsWith("fc"))
    return "a private IPv6 address";
  if (!host.includes(".") && !host.includes(":")) return "not a public domain name";

  const ip = IPV4.exec(host);
  if (ip) {
    const [a, b] = [Number(ip[1]), Number(ip[2])];
    if (a === 10 || a === 127 || a === 0) return "a private IPv4 address";
    if (a === 172 && b >= 16 && b <= 31) return "a private IPv4 address";
    if (a === 192 && b === 168) return "a private IPv4 address";
    if (a === 169 && b === 254) return "a link-local or metadata address";
    if (a === 100 && b >= 64 && b <= 127) return "a carrier-grade NAT address";
    if (a >= 224) return "a multicast or reserved address";
  }
  return null;
}

/** A target this endpoint is willing to fetch, or the reason it is not. */
export function guardedUrl(raw: string): { url: URL } | { error: string } {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return { error: "That is not a URL. Paste a full address, including https://." };
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return { error: "Only http and https addresses can be checked." };
  if (url.username || url.password) return { error: "Remove the username and password from the address." };
  const blocked = privateReason(url.hostname);
  if (blocked) return { error: `That address points at ${blocked}, which this tool will not fetch. Use a public website.` };
  const port = url.port || (url.protocol === "https:" ? "443" : "80");
  if (port !== "443" && port !== "80") return { error: "Only the standard web ports can be checked." };
  return { url };
}

type Page = { status: number; body: string; url: string };

const readCapped = async (response: Response): Promise<string> => {
  const reader = response.body?.getReader();
  if (!reader) return (await response.text()).slice(0, MAX_BYTES);
  const decoder = new TextDecoder("utf-8", { fatal: false });
  let out = "";
  let bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value?.byteLength ?? 0;
    out += decoder.decode(value, { stream: true });
    if (bytes >= MAX_BYTES) {
      await reader.cancel().catch(() => undefined);
      break;
    }
  }
  return out + decoder.decode();
};

/** One fetch, following only redirects that pass the same guard. */
export async function fetchTarget(url: URL, fetchImpl: typeof fetch = fetch): Promise<Page | null> {
  let current = url;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const response = await fetchImpl(current, {
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; SiteBuildUpAudit/1.0; +https://sitebuildup.co.uk)",
        accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8",
      },
    });
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) return { status: response.status, body: "", url: current.toString() };
      const next = guardedUrl(new URL(location, current).toString());
      if ("error" in next) return { status: response.status, body: "", url: current.toString() };
      current = next.url;
      continue;
    }
    return { status: response.status, body: await readCapped(response), url: current.toString() };
  }
  return { status: 0, body: "", url: current.toString() };
}

/** A companion file: null when it is missing, unreadable or not worth parsing. */
const companion = async (base: URL, path: string, fetchImpl: typeof fetch): Promise<string | null> => {
  try {
    const response = await fetchImpl(new URL(path, base), {
      redirect: "follow",
      signal: AbortSignal.timeout(6_000),
      headers: { "user-agent": "Mozilla/5.0 (compatible; SiteBuildUpAudit/1.0; +https://sitebuildup.co.uk)" },
    });
    if (!response.ok) return null;
    const body = await readCapped(response);
    return body.trim() ? body : null;
  } catch {
    return null;
  }
};

async function handle(req: IncomingMessage, res: ServerResponse, fetchImpl: typeof fetch = fetch): Promise<void> {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    json(res, 405, { ok: false, error: "This endpoint is a GET: /api/audit?url=https://example.com" });
    return;
  }

  const query = new URL(req.url ?? "/", "http://localhost");
  const target = query.searchParams.get("url");
  if (!target) {
    json(res, 400, {
      ok: false,
      error: "Add ?url=https://example.com to check a page.",
      checks: "title, description, headings, canonical, structured data, robots.txt, sitemap.xml, llms.txt, citations, dates, author, AI crawler access",
    });
    return;
  }

  const guarded = guardedUrl(target);
  if ("error" in guarded) {
    json(res, 400, { ok: false, error: guarded.error });
    return;
  }

  let page: Page | null;
  try {
    page = await fetchTarget(guarded.url, fetchImpl);
  } catch (problem) {
    json(res, 502, {
      ok: false,
      error: `Could not fetch that page: ${problem instanceof Error ? problem.message : String(problem)}`,
    });
    return;
  }
  if (!page || page.status === 0) {
    json(res, 502, { ok: false, error: "That page did not answer, and too many redirects were tried." });
    return;
  }
  if (page.status !== 200) {
    json(res, 502, { ok: false, error: `That page answered ${page.status}. Only a 200 can be audited.` });
    return;
  }

  const base = new URL(page.url);
  const [robots, sitemap, llms] = await Promise.all([
    companion(base, "/robots.txt", fetchImpl),
    companion(base, "/sitemap.xml", fetchImpl),
    companion(base, "/llms.txt", fetchImpl),
  ]);

  const report = auditPage({ url: page.url, html: page.body, robots, sitemap, llms }, new Date());
  const sources = {
    robots: robots === null ? "not read" : `${robots.length} bytes`,
    sitemap: sitemap === null ? "not read" : `${sitemap.length} bytes`,
    llms: llms === null ? "not read" : `${llms.length} bytes`,
  };

  if (query.searchParams.get("format") === "text") {
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=600");
    res.end(`${reportText(report, new Date())}\n`);
    return;
  }

  json(res, 200, { ok: true, checkedAt: new Date().toISOString(), sources, audit: report });
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    await handle(req, res);
  } catch (problem) {
    if (res.headersSent) return;
    json(res, 500, { ok: false, error: `The audit failed: ${problem instanceof Error ? problem.message : String(problem)}` });
  }
}

/** Exported for the tests, which pass their own fetch rather than using the network. */
export const handleWith = handle;
