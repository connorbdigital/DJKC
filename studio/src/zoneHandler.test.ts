import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import handler from "../api/zone";

/**
 * The endpoint's whole contract, tested against a stubbed Cloudflare: it reads,
 * it dry-runs, it adds only what is missing, and it never sends anything without
 * `confirm: true`.
 */

const ZONE_ID = "zone-abc";
const ACTION_TOKEN = "test-action-token";
process.env.STUDIO_ACTION_TOKEN = ACTION_TOKEN;

function request(url: string, payload?: unknown, method = "GET") {
  const body = payload === undefined ? "" : JSON.stringify(payload);
  return {
    method,
    url,
    headers: { "x-forwarded-for": "203.0.113.9", "x-studio-action-token": ACTION_TOKEN },
    async *[Symbol.asyncIterator]() {
      yield Buffer.from(body);
    },
  } as unknown as Parameters<typeof handler>[0];
}

function response() {
  const out = { status: 0, body: "", headers: {} as Record<string, string> };
  const res = {
    set statusCode(value: number) {
      out.status = value;
    },
    get statusCode() {
      return out.status;
    },
    setHeader(name: string, value: string) {
      out.headers[name.toLowerCase()] = value;
    },
    end(text: string) {
      out.body = text;
    },
  };
  return { res: res as unknown as Parameters<typeof handler>[1], out };
}

interface Call {
  url: string;
  method: string;
  body: unknown;
}

/** A stub Cloudflare: answers by path, and records every call it was asked to make. */
function stubCloudflare(options: { tokenOk?: boolean; records?: unknown[] } = {}) {
  const calls: Call[] = [];
  const stub = vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ url, method, body });
    if (url.endsWith("/user/tokens/verify")) {
      if (options.tokenOk === false) {
        return new Response(JSON.stringify({ success: false, errors: [{ message: "Invalid API Token" }] }), { status: 403 });
      }
      return new Response(JSON.stringify({ success: true, result: { id: "tok-1", status: "active" } }), { status: 200 });
    }
    if (url.includes("/zones?name=")) {
      return new Response(JSON.stringify({ success: true, result: [{ id: ZONE_ID, name: "sitebuildup.co.uk" }] }), { status: 200 });
    }
    if (url.includes("/dns_records") && method === "GET") {
      return new Response(JSON.stringify({ success: true, result: options.records ?? [] }), { status: 200 });
    }
    if (url.includes("/dns_records") && method === "POST") {
      return new Response(JSON.stringify({ success: true, result: { id: `new-${calls.length}` } }), { status: 200 });
    }
    return new Response(JSON.stringify({ success: false, errors: [{ message: "unexpected" }] }), { status: 500 });
  });
  vi.stubGlobal("fetch", stub);
  return calls;
}

const env = process.env;

beforeEach(() => {
  process.env = { ...env, CLOUDFLARE_API_TOKEN: "test-token" };
  delete process.env.CLOUDFLARE_ZONE_ID;
  delete process.env.CLOUDFLARE_ZONE_NAME;
});

afterEach(() => {
  process.env = env;
  vi.unstubAllGlobals();
});

const MX = { host: "@", type: "MX", value: "mx.zoho.eu", priority: 10 };

describe("with no token", () => {
  it("says exactly what to add, and answers 503 rather than pretending", async () => {
    delete process.env.CLOUDFLARE_API_TOKEN;
    const calls = stubCloudflare();
    const { res, out } = response();
    await handler(request("/api/zone"), res);
    expect(out.status).toBe(503);
    const body = JSON.parse(out.body);
    expect(body.configured).toBe(false);
    expect(body.error).toContain("CLOUDFLARE_API_TOKEN");
    expect(calls).toHaveLength(0);
  });
});

