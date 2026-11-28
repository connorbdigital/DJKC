/**
 * The live checks: what a deployment has to prove, written down as code.
 *
 * Every claim in `RUNBOOK.md` ends with "how you know it worked", and until now
 * that meant opening four URLs and reading JSON in a browser tab. This file turns
 * those readings into pass/fail, so "it is deployed" stops being an opinion. It
 * also runs against the built output with no network at all, which is how it can
 * be tested and how the static half can be checked before anything is promoted.
 *
 * The rules here are deliberate about what counts as a failure:
 *
 *  - A missing `/api/referrer` is a failure: the code is in `main`, so if the
 *    endpoint 404s the deployment is stale, and saying so plainly is the point.
 *  - `"orders":"no store"` is **not** a failure of the build. It is a true
 *    statement about the deployment, and the fix is a click, not a commit. The
 *    check says which click.
 *  - `is_eligible_checkout=false` in the OpenAI feed is correct, not a defect:
 *    there is no ACP checkout here to claim.
 */

export type CheckResult = {
  /** What was looked at, e.g. "/api/checkout". */
  name: string;
  ok: boolean;
  /** What was found, in one line. */
  detail: string;
  /** What to do about it. Empty when there is nothing to do. */
  fix?: string;
};

export type Fetch = (url: string) => Promise<{ status: number; body: string }>;

const firstLine = (text: string, max = 90): string => {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length > max ? `${line.slice(0, max - 1)}…` : line;
};

const parseJson = (body: string): Record<string, unknown> | null => {
  try {
    const value = JSON.parse(body.replace(/^\uFEFF/, ""));
    return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
};

/** Counts data rows in a CSV, ignoring a trailing newline and any quoted newlines. */
export function csvRows(csv: string): { headers: string[]; rows: number } {
  const lines = csv.replace(/\r\n/g, "\n").split("\n").filter((line) => line.trim().length > 0);
  if (!lines.length) return { headers: [], rows: 0 };
  /* A quoted description can contain a newline, so a row starts where the quote
     depth is even. Cheap, and exact for this feed. */
  let rows = 0;
  let quotes = 0;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]!;
    for (const char of line) if (char === '"') quotes += 1;
    if (quotes % 2 === 0 && index > 0) rows += 1;
  }
  return { headers: lines[0]!.split(",").map((cell) => cell.trim()), rows };
}

export const guideSlugs = [
  "storing-firewood-indoors",
  "rented-kitchen-shelves",
  "housewarming-gifts-under-50",
  "small-garden-without-a-shed",
  "keeping-a-bed-cool",
];

/** Every path a promoted deployment has to answer, in the order a shop hits them. */
export const livePaths = [
  "/",
  "/api/readiness",
  "/api/checkout",
  "/api/referrer",
  "/google-feed.csv",
  "/openai-feed.csv",
  "/.well-known/ucp",
  "/sitemap.xml",
  "/robots.txt",
  "/llms.txt",
  "/guides/keeping-a-bed-cool.html",
  "/audit.html",
  "/api/audit",
] as const;

/**
 * One path, one verdict.
 *
 * `body` is whatever the deployment returned; `status` is 0 when the request never
 * completed, which is a different problem from a 404 and says so.
 */
