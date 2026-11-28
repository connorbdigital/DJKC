import { afterEach, describe, expect, it, vi } from "vitest";
import handler from "../api/go.js";

/**
 * The endpoint as Vercel calls it: a URL in, headers and a status out. This is
 * where an open redirect would live if it lived anywhere, so it is tested twice:
 * once for the redirect it should send, and once for the one it must not.
 */

function request(url: string, method = "GET") {
  return { method, url, headers: { host: "shop.example" } } as unknown as Parameters<typeof handler>[0];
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
    end(chunk?: string) {
      out.body = chunk ?? "";
      res.headersSent = true;
    },
  };
  return { res: res as unknown as Parameters<typeof handler>[1], out };
}

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.AWIN_PUBLISHER_ID;
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
});

describe("GET /api/go", () => {
  it("redirects a tracked click and counts it in KV", async () => {
    process.env.AWIN_PUBLISHER_ID = "1944389";
    process.env.KV_REST_API_URL = "https://kv.example";
    process.env.KV_REST_API_TOKEN = "t";
    const commands: unknown[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init: RequestInit) => {
        commands.push(JSON.parse(String(init.body)));
        return new Response(JSON.stringify({ result: 1 }), { status: 200 });
      }),
    );

    const { res, out } = response();
    await handler(request("/api/go?r=aosom&p=HG-1001&page=shop"), res);

    expect(out.status).toBe(302);
    expect(out.headers.location).toContain("awin1.com/cread.php");
    expect(out.headers.location).toContain("clickref=shop-hg-1001");
    expect(out.headers["x-robots-tag"]).toContain("noindex");
    expect(commands[0]).toEqual(["INCR", expect.stringMatching(/^clicks:\d{4}-\d{2}:aosom:shop$/)]);
  });

  it("still redirects when there is no KV to count with", async () => {
    process.env.AWIN_PUBLISHER_ID = "1944389";
    const { res, out } = response();
    await handler(request("/api/go?r=aosom"), res);
    expect(out.status).toBe(302);
  });

  it("will not redirect to a host it was not asked about", async () => {
    process.env.AWIN_PUBLISHER_ID = "1944389";
    const { res, out } = response();
    await handler(request("/api/go?r=aosom&to=https%3A%2F%2Fevil.example%2Flogin"), res);
    expect(out.status).toBe(400);
    expect(out.headers.location).toBeUndefined();
    expect(JSON.parse(out.body).error).toMatch(/not on/);
  });

  it("says what is missing when the shop has not joined Awin yet", async () => {
    const { res, out } = response();
    await handler(request("/api/go?r=aosom"), res);
    expect(out.status).toBe(503);
    expect(JSON.parse(out.body).fix).toMatch(/AWIN_PUBLISHER_ID/);
  });
});
