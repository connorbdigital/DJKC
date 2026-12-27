import { afterAll, describe, expect, it, vi } from "vitest";
import handler from "../api/hit.js";

function request(body: string, method = "POST", userAgent = "Mozilla/5.0 (Macintosh) Safari/605.1") {
  return {
    method,
    headers: { "user-agent": userAgent },
    async *[Symbol.asyncIterator]() {
      if (body) yield Buffer.from(body);
    },
  } as unknown as Parameters<typeof handler>[0];
}

function response() {
  const out = { status: 0, body: "", headers: {} as Record<string, string> };
  const res = {
    setHeader(name: string, value: string) {
      out.headers[name.toLowerCase()] = value;
    },
    set statusCode(value: number) {
      out.status = value;
    },
    get statusCode() {
      return out.status;
    },
    end(text?: string) {
      out.body = text ?? "";
    },
  };
  return { out, res: res as unknown as Parameters<typeof handler>[1] };
}

const pressed: string[][] = [];
const realFetch = globalThis.fetch;
globalThis.fetch = vi.fn(async (_url: unknown, init?: { body?: string }) => {
  if (typeof init?.body === "string") pressed.push(JSON.parse(init.body) as string[]);
  return new Response(JSON.stringify({ result: 1 }), { status: 200 });
}) as unknown as typeof fetch;

afterAll(() => {
  globalThis.fetch = realFetch;
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
});

describe("the page counter", () => {
  it("answers 204 to a beacon, whatever the reader is doing", async () => {
    const { out, res } = response();
    await handler(request(JSON.stringify({ path: "/product/oak-shelf.html" })), res);
    expect(out.status).toBe(204);
    expect(out.headers["cache-control"]).toBe("no-store");
  });

  it("counts in KV when a store is configured, and nothing else", async () => {
    process.env.KV_REST_API_URL = "https://kv.example";
    process.env.KV_REST_API_TOKEN = "token";
    pressed.length = 0;
    const { res } = response();
    await handler(request("/shop.html"), res);
    const verbs = pressed.map((args) => args[0]);
    expect(verbs).toEqual(["INCR", "INCR", "EXPIRE", "EXPIRE"]);
    expect(pressed[0]![1]).toMatch(/^shop:visits:\d{4}-\d{2}-\d{2}:\/shop\.html$/);
    /* Nothing personal is written: no address, no agent, no identifier. */
    expect(JSON.stringify(pressed)).not.toMatch(/Mozilla|127\.0\.0\.1|token/);
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
  });

  it("counts the page, never the query, and never a crawler", async () => {
    process.env.KV_REST_API_URL = "https://kv.example";
    process.env.KV_REST_API_TOKEN = "token";
    pressed.length = 0;
    const cases: [string, string][] = [
      ['{"path":"/assets/hero.png"}', "Mozilla/5.0 (Macintosh)"],
      ['{"path":"/search.html?q=oak"}', "Mozilla/5.0 (Macintosh)"],
      ['{"path":"/shop.html"}', "GPTBot/1.0 (+https://openai.com)"],
      ["", "Mozilla/5.0 (Macintosh)"],
    ];
    for (const [body, agent] of cases) {
      const { out, res } = response();
      await handler(request(body, "POST", agent), res);
      expect(out.status).toBe(204);
    }
    const increments = pressed.filter((args) => args[0] === "INCR");
    /* One page view was counted: the search page. Its query was not. */
    expect(increments).toHaveLength(2);
    expect(increments[0]![1]).toMatch(/^shop:visits:\d{4}-\d{2}-\d{2}:\/search\.html$/);
    expect(JSON.stringify(pressed)).not.toContain("oak");
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
  });

  it("says whether it is recording, and why not", async () => {
    const { out, res } = response();
    await handler(request("", "GET"), res);
    const body = JSON.parse(out.body) as { recording: boolean; store: string; note: string; totals: { date: string; total: number }[] };
    expect(out.status).toBe(200);
    expect(body.recording).toBe(false);
    expect(body.store).toBe("memory");
    expect(body.note).toContain("KV_REST_API_URL");
    expect(body.totals).toHaveLength(7);
  });

  it("refuses a method it does not have", async () => {
    const { out, res } = response();
    await handler(request("", "DELETE"), res);
    expect(out.status).toBe(405);
  });

  it("counts a named event instead of a page view, and nothing personal with it", async () => {
    process.env.KV_REST_API_URL = "https://kv.example";
    process.env.KV_REST_API_TOKEN = "token";
    pressed.length = 0;
    const { out, res } = response();
    await handler(request(JSON.stringify({ path: "/product/oak-shelf.html", event: "add_to_basket" })), res);
    expect(out.status).toBe(204);
    expect(pressed.map((args) => args[0])).toEqual(["INCR", "EXPIRE"]);
    expect(pressed[0]![1]).toMatch(/^shop:events:\d{4}-\d{2}-\d{2}:add_to_basket$/);
    /* The page rides along for debugging only: it is not written, and neither is the reader. */
    expect(JSON.stringify(pressed)).not.toMatch(/oak-shelf|Mozilla|token/);
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
  });

  it("ignores a crawler's event, and an unknown event name counts nothing but the view", async () => {
    process.env.KV_REST_API_URL = "https://kv.example";
    process.env.KV_REST_API_TOKEN = "token";
    pressed.length = 0;
    const bot = response();
    await handler(request(JSON.stringify({ path: "/shop.html", event: "add_to_basket" }), "POST", "GPTBot/1.0 (+https://openai.com)"), bot.res);
    expect(pressed).toHaveLength(0);
    const human = response();
    await handler(request(JSON.stringify({ path: "/shop.html", event: "page_scroll" })), human.res);
    const increments = pressed.filter((args) => args[0] === "INCR");
    /* A page view is two integers (page, day); the unknown event added none. */
    expect(increments).toHaveLength(2);
    expect(increments[0]![1]).toMatch(/^shop:visits:\d{4}-\d{2}-\d{2}:\/shop\.html$/);
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
  });

  it("reports the named events beside the totals", async () => {
    const { out, res } = response();
    await handler(request("", "GET"), res);
    const body = JSON.parse(out.body) as { events: { event: string; total: number }[] };
    expect(body.events.map((entry) => entry.event)).toContain("add_to_basket");
    expect(body.events.map((entry) => entry.event)).toContain("search_no_results");
    /* The in-memory store starts empty, so every named event reads zero. */
    expect(body.events.every((entry) => entry.total === 0)).toBe(true);
  });
});
