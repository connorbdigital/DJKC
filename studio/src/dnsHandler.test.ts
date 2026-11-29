import { afterEach, describe, expect, it, vi } from "vitest";
import handler, { checkName } from "../api/dns";

function request(url: string, method = "GET", headers: Record<string, string> = {}) {
  return { method, url, headers } as unknown as Parameters<typeof handler>[0];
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

const before = { Status: 0, Answer: [{ name: "sitebuildup.co.uk.", type: 15, TTL: 300, data: "10 mx.zoho.eu." }] };

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("the name it will ask about", () => {
  it("accepts a domain, an underscore label and a trailing dot", () => {
    expect(checkName("sitebuildup.co.uk").ok).toBe(true);
    expect(checkName("_dmarc.sitebuildup.co.uk").ok).toBe(true);
    expect(checkName("zmail._domainkey.SiteBuildUp.co.uk.").ok).toBe(true);
  });

  it("refuses anything that is not a domain name", () => {
    for (const bad of ["", "localhost", "a..b", "-bad.example.com", "site buildup.co.uk", "a/b.example.com", "x".repeat(254)]) {
      expect(checkName(bad).ok).toBe(false);
    }
  });
});

describe("the endpoint", () => {
  it("passes the resolver's own answer through, so the client parses one shape", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(before), { status: 200 })));
    const { res, out } = response();
    await handler(request("/api/dns?name=sitebuildup.co.uk&type=MX"), res);
    expect(out.status).toBe(200);
    expect(JSON.parse(out.body)).toEqual(before);
  });

  it("falls back to the second resolver rather than reporting no records", async () => {
    const calls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        calls.push(url);
        if (url.includes("dns.google")) return new Response("nope", { status: 500 });
        return new Response(JSON.stringify({ Status: 0, Answer: [] }), { status: 200 });
      }),
    );
    const { res, out } = response();
    await handler(request("/api/dns?name=sitebuildup.co.uk&type=TXT"), res);
    expect(calls).toHaveLength(2);
    expect(calls[1]).toContain("cloudflare-dns.com");
    expect(out.status).toBe(200);
  });

  it("says the lookup failed when no resolver answers — not that the record is missing", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
    const { res, out } = response();
    await handler(request("/api/dns?name=sitebuildup.co.uk&type=MX"), res);
    expect(out.status).toBe(502);
    expect(JSON.parse(out.body).error).toMatch(/could not be reached/);
  });

  it("refuses a type it does not read and a method that is not GET", async () => {
    const stub = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", stub);

    const badType = response();
    await handler(request("/api/dns?name=sitebuildup.co.uk&type=ANY"), badType.res);
    expect(badType.out.status).toBe(400);

    const badName = response();
    await handler(request("/api/dns?name=localhost&type=MX"), badName.res);
    expect(badName.out.status).toBe(400);

    const badMethod = response();
    await handler(request("/api/dns?name=sitebuildup.co.uk&type=MX", "POST"), badMethod.res);
    expect(badMethod.out.status).toBe(405);

    expect(stub).not.toHaveBeenCalled();
  });
});