export function judge(pathname: string, status: number, body: string): CheckResult {
  const name = pathname;

  if (status === 0) {
    return { name, ok: false, detail: "no answer", fix: "Check the URL and the DNS before reading anything into this." };
  }
  if (status >= 500) {
    return {
      name,
      ok: false,
      detail: `HTTP ${status} — the function failed, so the code is deployed and crashing`,
      fix: "Open the function's logs in Vercel; a 500 here is a bug, not a missing setting.",
    };
  }
  /* `/api/audit` with no URL is *supposed* to answer 400 — it is asking for one. A
     400 that names what it would check is the proof that the function is deployed
     and running, so it is judged before the generic status rules. */
  if (pathname === "/api/audit") {
    const info = parseJson(body);
    if (!info) {
      if (status === 404) {
        return {
          name,
          ok: false,
          detail: "HTTP 404 — not in this deployment",
          fix: "The code is in main, so this deployment is stale: promote a new one (Deployments → newest → Redeploy → Production).",
        };
      }
      return { name, ok: false, detail: `HTTP ${status}, not JSON`, fix: "The endpoint answered with something else entirely." };
    }
    const lists = typeof info.checks === "string" && info.checks.includes("llms.txt");
    return {
      name,
      ok: status === 400 && lists,
      detail: `HTTP ${status} — ${firstLine(String(info.error ?? info.ok ?? ""))}`,
      ...(status === 400 && lists ? {} : { fix: "Redeploy: this endpoint is in main, so a 404 or an empty 400 means the deployment is stale." }),
    };
  }

  if (status === 404) {
    return {
      name,
      ok: false,
      detail: "HTTP 404 — not in this deployment",
      fix: "The code is in main, so this deployment is stale: promote a new one (Deployments → newest → Redeploy → Production).",
    };
  }
  if (status !== 200) {
    return { name, ok: false, detail: `HTTP ${status}`, fix: "Unexpected status; read the body before changing anything." };
  }

  if (pathname === "/api/readiness") {
    const report = parseJson(body);
    if (!report) return { name, ok: false, detail: "not JSON", fix: "The endpoint answered 200 with something else." };
    const flag = (key: string) => (report[key] === true ? "yes" : "no");
    const next = typeof report.next === "string" ? report.next : "";
    const ready = flag("canTakeMoney") === "yes" && flag("canRecordOrders") === "yes";
    return {
      name,
      ok: true,
      detail: `take money: ${flag("canTakeMoney")}, record orders: ${flag("canRecordOrders")}, fulfil itself: ${flag("canFulfilAutomatically")}`,
      ...(ready ? {} : { fix: next || "Read the checks array: each one names the variable and what it unlocks." }),
    };
  }

  if (pathname === "/api/checkout") {
    const info = parseJson(body);
    if (!info) return { name, ok: false, detail: "not JSON", fix: "The endpoint answered 200 with something else." };
    const key = String(info.key ?? "?");
    const webhook = String(info.webhook ?? "?");
    const orders = String(info.orders ?? "?");
    const done = key === "set" && webhook === "set" && orders === "store";
    return {
      name,
      ok: true,
      detail: `key: ${key}, webhook: ${webhook}, orders: ${orders}, catalogue: ${String(info.catalogue ?? "?")}`,
      ...(done
        ? {}
        : {
            fix:
              key !== "set"
                ? "Set STRIPE_SECRET_KEY, then redeploy."
                : webhook !== "set"
                  ? "Create the webhook at /api/stripe-webhook and set STRIPE_WEBHOOK_SECRET."
                  : "Connect the KV store to this project, then redeploy.",
          }),
    };
  }

  if (pathname === "/api/referrer") {
    const info = parseJson(body);
    if (!info) return { name, ok: false, detail: "not JSON", fix: "The endpoint answered 200 with something else." };
    const store = String(info.store ?? "?");
    const total = typeof info.total === "number" ? info.total : 0;
    return {
      name,
      ok: true,
      detail: `store: ${store}, arrivals in the last 7 days: ${total}`,
      ...(store === "kv"
        ? {}
        : { fix: "Counts reset with the function until the KV store is connected; the endpoint works, the memory does not." }),
    };
  }

  if (pathname === "/google-feed.csv" || pathname === "/openai-feed.csv") {
    const table = csvRows(body);
    const wanted = pathname === "/openai-feed.csv" ? "item_id" : "id";
    if (!table.headers.includes(wanted)) {
      return { name, ok: false, detail: `no ${wanted} column`, fix: "The file served is not the feed this build writes." };
    }
    /* `is_eligible_search` and `is_eligible_checkout` are adjacent booleans, so the
       pair is unambiguous even in a quoted field. True-true is a claim that only
       holds with an ACP integration behind it; true-false is the honest default. */
    const extra =
      pathname === "/openai-feed.csv"
        ? /,true,true,/.test(body)
          ? " (checkout claimed — only true with an ACP integration)"
          : /,true,false,/.test(body)
            ? " (checkout correctly not claimed)"
            : " (eligibility columns unreadable)"
        : "";
    return { name, ok: table.rows > 0, detail: `${table.rows} rows${extra}` };
  }

  if (pathname === "/.well-known/ucp") {
    const profile = parseJson(body);
    if (!profile) {
      return {
        name,
        ok: false,
        detail: "not JSON — the file is there but served as something else",
        fix: "The static host is not mapping this extensionless file to application/json. Serve /.well-known/ucp.json instead, which the build also writes.",
      };
    }
    const ucp = (profile.ucp ?? {}) as Record<string, unknown>;
    const statuses = (profile.status ?? {}) as Record<string, unknown>;
    return {
      name,
      ok: typeof ucp.version === "string",
      detail: `version ${String(ucp.version ?? "missing")}, cart: ${String(statuses.cart ?? "?")}`,
      ...(typeof ucp.version === "string" ? {} : { fix: "The profile is unreadable; check the build wrote it." }),
    };
  }

  if (pathname === "/audit.html") {
    const form = body.includes("data-audit-form");
    const endpoint = body.includes("api/audit");
    return {
      name,
      ok: form && endpoint,
      detail: form && endpoint ? `${body.length} bytes, the form and its endpoint are both there` : `form: ${form}, endpoint: ${endpoint}`,
      ...(form && endpoint ? {} : { fix: "The page is built from the same script as the rest; a page without the form means a stale build." }),
    };
  }

  if (pathname === "/sitemap.xml") {
    const urls = (body.match(/<loc>/g) ?? []).length;
    const dated = (body.match(/<lastmod>/g) ?? []).length;
    return {
      name,
      ok: urls > 0 && dated >= 5,
      detail: `${urls} URLs, ${dated} with a date (the guides)`,
      ...(dated >= 5 ? {} : { fix: "Only the guides claim a lastmod; none means the build predates them." }),
    };
  }

  if (pathname === "/robots.txt") {
    const agents = ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"].filter((agent) => body.includes(agent));
    return { name, ok: agents.length >= 4, detail: `welcomes ${agents.length} named AI crawlers` };
  }

  if (pathname === "/llms.txt") {
    return { name, ok: body.trim().length > 200, detail: `${body.trim().length} bytes` };
  }

  if (pathname.startsWith("/guides/")) {
    const checked = /Checked \d{1,2} [A-Z][a-z]+ \d{4}/.test(body);
    const cites = /<a href="https?:\/\/(?!ecommerce-)[^"]+" rel="noopener">/.test(body);
    return {
      name,
      ok: checked && cites,
      detail: `${checked ? "dated" : "no check date"}, ${cites ? "cites a source" : "cites nobody"}`,
      ...(checked && cites ? {} : { fix: "This is the pre-#74 build: the guides gained both in the cited-sources change." }),
    };
  }

  if (pathname === "/") {
    return { name, ok: body.includes("<h1"), detail: `${body.length} bytes of HTML` };
  }

  return { name, ok: true, detail: firstLine(body) };
}

export interface Summary {
  passed: number;
  failed: number;
  /** The single thing to do next, or empty when everything answered as it should. */
  next: string;
  /** True when the deployment is current, which is not the same as being live. */
  current: boolean;
}

export function summarise(results: CheckResult[]): Summary {
  const passed = results.filter((result) => result.ok).length;
  const failed = results.length - passed;
  const stale = results.find((result) => result.detail.includes("404"));
  const withFix = results.find((result) => !result.ok) ?? results.find((result) => result.fix);
  return {
    passed,
    failed,
    current: !stale,
    next: stale
      ? "Promote a deployment: the code is in main and this deployment does not have it."
      : withFix?.fix ?? "",
  };
}

/** Fetches every path, one at a time, and never throws. */
export async function checkSite(base: string, fetchImpl: Fetch): Promise<CheckResult[]> {
  const root = base.replace(/\/+$/, "");
  const results: CheckResult[] = [];
  for (const pathname of livePaths) {
    try {
      const { status, body } = await fetchImpl(`${root}${pathname}`);
      results.push(judge(pathname, status, body));
    } catch {
      results.push(judge(pathname, 0, ""));
    }
  }
  return results;
}
