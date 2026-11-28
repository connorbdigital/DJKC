import { describe, expect, it } from "vitest";
import { checkSite, csvRows, judge, livePaths, summarise, type CheckResult } from "./liveCheck";

/**
 * The checks a deployment has to pass, tested against the readings they will meet.
 *
 * The distinction this file protects: a 404 means the deployment is stale (a
 * promotion), while `"orders":"no store"` means the deployment is current and a
 * setting is missing (a click). Both are failures of "can I take money", and they
 * have nothing in common beyond that.
 */
describe("one path, one verdict", () => {
  const readiness = (over: Record<string, unknown> = {}) =>
    JSON.stringify({
      canTakeMoney: true,
      canRecordOrders: true,
      canFulfilAutomatically: false,
      next: "Set SUPPLIER_NAME once there is an account.",
      checks: [],
      ...over,
    });

  it("treats a 404 as a stale deployment, not a bug", () => {
    const result = judge("/api/referrer", 404, "");
    expect(result.ok).toBe(false);
    expect(result.detail).toContain("not in this deployment");
    expect(result.fix).toContain("promote a new one");
  });

  it("treats a 500 as the code being deployed and breaking", () => {
    const result = judge("/api/checkout", 500, "boom");
    expect(result.detail).toContain("crashing");
    expect(result.fix).toContain("logs");
  });

  it("separates 'no answer' from 'not found'", () => {
    expect(judge("/", 0, "").detail).toBe("no answer");
  });

  it("reads readiness without inventing a pass", () => {
    const ready = judge("/api/readiness", 200, readiness());
    expect(ready.ok).toBe(true);
    expect(ready.detail).toContain("take money: yes");
    /* False is an answer, not a failure: fulfilling by hand is legitimate. */
    expect(ready.fix).toBeUndefined();

    const notReady = judge("/api/readiness", 200, readiness({ canTakeMoney: false }));
    expect(notReady.ok).toBe(true);
    expect(notReady.fix).toContain("SUPPLIER_NAME");
  });

  it("names the missing setting on checkout, in the order they have to be done", () => {
    const none = judge("/api/checkout", 200, JSON.stringify({ key: "missing", webhook: "missing", orders: "no store" }));
    expect(none.detail).toContain("key: missing");
    expect(none.fix).toContain("STRIPE_SECRET_KEY");

    const keyOnly = judge("/api/checkout", 200, JSON.stringify({ key: "set", webhook: "missing", orders: "no store" }));
    expect(keyOnly.fix).toContain("STRIPE_WEBHOOK_SECRET");

    const almost = judge("/api/checkout", 200, JSON.stringify({ key: "set", webhook: "set", orders: "no store" }));
    expect(almost.fix).toContain("KV store");

    const done = judge("/api/checkout", 200, JSON.stringify({ key: "set", webhook: "set", orders: "store", catalogue: 32 }));
    expect(done.ok).toBe(true);
    expect(done.detail).toBe("key: set, webhook: set, orders: store, catalogue: 32");
  });

  it("accepts a working counter that is only remembering, and says so", () => {
    const memory = judge("/api/referrer", 200, JSON.stringify({ ok: true, store: "memory", total: 3 }));
    expect(memory.ok).toBe(true);
    expect(memory.fix).toContain("reset with the function");

    expect(judge("/api/referrer", 200, JSON.stringify({ ok: true, store: "kv", total: 3 })).fix).toBeUndefined();
  });

  it("counts the OpenAI feed and does not call its honest default a defect", () => {
    const csv = [
      "item_id,title,is_eligible_search,is_eligible_checkout,seller_tos",
      'HG-1,"A shelf, with a comma in the title",true,false,https://shop.example/terms',
      "HG-2,A mug,true,false,https://shop.example/terms",
    ].join("\n");
    const result = judge("/openai-feed.csv", 200, csv);
    expect(result.ok).toBe(true);
    expect(result.detail).toContain("2 rows");
    expect(result.detail).toContain("correctly not claimed");

    const wrongFile = judge("/openai-feed.csv", 200, "id,title\n1,x");
    expect(wrongFile.ok).toBe(false);
    expect(wrongFile.detail).toContain("no item_id column");
  });

  it("fails the UCP profile when it is served as something other than JSON", () => {
    const asHtml = judge("/.well-known/ucp", 200, "<!doctype html><p>Not found</p>");
    expect(asHtml.ok).toBe(false);
    expect(asHtml.fix).toContain("ucp.json");

    const real = judge("/.well-known/ucp", 200, JSON.stringify({ ucp: { version: "2026-04-08" }, status: { cart: "awaiting payment provider" } }));
    expect(real.ok).toBe(true);
    expect(real.detail).toContain("2026-04-08");
  });

  it("expects the sitemap to date the guides", () => {
    const dated = judge("/sitemap.xml", 200, "<loc>a</loc><lastmod>2026-11-20</lastmod><loc>b</loc><lastmod>2026-11-20</lastmod>");
    expect(dated.ok).toBe(false);
    expect(dated.detail).toContain("2 with a date");
    expect(dated.fix).toContain("guides");
  });

  it("checks a guide for the two things it gained, not for length", () => {
    const good = judge(
      "/guides/keeping-a-bed-cool.html",
      200,
      '<p>Checked 20 November 2026</p><a href="https://thesleepcharity.org.uk/" rel="noopener">The Sleep Charity</a>'
    );
    expect(good.ok).toBe(true);
    expect(good.detail).toBe("dated, cites a source");

    const old = judge("/guides/keeping-a-bed-cool.html", 200, "<p>Change what touches you.</p>");
    expect(old.ok).toBe(false);
    expect(old.fix).toContain("pre-#74");
  });
});

