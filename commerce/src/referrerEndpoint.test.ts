import { afterEach, describe, expect, it, vi } from "vitest";
import handler from "../api/referrer.js";

/**
 * `/api/referrer` as Vercel runs it: bytes in, JSON out, KV over fetch.
 *
 * Two behaviours are worth a test rather than a comment. A visit from anywhere
 * that is not an assistant must answer 204 and write nothing — a counter that
 * logs every visitor is a privacy problem with a chart on top. And the counter
 * must survive an unreachable store without breaking the page it is on.
 */

function request(body: unknown, method = "POST", url = "/api/referrer") {
  const text = body === undefined ? "" : typeof body === "string" ? body : JSON.stringify(body);
  return {
    method,
    url,
    headers: { host: "shop.example", "x-forwarded-proto": "https" },
    async *[Symbol.asyncIterator]() {
      if (text) yield Buffer.from(text);
    },
  } as unknown as Parameters<typeof handler>[0];
}

function response() {
  const out = { status: 0, body: "", headers: {} as Record<string, string> };
  const res = {
    headersSent: false,
    set statusCode(value: number) {
      out.status = value;
    },
    get statusCode() {
      return out.status;
    },
    setHeader(name: string, value: string) {
      out.headers[name.toLowerCase()] = value;
    },
    end(chunk = "") {
      out.body = chunk;
      res.headersSent = true;
    },
  };
  return { res: res as unknown as Parameters<typeof handler>[1], out };
}

afterEach(() => {
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
  vi.unstubAllGlobals();
});

describe("POST /api/referrer", () => {
  it("counts an arrival from an assistant", async () => {
    const { res, out } = response();
    await handler(request({ referrer: "https://chatgpt.com/c/abc", page: "/guides/keeping-a-bed-cool.html" }), res);
    expect(out.status).toBe(200);
    const body = JSON.parse(out.body) as { ok: boolean; counted: string; store: string };
    expect(body).toMatchObject({ ok: true, counted: "chatgpt" });
    /* No store configured in the test: the fallback says so rather than pretending. */
    expect(body.store).toBe("memory");
  });

  it("accepts a bare hint when the referrer has been stripped", async () => {
    const { res, out } = response();
    await handler(request({ src: "perplexity" }), res);
    expect(JSON.parse(out.body).counted).toBe("perplexity");
  });

  it("answers 204 and records nothing for a normal visitor", async () => {
    const { res, out } = response();
    await handler(request({ referrer: "https://www.google.com/search?q=oak+shelves" }), res);
    expect(out.status).toBe(204);
    expect(out.body).toBe("");
  });

  it("ignores a source it does not know, however it is spelled", async () => {
    const { res, out } = response();
    await handler(request({ src: "chatgpt.com; DROP TABLE" }), res);
    expect(out.status).toBe(204);
  });

  it("rejects a body that is not a referrer", async () => {
    const tooBig = response();
    await handler(request({ referrer: `https://chatgpt.com/${"x".repeat(3000)}` }), tooBig.res);
    expect(tooBig.out.status).toBe(413);

    const notJson = response();
    await handler(request("<xml/>"), notJson.res);
    expect(notJson.out.status).toBe(400);
  });

  it("writes both counters to KV when a store is configured", async () => {
    process.env.KV_REST_API_URL = "https://kv.example";
    process.env.KV_REST_API_TOKEN = "token";
    const sent: { args: unknown; auth: unknown }[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init: RequestInit) => {
        sent.push({ args: JSON.parse(String(init.body)), auth: (init.headers as Record<string, string>).Authorization });
        return { ok: true, json: async () => ({ result: 1 }) } as unknown as Response;
      })
    );

    const { res, out } = response();
    await handler(request({ referrer: "https://gemini.google.com/app" }), res);
    expect(out.status).toBe(200);
    expect(JSON.parse(out.body).store).toBe("kv");
    const keys = sent.map((entry) => (entry.args as string[])[1]);
    expect(keys.some((key) => String(key).startsWith("ref:"))).toBe(true);
    expect(keys).toContain("ref:total:gemini");
    expect(sent.every((entry) => entry.auth === "Bearer token")).toBe(true);
  });

  it("counts the source and not the visitor: no cookie, no path, no address", async () => {
    const { res, out } = response();
    await handler(request({ referrer: "https://claude.ai/chat/very-private-conversation", page: "/guides/keeping-a-bed-cool.html" }), res);
    /* Nothing is set on the client, and the answer carries the source alone. A
       recurring visitor cannot be told from a new one, which is the point. */
    expect(Object.keys(out.headers)).not.toContain("set-cookie");
    expect(JSON.parse(out.body)).toEqual({ ok: true, counted: "claude", store: "memory" });
  });
});

describe("GET /api/referrer", () => {
  it("reports seven days by source, and says when the counts are only in memory", async () => {
    const { res, out } = response();
    await handler(request(undefined, "GET"), res);
    expect(out.status).toBe(200);
    const body = JSON.parse(out.body) as { days: number; bySource: { source: string; count: number }[]; note?: string };
    expect(body.days).toBe(7);
    expect(body.bySource.map((entry) => entry.source)).toContain("chatgpt");
    expect(body.note).toMatch(/no kv store/i);
  });

  it("refuses anything that is not a read or an arrival", async () => {
    const { res, out } = response();
    await handler(request(undefined, "DELETE"), res);
    expect(out.status).toBe(405);
  });
});
