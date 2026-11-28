/**
 * Which assistant sent them, counted on the server, without a cookie.
 *
 * The reason this exists rather than "add GA4 and look at the AI channel": the
 * numbers that matter for an answer engine are (a) how many sessions it sends and
 * (b) how many of those turn into orders, and a tag manager answers neither
 * without a consent banner and a third party. Here the browser says two things —
 * the page it is on and the referrer the browser already sent anyway — and the
 * server keeps a count. Nothing else is stored: no ids, no addresses, no paths a
 * person typed, no cookie, so there is nothing to consent to.
 *
 * Two facts worth knowing about this traffic:
 *
 *  - It is small. Across the industry AI referrals are around 1% of sessions,
 *    which is why the counter counts by source rather than by session.
 *  - It converts better than it looks. The same measurement work puts AI-referred
 *    sessions at roughly 40% better conversion than organic, so a source with
 *    thirty sessions and one order is not noise.
 *
 * Referrers do not arrive in one shape. ChatGPT has used `chat.openai.com` and
 * `chatgpt.com`; Gemini has been `gemini.google.com` and `bard.google.com`; a
 * Copilot click can come out of `copilot.microsoft.com` or a Bing redirect. The
 * table below is hostnames, matched on the host only, so a query string full of
 * the visitor's conversations is never read, let alone stored.
 */

export const AI_SOURCES = ["chatgpt", "perplexity", "gemini", "copilot", "claude", "other-ai"] as const;

export type AiSource = (typeof AI_SOURCES)[number];

/**
 * Hostname suffix → source. Suffix, so `www.` and country subdomains both match.
 * Exported because the page ships the same table to the browser: the beacon is
 * only sent when the browser has already decided the referrer is an assistant, so
 * a normal visit makes no request at all.
 */
export const AI_REFERRER_HOSTS: { suffix: string; source: AiSource }[] = [
  { suffix: "chatgpt.com", source: "chatgpt" },
  { suffix: "chat.openai.com", source: "chatgpt" },
  { suffix: "openai.com", source: "chatgpt" },
  { suffix: "perplexity.ai", source: "perplexity" },
  { suffix: "gemini.google.com", source: "gemini" },
  { suffix: "bard.google.com", source: "gemini" },
  { suffix: "copilot.microsoft.com", source: "copilot" },
  { suffix: "claude.ai", source: "claude" },
  { suffix: "you.com", source: "other-ai" },
  { suffix: "poe.com", source: "other-ai" },
  { suffix: "mistral.ai", source: "other-ai" },
  { suffix: "deepseek.com", source: "other-ai" },
  { suffix: "grok.com", source: "other-ai" },
];

/**
 * The hostname of a referrer, lowercased, or "" if it is not one.
 *
 * Deliberately returns the host and nothing else: everything after the first
 * slash is somebody's private conversation, and the path of the referring page is
 * not needed to know which assistant it was.
 */
export function referrerHost(referrer: unknown): string {
  if (typeof referrer !== "string" || !referrer.trim()) return "";
  let value = referrer.trim().toLowerCase();
  /* `document.referrer` is a URL, but a hand-rolled beacon or a proxy may send a
     bare host, and Android app webviews have sent `android-app://…`. Both are
     handled by taking what is between the scheme and the first slash. */
  value = value.replace(/^[a-z0-9+.-]+:\/\//, "");
  const host = value.split(/[/?#]/)[0] ?? "";
  const bare = host.replace(/^[^@]*@/, "").replace(/:\d+$/, "");
  return /^[a-z0-9.-]+$/.test(bare) ? bare : "";
}

/** Which assistant a browser referrer came from, or null for everything else. */
export function aiSourceFrom(referrer: unknown): AiSource | null {
  const host = referrerHost(referrer);
  if (!host) return null;
  for (const entry of AI_REFERRER_HOSTS) {
    if (host === entry.suffix || host.endsWith(`.${entry.suffix}`)) return entry.source;
  }
  return null;
}

/** A query-string hint, for the cases where the referrer is stripped entirely. */
export function aiSourceFromHint(value: unknown): AiSource | null {
  if (typeof value !== "string") return null;
  const wanted = value.trim().toLowerCase();
  return (AI_SOURCES as readonly string[]).includes(wanted) ? (wanted as AiSource) : null;
}

export const isoDay = (at: number): string => new Date(at).toISOString().slice(0, 10);

/**
 * `ref:2026-11-20:chatgpt` — one counter per source per day, plus a running total.
 * Small keys, no expiry: a year of daily counters is a few kilobytes, and a total
 * that disappears after 30 days is not a total.
 */
export const dayKey = (source: AiSource, at: number): string => `ref:${isoDay(at)}:${source}`;
export const totalKey = (source: AiSource): string => `ref:total:${source}`;

export interface ReferrerCounts {
  source: AiSource;
  /** Sessions that arrived from this assistant in the window. */
  count: number;
}

export interface ReferrerCounter {
  /** Records one arrival. Never throws: a counter that breaks a page is worse than none. */
  hit(source: AiSource, at: number): Promise<void>;
  /** The last `days` days, including today, newest window. Missing sources read 0. */
  read(at: number, days?: number): Promise<ReferrerCounts[]>;
}

export function memoryCounter(seed: { source: AiSource; at: number; n?: number }[] = []): ReferrerCounter {
  const counts = new Map<string, number>();
  for (const entry of seed) {
    const key = dayKey(entry.source, entry.at);
    counts.set(key, (counts.get(key) ?? 0) + (entry.n ?? 1));
  }
  return {
    async hit(source, at) {
      const key = dayKey(source, at);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    },
    async read(at, days = 7) {
      return AI_SOURCES.map((source) => {
        let total = 0;
        for (let back = 0; back < days; back += 1) {
          total += counts.get(dayKey(source, at - back * 86_400_000)) ?? 0;
        }
        return { source, count: total };
      });
    },
  };
}

/**
 * The KV version. `call` is Upstash's REST command function, injected so this file
 * never needs to know which store it is talking to (and so the tests do not need
 * a network).
 */
export function kvCounter(call: (args: (string | number)[]) => Promise<unknown>): ReferrerCounter {
  return {
    async hit(source, at) {
      await call(["INCR", dayKey(source, at)]);
      await call(["INCR", totalKey(source)]);
    },
    async read(at, days = 7) {
      const keys: string[] = [];
      const wanted: { source: AiSource; keys: string[] }[] = [];
      for (const source of AI_SOURCES) {
        const sourceKeys: string[] = [];
        for (let back = 0; back < days; back += 1) sourceKeys.push(dayKey(source, at - back * 86_400_000));
        wanted.push({ source, keys: sourceKeys });
        keys.push(...sourceKeys);
      }
      /* One MGET rather than 6 × 7 GETs: the whole report is one round trip. */
      const raw = await call(["MGET", ...keys]);
      const values = Array.isArray(raw) ? raw : [];
      let cursor = 0;
      return wanted.map(({ source, keys: sourceKeys }) => {
        const slice = values.slice(cursor, cursor + sourceKeys.length);
        cursor += sourceKeys.length;
        const count = slice.reduce<number>((total, value) => total + (Number(value) || 0), 0);
        return { source, count };
      });
    },
  };
}