describe("reading the zone", () => {
  it("returns the zone, the token status and only the mail-relevant records", async () => {
    stubCloudflare({
      records: [
        { id: "1", name: "sitebuildup.co.uk", type: "MX", content: "mx.zoho.eu", priority: 10, proxied: false },
        { id: "2", name: "sitebuildup.co.uk", type: "TXT", content: "v=spf1 include:zoho.eu ~all", proxied: false },
        { id: "3", name: "sitebuildup.co.uk", type: "A", content: "172.67.194.38", proxied: true },
        { id: "4", name: "www.sitebuildup.co.uk", type: "A", content: "76.76.21.21", proxied: false },
      ],
    });
    const { res, out } = response();
    await handler(request("/api/zone"), res);
    expect(out.status).toBe(200);
    const body = JSON.parse(out.body);
    expect(body.zone).toEqual({ id: ZONE_ID, name: "sitebuildup.co.uk" });
    expect(body.token.status).toBe("active");
    expect(body.records.map((record: { type: string }) => record.type)).toEqual(["MX", "TXT"]);
    expect(body.recordsReadable).toBe(true);
  });

  it("says the token was refused, and does not call it a missing record", async () => {
    stubCloudflare({ tokenOk: false });
    const { res, out } = response();
    await handler(request("/api/zone"), res);
    expect(out.status).toBe(401);
    expect(JSON.parse(out.body).error).toMatch(/refused the token/);
  });

  it("pins the zone id when CLOUDFLARE_ZONE_ID is set, saving a lookup", async () => {
    process.env.CLOUDFLARE_ZONE_ID = ZONE_ID;
    const calls = stubCloudflare();
    const { res } = response();
    await handler(request("/api/zone"), res);
    expect(calls.some((call) => call.url.includes("/zones?name="))).toBe(false);
  });
});

describe("the dry run", () => {
  it("sends nothing and returns the exact payload", async () => {
    const calls = stubCloudflare();
    const { res, out } = response();
    await handler(request("/api/zone", { records: [MX] }, "POST"), res);
    const body = JSON.parse(out.body);
    expect(out.status).toBe(200);
    expect(body.sent).toBe(false);
    expect(body.dryRun).toBe(true);
    expect(body.results[0].status).toBe("created");
    expect(body.results[0].detail).toBe("Would be added.");
    expect(body.results[0].payload).toEqual({
      type: "MX",
      name: "sitebuildup.co.uk",
      content: "mx.zoho.eu",
      ttl: 1,
      proxied: false,
      comment: "Added from the Studio's Webmail tab",
      priority: 10,
    });
    expect(calls.filter((call) => call.method === "POST")).toHaveLength(0);
  });

  it("calls an existing matching record 'already there' rather than sending a duplicate", async () => {
    const calls = stubCloudflare({
      records: [{ id: "1", name: "sitebuildup.co.uk", type: "MX", content: "mx.zoho.eu", priority: 10, proxied: false }],
    });
    const { out, res } = response();
    await handler(request("/api/zone", { records: [MX], confirm: true }, "POST"), res);
    const body = JSON.parse(out.body);
    expect(body.sent).toBe(false);
    expect(body.results[0].status).toBe("exists");
    expect(calls.filter((call) => call.method === "POST")).toHaveLength(0);
  });

  it("refuses to add a record beside a different one of the same name and type", async () => {
    const calls = stubCloudflare({
      records: [{ id: "1", name: "sitebuildup.co.uk", type: "MX", content: "mx.namesco.net", priority: 10, proxied: false }],
    });
    const { out, res } = response();
    await handler(request("/api/zone", { records: [MX], confirm: true }, "POST"), res);
    const body = JSON.parse(out.body);
    expect(body.sent).toBe(false);
    expect(body.results[0].detail).toMatch(/delete the old one/);
    expect(calls.filter((call) => call.method === "POST")).toHaveLength(0);
  });
});

