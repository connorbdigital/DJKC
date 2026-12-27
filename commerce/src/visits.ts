/**
 * How many people read a page, with nothing that identifies one of them.
 *
 * No cookie, no localStorage, no fingerprint, no IP and no user agent is kept. A
 * visit is one increment on one key: `shop:visits:<day>:<path>`. That is enough
 * to answer the only questions a shop this size asks — which pages are read, how
 * many people came, and whether yesterday was better than last week — and it is
 * not personal data, so there is nothing to consent to and nothing to leak.
 *
 * It is also approximate and says so: a bot that lies about its user agent is
 * counted, a person behind a shared address is not distinguished, and a page
 * view is not a visitor. A number that admits what it is beats an exact-looking
 * one that quietly means something else.
 */
export const VISITS = "shop:visits";

/** Day boundaries in UTC, because a counter does not get to pick a timezone. */
export function dayOf(at: number): string {
  return new Date(at).toISOString().slice(0, 10);
}

/**
 * The path worth counting, or null.
 *
 * Query strings are dropped rather than stored: on this shop a query is a search
 * term, and a log of what people typed into a search box is a log of what they
 * were looking for — which is exactly the thing not to keep.
 */
export function countablePath(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  let path = raw.trim().slice(0, 200);
  if (!path) return null;
  path = path.split("#")[0]!.split("?")[0]!;
  if (!path.startsWith("/")) return null;
  if (path !== "/" && !/\.html?$/i.test(path)) return null;
  if (/\.(png|jpe?g|svg|webp|avif|css|js|json|xml|txt|csv|ico|woff2?)$/i.test(path)) return null;
  path = path.replace(/\/index\.html?$/i, "/").replace(/\/{2,}/g, "/");
  return path;
}

/** Best effort, and named as such: a bot that says it is a browser is counted. */
export function looksAutomated(userAgent: string | undefined | null): boolean {
  const agent = (userAgent ?? "").trim();
  if (!agent) return true;
  return /bot|crawl|spider|slurp|headless|phantom|puppeteer|playwright|lighthouse|preview|curl|wget|python-requests|axios|monitor|uptime/i.test(
    agent
  );
}

export const pageKey = (path: string, at: number): string => `${VISITS}:${dayOf(at)}:${path}`;
export const totalKey = (at: number): string => `${VISITS}:${dayOf(at)}`;

/**
 * The funnel events worth naming, and the whole list there is. A beacon may
 * carry one of these names instead of a page view; the server counts the name
 * and nothing else — no query, no basket contents, no reader. An event that is
 * not on this list is not counted, so the list cannot quietly become a log.
 */
export const NAMED_EVENTS = [
  "add_to_basket",
  "remove_from_basket",
  "view_basket",
  "begin_checkout",
  "search_no_results",
] as const;
export type NamedEvent = (typeof NAMED_EVENTS)[number];

export function countableEvent(raw: unknown): NamedEvent | null {
  return typeof raw === "string" && (NAMED_EVENTS as readonly string[]).includes(raw)
    ? (raw as NamedEvent)
    : null;
}

export const EVENTS = "shop:events";
export const eventKey = (name: NamedEvent, at: number): string => `${EVENTS}:${dayOf(at)}:${name}`;

export interface EventTotals {
  event: NamedEvent;
  total: number;
}

export interface DayVisits {
  date: string;
  total: number;
}

export interface VisitCounter {
  /** Records one page view. Never throws: a counter that breaks a page is worse than none. */
  record(path: string, at: number): Promise<void>;
  /** Totals for the last `days` days, oldest first. Missing days read 0. */
  totals(at: number, days?: number): Promise<DayVisits[]>;
  /** Records one named funnel event. Same rule as a page view: never throws. */
  recordEvent(name: NamedEvent, at: number): Promise<void>;
  /** Named-event totals over the last `days` days, every event named, zeros included. */
  eventTotals(at: number, days?: number): Promise<EventTotals[]>;
}

const DAY_MS = 86_400_000;
const KEEP_SECONDS = 120 * 86_400;

