import { afterEach, describe, expect, it, vi } from "vitest";
import handler, { guardedUrl, privateReason } from "../api/audit.js";

/**
 * `/api/audit` as Vercel runs it — and, more importantly, as an attacker would.
 *
 * A public function that fetches any URL it is given is an open door into the
 * machine's own network: `http://169.254.169.254/` is a cloud credential store,
 * and a public page that 302s there is the same request wearing a hat. So half of
 * these tests are refusals, and they are the half that matters.
 */

const PAGE = `<!doctype html><html lang="en-GB"><head>
<title>A page worth auditing — example</title>
<meta name="description" content="${"A description long enough to pass the fifty character check. ".repeat(2)}">
<link rel="canonical" href="https://shop.example/page.html">
</head><body><h1>A page</h1><p>${"enough words to be a paragraph of real text. ".repeat(20)}</p></body></html>`;

function request(url: string) {
  return {
    method: "GET",
    url,
    headers: { host: "audit.example" },
    async *[Symbol.asyncIterator]() {},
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
      (res as { headersSent: boolean }).headersSent = true;
    },
  } as unknown as Parameters<typeof handler>[1];
  return { res, out };
}

const stubFetch = (impl: (url: URL | string) => Response | Promise<Response>): void => {
  vi.stubGlobal("fetch", (input: URL | string) => Promise.resolve(impl(input)));
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("refusing the addresses it must refuse", () => {
  it("names the loopback, the RFC1918 ranges and the metadata service", () => {
    expect(privateReason("localhost")).toBe("localhost");
    expect(privateReason("api.localhost")).toBe("localhost");
    expect(privateReason("127.0.0.1")).toBe("a private IPv4 address");
    expect(privateReason("10.1.2.3")).toBe("a private IPv4 address");
    expect(privateReason("172.20.0.1")).toBe("a private IPv4 address");
    expect(privateReason("192.168.1.1")).toBe("a private IPv4 address");
    expect(privateReason("169.254.169.254")).toBe("a link-local or metadata address");
    expect(privateReason("100.64.0.1")).toBe("a carrier-grade NAT address");
    expect(privateReason("metadata.google.internal")).toBe("the cloud metadata service");
    expect(privateReason("[::1]")).toBe("a private IPv6 address");
    expect(privateReason("intranet")).toBe("not a public domain name");
  });

  it("lets a real public host through", () => {
    expect(privateReason("shop.example")).toBeNull();
    expect(privateReason("sitebuildup.co.uk")).toBeNull();
  });

  it("refuses other schemes, credentials and odd ports", () => {
    expect(guardedUrl("file:///etc/passwd")).toEqual({ error: "Only http and https addresses can be checked." });
    expect(guardedUrl("https://user:pass@shop.example/")).toEqual({ error: "Remove the username and password from the address." });
    expect(guardedUrl("http://shop.example:8080/")).toEqual({ error: "Only the standard web ports can be checked." });
    expect(guardedUrl("not a url")).toHaveProperty("error");
  });

  it("answers 400 rather than fetching when the address is private", async () => {
    for (const url of ["http://localhost/", "http://169.254.169.254/latest/meta-data/", "http://192.168.0.1/"]) {
      const { res, out } = response();
      await handler(request(`/api/audit?url=${encodeURIComponent(url)}`), res);
      expect(out.status, url).toBe(400);
      expect(JSON.parse(out.body).ok).toBe(false);
    }
  });

  it("refuses a redirect into the private network", async () => {
    stubFetch(() => new Response(null, { status: 302, headers: { location: "http://10.0.0.5/admin" } }));
    const { res, out } = response();
    await handler(request("/api/audit?url=https%3A%2F%2Fshop.example%2F"), res);
    expect(out.status).toBe(502);
    expect(JSON.parse(out.body).error).toContain("302");
  });
});

describe("auditing a page", () => {
  it("asks for a URL when there is none, and says what it would check", async () => {
    const { res, out } = response();
    await handler(request("/api/audit"), res);
    expect(out.status).toBe(400);
    const body = JSON.parse(out.body) as { error: string; checks: string };
    expect(body.error).toContain("?url=");
    expect(body.checks).toContain("llms.txt");
  });

  it("returns a report and admits which side files it could not read", async () => {
    stubFetch((input) => {
      const url = String(input);
      if (url.endsWith("/robots.txt")) return new Response("User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n", { status: 200 });
      if (url.endsWith("/sitemap.xml")) return new Response("<urlset><url><loc>https://shop.example/page.html</loc></url></urlset>", { status: 200 });
      if (url.endsWith("/llms.txt")) return new Response("", { status: 404 });
      return new Response(PAGE, { status: 200, headers: { "content-type": "text/html" } });
    });

    const { res, out } = response();
    await handler(request("/api/audit?url=https%3A%2F%2Fshop.example%2Fpage.html"), res);
    expect(out.status).toBe(200);
    const body = JSON.parse(out.body) as {
      ok: boolean;
      sources: Record<string, string>;
      audit: { url: string; score: number | null; checks: { id: string; verdict: string }[]; verdict: string };
    };
    expect(body.ok).toBe(true);
    expect(body.audit.url).toBe("https://shop.example/page.html");
    expect(typeof body.audit.score).toBe("number");
    expect(body.sources.llms).toBe("not read");
    expect(body.audit.checks.find((entry) => entry.id === "llms")?.verdict).toBe("unknown");
    expect(body.audit.checks.find((entry) => entry.id === "ai-crawlers")?.verdict).toBe("pass");
  });

  it("hands back plain text when asked, for pasting into a message", async () => {
    stubFetch(() => new Response(PAGE, { status: 200 }));
    const { res, out } = response();
    await handler(request("/api/audit?url=https%3A%2F%2Fshop.example%2Fpage.html&format=text"), res);
    expect(out.headers["content-type"]).toContain("text/plain");
    expect(out.body).toContain("Audit of https://shop.example/page.html");
  });

  it("will not pretend to audit an error page", async () => {
    stubFetch(() => new Response("gone", { status: 404 }));
    const { res, out } = response();
    await handler(request("/api/audit?url=https%3A%2F%2Fshop.example%2Fmissing"), res);
    expect(out.status).toBe(502);
    expect(JSON.parse(out.body).error).toContain("404");
  });

  it("turns a network failure into an error, not a stack trace", async () => {
    vi.stubGlobal("fetch", () => Promise.reject(new Error("getaddrinfo ENOTFOUND")));
    const { res, out } = response();
    await handler(request("/api/audit?url=https%3A%2F%2Fnope.example%2F"), res);
    expect(out.status).toBe(502);
    expect(JSON.parse(out.body).error).toContain("getaddrinfo");
  });
});