describe("the write", () => {
  it("adds only the missing records, and reports each one", async () => {
    const calls = stubCloudflare();
    const { out, res } = response();
    await handler(
      request(
        "/api/zone",
        {
          confirm: true,
          records: [
            MX,
            { host: "@", type: "TXT", value: "v=spf1 include:zoho.eu ~all" },
            { host: "_dmarc", type: "TXT", value: "v=DMARC1; p=none; rua=mailto:dmarc@sitebuildup.co.uk" },
          ],
        },
        "POST",
      ),
      res,
    );
    const body = JSON.parse(out.body);
    expect(body.sent).toBe(true);
    const posted = calls.filter((call) => call.method === "POST");
    expect(posted).toHaveLength(3);
    expect(posted[0]!.body).toMatchObject({ type: "MX", content: "mx.zoho.eu", priority: 10, proxied: false });
    expect(body.results.every((result: { status: string }) => result.status === "created")).toBe(true);
    expect(body.note).toMatch(/Public DNS|public DNS/);
  });

  it("reports Cloudflare's refusal per record instead of claiming success", async () => {
    const stub = vi.fn(async (url: string, init?: RequestInit) => {
      if (url.endsWith("/user/tokens/verify")) return new Response(JSON.stringify({ success: true, result: { status: "active" } }), { status: 200 });
      if (url.includes("/zones?name=")) return new Response(JSON.stringify({ success: true, result: [{ id: ZONE_ID, name: "sitebuildup.co.uk" }] }), { status: 200 });
      if (url.includes("/dns_records") && init?.method === "POST") {
        return new Response(JSON.stringify({ success: false, errors: [{ message: "Record already exists." }] }), { status: 400 });
      }
      return new Response(JSON.stringify({ success: true, result: [] }), { status: 200 });
    });
    vi.stubGlobal("fetch", stub);
    const { out, res } = response();
    await handler(request("/api/zone", { records: [MX], confirm: true }, "POST"), res);
    const body = JSON.parse(out.body);
    expect(body.results[0].status).toBe("failed");
    expect(body.results[0].detail).toContain("Record already exists");
  });
});

describe("what it will not do", () => {
  it("refuses an A record by name, before any call to Cloudflare", async () => {
    const calls = stubCloudflare();
    const { out, res } = response();
    await handler(request("/api/zone", { records: [{ host: "@", type: "A", value: "203.0.113.10" }], confirm: true }, "POST"), res);
    const body = JSON.parse(out.body);
    expect(body.results[0].status).toBe("refused");
    expect(body.results[0].detail).toMatch(/mail records only/);
    expect(calls.filter((call) => call.method === "POST")).toHaveLength(0);
  });

  it("sends nothing at all when the zone's records cannot be read", async () => {
    const stub = vi.fn(async (url: string) => {
      if (url.endsWith("/user/tokens/verify")) return new Response(JSON.stringify({ success: true, result: { status: "active" } }), { status: 200 });
      if (url.includes("/zones?name=")) return new Response(JSON.stringify({ success: true, result: [{ id: ZONE_ID, name: "sitebuildup.co.uk" }] }), { status: 200 });
      return new Response(JSON.stringify({ success: false, errors: [{ message: "rate limited" }] }), { status: 429 });
    });
    vi.stubGlobal("fetch", stub);
    const { out, res } = response();
    await handler(request("/api/zone", { records: [MX], confirm: true }, "POST"), res);
    expect(JSON.parse(out.body).sent).toBe(false);
    expect(JSON.parse(out.body).error).toMatch(/could not be read, so nothing was sent/);
  });

  it("refuses more than eight records, and refuses an empty list", async () => {
    stubCloudflare();
    const many = response();
    await handler(request("/api/zone", { records: Array.from({ length: 9 }, () => MX) }, "POST"), many.res);
    expect(many.out.status).toBe(400);

    const none = response();
    await handler(request("/api/zone", { records: [] }, "POST"), none.res);
    expect(none.out.status).toBe(400);
  });

  it("refuses a method that is neither GET nor POST", async () => {
    stubCloudflare();
    const { res, out } = response();
    await handler(request("/api/zone", undefined, "DELETE"), res);
    expect(out.status).toBe(405);
  });
});
