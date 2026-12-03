import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import handler from "../api/atlas-projects";

/**
 * The Atlas store's contract, against a stubbed KV.
 *
 * The point of this file is the three refusals: no token means the cloud copy is
 * off (and says so), a wrong token means nothing is read or written, and a KV
 * that is down means the answer is "not stored" rather than an empty list that
 * would look like "you have no projects".
 */

function request(body: string | undefined, method = "GET", token?: string) {
  return {
    method,
    headers: token === undefined ? {} : { "x-atlas-token": token },
    async *[Symbol.asyncIterator]() {
      if (body !== undefined) yield Buffer.from(body);
    },
  } as unknown as Parameters<typeof handler>[0];
}

function response() {
  const out = { status: 0, body: "" };
  const res = {
    set statusCode(value: number) {
      out.status = value;
    },
    get statusCode() {
      return out.status;
    },
    setHeader() {},
    end(text: string) {
      out.body = text;
    },
  };
  return { res: res as unknown as Parameters<typeof handler>[1], out };
}

interface Call {
  url: string;
  headers: Record<string, string>;
}

function stubKv(options: { stored?: string | null; fail?: boolean } = {}) {
  const calls: Call[] = [];
  const stub = vi.fn(async (url: string, init?: RequestInit) => {
    calls.push({ url, headers: (init?.headers ?? {}) as Record<string, string> });
    if (options.fail) return new Response("nope", { status: 500 });
    const result = url.includes("/GET/") ? options.stored ?? null : "OK";
    return new Response(JSON.stringify({ result }), { status: 200 });
  });
  vi.stubGlobal("fetch", stub);
  return calls;
}

beforeEach(() => {
  delete process.env.ATLAS_STORE_TOKEN;
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const configured = () => {
  process.env.ATLAS_STORE_TOKEN = "a-long-random-string";
  process.env.KV_REST_API_URL = "https://kv.example";
  process.env.KV_REST_API_TOKEN = "kv-token";
};

describe("the Atlas store endpoint", () => {
  it("switches the cloud copy off, and says how to switch it on", async () => {
    const { res, out } = response();
    await handler(request(undefined, "GET", "anything"), res);
    expect(out.status).toBe(503);
    const body = JSON.parse(out.body) as { error: string; fix: string };
    expect(body.error).toContain("ATLAS_STORE_TOKEN");
    expect(body.fix).toContain("redeploy");
  });

  it("refuses a wrong token without touching KV", async () => {
    configured();
    const calls = stubKv();
    const { res, out } = response();
    await handler(request(undefined, "GET", "wrong"), res);
    expect(out.status).toBe(401);
    expect(calls).toHaveLength(0);
  });

  it("refuses a token that is a prefix of the real one", async () => {
    configured();
    stubKv();
    const { res, out } = response();
    await handler(request(undefined, "GET", "a-long-random"), res);
    expect(out.status).toBe(401);
  });

  it("says there is no storage rather than pretending the list is empty", async () => {
    process.env.ATLAS_STORE_TOKEN = "a-long-random-string";
    const { res, out } = response();
    await handler(request(undefined, "GET", "a-long-random-string"), res);
    const body = JSON.parse(out.body) as { stored: boolean; note: string };
    expect(body.stored).toBe(false);
    expect(body.note).toContain("cold start");
  });

  it("reads the document back, as a list", async () => {
    configured();
    const calls = stubKv({ stored: JSON.stringify({ projects: [{ label: "Hilltop", line: "A restaurant site" }] }) });
    const { res, out } = response();
    await handler(request(undefined, "GET", "a-long-random-string"), res);
    const body = JSON.parse(out.body) as { projects: { label: string }[] };
    expect(body.projects[0]!.label).toBe("Hilltop");
    expect(calls[0]!.url).toContain("/GET/studio%3Aatlas%3Aprojects");
    /* The KV token is a header, never part of the URL. */
    expect(calls[0]!.url).not.toContain("kv-token");
    expect(calls[0]!.headers.Authorization).toBe("Bearer kv-token");
  });

  it("writes the document, and reports the count", async () => {
    configured();
    const calls = stubKv();
    const { res, out } = response();
    await handler(
      request(JSON.stringify({ projects: [{ label: "Hilltop", line: "A restaurant site" }] }), "POST", "a-long-random-string"),
      res
    );
    const body = JSON.parse(out.body) as { ok: boolean; count: number };
    expect(body.ok).toBe(true);
    expect(body.count).toBe(1);
    expect(calls[0]!.url).toContain("/SET/studio%3Aatlas%3Aprojects");
  });

  it("requires a list, and says what shape it wants", async () => {
    configured();
    stubKv();
    const { res, out } = response();
    await handler(request(JSON.stringify({ nope: true }), "POST", "a-long-random-string"), res);
    expect(out.status).toBe(400);
    expect(out.body).toContain("project list");
  });

  it("reports a KV that is down without losing the request's meaning", async () => {
    configured();
    stubKv({ fail: true });
    const write = response();
    await handler(request(JSON.stringify({ projects: [] }), "POST", "a-long-random-string"), write.res);
    expect(write.out.status).toBe(502);
    expect(write.out.body).toContain("browser copy");

    const read = response();
    await handler(request(undefined, "GET", "a-long-random-string"), read.res);
    expect(read.out.status).toBe(200);
    expect(JSON.parse(read.out.body).stored).toBe(false);
  });

  it("allows GET and POST, and nothing else", async () => {
    configured();
    stubKv();
    const { res, out } = response();
    await handler(request(undefined, "DELETE", "a-long-random-string"), res);
    expect(out.status).toBe(405);
  });
});
