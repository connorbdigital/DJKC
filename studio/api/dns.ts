/**
 * Four DNS answers, from one fixed resolver, for the Webmail tab.
 *
 * Why this exists rather than reusing `/api/site?raw=`: that endpoint is a proxy
 * for a URL the user typed, and it only serves text it can read (`text/*`, HTML,
 * XML). A DNS-over-HTTPS response arrives as `application/dns-json`, so the guard
 * would refuse it — and relaxing the guard on an endpoint that fetches arbitrary
 * addresses in order to read mail records is the wrong trade.
 *
 * This endpoint takes no URL at all. The upstream is fixed, the query name is
 * checked against a domain-name grammar before it is sent, and the only thing
 * returned is what the resolver said. There is nothing here to point somewhere
 * else, so there is no SSRF surface to guard.
 *
 * What it proves: which records a public resolver will hand out for a name.
 * What it cannot prove: that a mailbox exists, or that mail is accepted. Those
 * need a message sent and received, which the tab tells the reader to do.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import { clientKey, createLimiter, retryAfterSeconds } from "../src/rateLimit.js";

const TIMEOUT_MS = 5_000;
const lookupsPerVisitor = createLimiter({ limit: 120, windowMs: 60_000 });

/** Two resolvers, tried in turn: Google's JSON API, then Cloudflare's. */
const UPSTREAMS = [
  (name: string, type: string) => `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`,
  (name: string, type: string) => `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,
];

const TYPES = new Set(["MX", "TXT", "CNAME", "A"]);

const json = (res: ServerResponse, status: number, body: unknown) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
};

/**
 * A name a resolver should be asked about: dot-separated labels, letters, digits
 * and hyphens, no leading or trailing hyphen, total length under the DNS limit.
 * Underscores are allowed because `_dmarc` and `zmail._domainkey` need them.
 */
export function checkName(raw: string): { ok: true; name: string } | { ok: false; reason: string } {
  const name = raw.trim().toLowerCase().replace(/\.$/, "");
  if (!name) return { ok: false, reason: "Send a name, e.g. ?name=sitebuildup.co.uk&type=MX" };
  if (name.length > 253) return { ok: false, reason: "That name is longer than a domain name can be." };
  const labels = name.split(".");
  if (labels.length < 2) return { ok: false, reason: "That is not a domain name." };
  for (const label of labels) {
    if (label.length === 0 || label.length > 63) return { ok: false, reason: "That is not a domain name." };
    if (!/^[a-z0-9_]([a-z0-9_-]*[a-z0-9_])?$/.test(label)) {
      return { ok: false, reason: "A domain name can only contain letters, digits, hyphens and underscores." };
    }
  }
  return { ok: true, name };
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== "GET") {
    json(res, 405, { ok: false, error: "Only GET is allowed." });
    return;
  }

  const allowed = lookupsPerVisitor.check(clientKey(req.headers));
  if (!allowed.allowed) {
    res.setHeader("Retry-After", retryAfterSeconds(allowed));
    json(res, 429, { ok: false, error: "Too many lookups. Wait a minute." });
    return;
  }

  const params = new URL(req.url ?? "/", "https://studio.invalid").searchParams;
  const nameResult = checkName(params.get("name") ?? "");
  if (!nameResult.ok) {
    json(res, 400, { ok: false, error: nameResult.reason });
    return;
  }
  const type = (params.get("type") ?? "MX").toUpperCase();
  if (!TYPES.has(type)) {
    json(res, 400, { ok: false, error: `Type must be one of ${[...TYPES].join(", ")}.` });
    return;
  }

  let lastProblem = "No resolver answered.";
  for (const upstream of UPSTREAMS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(upstream(nameResult.name, type), {
        signal: controller.signal,
        headers: { Accept: "application/dns-json", "User-Agent": "KC-Studio webmail (+https://github.com/connorbdigital/DJKC)" },
      });
      if (!response.ok) {
        lastProblem = `The resolver answered ${response.status}.`;
        continue;
      }
      const text = await response.text();
      /* Passed through as the resolver wrote it: the client unwraps the quoting,
         and a shape this endpoint invented would be a second thing to trust. */
      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=30");
      res.end(text);
      return;
    } catch (problem) {
      const aborted = problem instanceof Error && problem.name === "AbortError";
      lastProblem = aborted ? "The resolver took too long." : "The resolver could not be reached.";
    } finally {
      clearTimeout(timer);
    }
  }

  /* Named as a lookup failure, not as a missing record: the two mean different
     things and the tab prints them differently. */
  json(res, 502, { ok: false, error: lastProblem });
}