export function memoryVisits(seed: { path: string; at: number; n?: number }[] = []): VisitCounter {
  const counts = new Map<string, number>();
  for (const entry of seed) {
    const key = pageKey(entry.path, entry.at);
    counts.set(key, (counts.get(key) ?? 0) + (entry.n ?? 1));
  }
  return {
    async record(path, at) {
      const key = pageKey(path, at);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    },
    async recordEvent(name, at) {
      const key = eventKey(name, at);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    },
    async totals(at, days = 7) {
      const out: DayVisits[] = [];
      for (let back = days - 1; back >= 0; back -= 1) {
        const when = at - back * DAY_MS;
        const date = dayOf(when);
        let total = 0;
        for (const [key, count] of counts) if (key.startsWith(`${VISITS}:${date}:`)) total += count;
        out.push({ date, total });
      }
      return out;
    },
    async eventTotals(at, days = 7) {
      const totals = new Map<NamedEvent, number>(NAMED_EVENTS.map((name) => [name, 0]));
      for (let back = days - 1; back >= 0; back -= 1) {
        const when = at - back * DAY_MS;
        for (const name of NAMED_EVENTS) {
          totals.set(name, (totals.get(name) ?? 0) + (counts.get(eventKey(name, when)) ?? 0));
        }
      }
      return NAMED_EVENTS.map((event) => ({ event, total: totals.get(event) ?? 0 }));
    },
  };
}

/**
 * The KV version. `call` is Upstash's REST command function, injected so this
 * file never needs to know which store it is talking to — the same shape as the
 * referrer counter, because two counters should not be two patterns.
 */
export function kvVisits(call: (args: (string | number)[]) => Promise<unknown>): VisitCounter {
  return {
    async record(path, at) {
      try {
        await call(["INCR", pageKey(path, at)]);
        await call(["INCR", totalKey(at)]);
        await call(["EXPIRE", pageKey(path, at), KEEP_SECONDS]);
        await call(["EXPIRE", totalKey(at), KEEP_SECONDS]);
      } catch {
        /* A page view that cannot be counted is not an error the reader caused. */
      }
    },
    async totals(at, days = 7) {
      const keys: string[] = [];
      const dates: string[] = [];
      for (let back = days - 1; back >= 0; back -= 1) {
        const when = at - back * DAY_MS;
        dates.push(dayOf(when));
        keys.push(totalKey(when));
      }
      try {
        const raw = await call(["MGET", ...keys]);
        const values = Array.isArray(raw) ? raw : [];
        return dates.map((date, index) => ({ date, total: Number(values[index]) || 0 }));
      } catch {
        return dates.map((date) => ({ date, total: 0 }));
      }
    },
    async recordEvent(name, at) {
      try {
        await call(["INCR", eventKey(name, at)]);
        await call(["EXPIRE", eventKey(name, at), KEEP_SECONDS]);
      } catch {
        /* An event that cannot be counted is not an error the reader caused. */
      }
    },
    async eventTotals(at, days = 7) {
      const dates: string[] = [];
      for (let back = days - 1; back >= 0; back -= 1) dates.push(dayOf(at - back * DAY_MS));
      const keys = NAMED_EVENTS.flatMap((name) => dates.map((date) => `${EVENTS}:${date}:${name}`));
      try {
        const raw = await call(["MGET", ...keys]);
        const values = Array.isArray(raw) ? raw : [];
        return NAMED_EVENTS.map((event, i) => ({
          event,
          total: dates.reduce((sum, _date, j) => sum + (Number(values[i * dates.length + j]) || 0), 0),
        }));
      } catch {
        return NAMED_EVENTS.map((event) => ({ event, total: 0 }));
      }
    },
  };
}

/**
 * The beacon, as a string, so it can be asserted on rather than assumed.
 *
 * Three things it refuses to do: set anything on the device, count a page that is
 * not a page, and ignore a reader who has asked not to be counted. `sendBeacon`
 * is used where it exists because it survives the page being closed mid-request.
 */
export const COUNT_JS = `(function () {
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true) return;
  var path = location.pathname;
  if (path !== "/" && !/\\.html?$/i.test(path)) return;
  var send = function () {
    var body = JSON.stringify({ path: path });
    if (navigator.sendBeacon) { navigator.sendBeacon("/api/hit", body); return; }
    if (!window.fetch) return;
    fetch("/api/hit", { method: "POST", body: body, keepalive: true, headers: { "content-type": "text/plain" } }).catch(function () {});
  };
  if (document.readyState === "complete") { send(); } else { addEventListener("load", send, { once: true }); }
})();`;