describe("counting a feed", () => {
  it("counts rows, not newlines inside a quoted description", () => {
    const csv = 'item_id,description\nHG-1,"two\nlines"\nHG-2,"one line"\n';
    expect(csvRows(csv)).toEqual({ headers: ["item_id", "description"], rows: 2 });
  });

  it("survives an empty file and CRLF", () => {
    expect(csvRows("")).toEqual({ headers: [], rows: 0 });
    expect(csvRows("a,b\r\n1,2\r\n3,4\r\n").rows).toBe(2);
  });
});

describe("the checker page and its endpoint", () => {
  it("wants the form and the endpoint on the page", () => {
    const page = '<form data-audit-form><input name="url"></form><script>fetch("api/audit?url=" + x)</script>';
    expect(judge("/audit.html", 200, page).ok).toBe(true);
    expect(judge("/audit.html", 200, "<p>nothing here</p>").ok).toBe(false);
  });

  it("treats the endpoint's 400 as the proof it is deployed", () => {
    const body = JSON.stringify({ ok: false, error: "Add ?url=https://example.com", checks: "title, robots.txt, llms.txt" });
    const result = judge("/api/audit", 400, body);
    expect(result.ok).toBe(true);
    expect(result.detail).toContain("HTTP 400");
  });

  it("still calls a 404 on that endpoint a stale deployment", () => {
    const result = judge("/api/audit", 404, "not found");
    expect(result.ok).toBe(false);
    expect(result.fix).toContain("stale");
  });
});

describe("the summary", () => {
  const result = (name: string, ok: boolean, detail = "fine", fix?: string): CheckResult => ({ name, ok, detail, fix });

  it("counts what answered and what did not", () => {
    const summary = summarise([result("/", true), result("/api/checkout", false, "key: missing")]);
    expect(summary).toMatchObject({ passed: 1, failed: 1, current: true });
  });

  it("puts a stale deployment ahead of every setting", () => {
    const summary = summarise([
      result("/", true),
      result("/api/referrer", false, "HTTP 404 — not in this deployment", "promote"),
      result("/api/checkout", false, "key: missing", "Set STRIPE_SECRET_KEY, then redeploy."),
    ]);
    expect(summary.current).toBe(false);
    expect(summary.next).toContain("Promote a deployment");
  });

  it("is quiet when everything is as it should be", () => {
    expect(summarise([result("/", true)]).next).toBe("");
  });
});

describe("checking a whole site", () => {
  it("asks for every path, in order, and never throws", async () => {
    const asked: string[] = [];
    const results = await checkSite("https://shop.example/", async (url) => {
      asked.push(url);
      if (url.endsWith("/api/referrer")) throw new Error("offline");
      return { status: 200, body: url.endsWith("/robots.txt") ? "User-agent: GPTBot\nAllow: /" : "ok" };
    });

    expect(asked).toHaveLength(livePaths.length);
    expect(asked[0]).toBe("https://shop.example/");
    const referrer = results.find((entry) => entry.name === "/api/referrer");
    expect(referrer?.detail).toBe("no answer");
    /* Both robots and '/api/readiness' are judged, so an offline fetch does not stop the run. */
    expect(results).toHaveLength(livePaths.length);
  });

  it("does not care whether the base URL has a trailing slash", async () => {
    const asked: string[] = [];
    await checkSite("https://shop.example", async (url) => {
      asked.push(url);
      return { status: 200, body: "<h1>x</h1>" };
    });
    expect(asked[0]).toBe("https://shop.example/");
  });
});
