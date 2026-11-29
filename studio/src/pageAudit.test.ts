import { describe, expect, it } from "vitest";
import { auditAsText, auditUrl, headline, originOf, rawPath, type AuditFetch } from "./pageAudit";

/**
 * The Studio's page audit: four reads through the proxy, then the shop's rules.
 *
 * The engine itself is tested where it lives (`commerce/src/siteAudit.test.ts`), so
 * what is checked here is the joining-up — which URLs get read, what happens when
 * one of them cannot be, and whether a refusal is ever dressed up as a result.
 */

const PAGE = `<!doctype html><html lang="en-GB"><head>
<title>SiteBuildUp — websites that get found — Leeds</title>
<meta name="description" content="Websites, SEO and answer-engine work for small UK businesses. Fixed prices, one person accountable, no retainer you cannot leave.">
<link rel="canonical" href="https://sitebuildup.co.uk/">
<meta name="viewport" content="width=device-width, initial-scale=1">
</head><body><h1>Websites that get found</h1>
<p>${"A paragraph of ordinary page text that a reader and a crawler both get. ".repeat(14)}</p>
<h2>How much does a website cost?</h2>
<p>From £995, fixed, including the words and the pages.</p>
<ul><li>One</li><li>Two</li><li>Three</li></ul></body></html>`;

/** A proxy that answers from a table, and refuses anything not in it. */
const proxy = (files: Record<string, string>): AuditFetch => async (url) => {
  const target = decodeURIComponent(url.replace("/api/site?raw=", ""));
  const found = files[target];
  return found === undefined ? { ok: false, status: 404, text: "not found" } : { ok: true, status: 200, text: found };
};

const SITE = "https://sitebuildup.co.uk/";

describe("the four reads", () => {
  it("asks for the page and the three files beside it, same-origin and encoded", async () => {
    const asked: string[] = [];
    const fetchImpl: AuditFetch = async (url) => {
      asked.push(decodeURIComponent(url.replace("/api/site?raw=", "")));
      return { ok: true, status: 200, text: PAGE };
    };
    await auditUrl(SITE, fetchImpl);
    expect(asked).toEqual([
      "https://sitebuildup.co.uk/",
      "https://sitebuildup.co.uk/robots.txt",
      "https://sitebuildup.co.uk/sitemap.xml",
      "https://sitebuildup.co.uk/llms.txt",
    ]);
  });

  it("builds the proxy path from the address, not from a guess", () => {
    expect(rawPath("https://a.example/x?y=1")).toBe(`/api/site?raw=${encodeURIComponent("https://a.example/x?y=1")}`);
    expect(originOf("https://sitebuildup.co.uk/about?x=1")).toBe("https://sitebuildup.co.uk");
    expect(originOf("not a url")).toBeNull();
  });

  it("reports a page it could not read instead of auditing an empty one", async () => {
    const outcome = await auditUrl("https://nowhere.example/", async () => ({ ok: false, status: 502, text: "down" }));
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) expect(outcome.error).toContain("could not be read");
  });

  it("says what it could not read rather than counting it as a pass", async () => {
    const outcome = await auditUrl(SITE, proxy({ [SITE]: PAGE }), new Date("2026-11-20T10:00:00Z"));
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.sources).toEqual({ robots: "not read", sitemap: "not read", llms: "not read" });
    const unknown = outcome.report.checks.filter((check) => check.verdict === "unknown").map((check) => check.id);
    expect(unknown).toContain("robots");
    expect(unknown).toContain("llms");
  });

  it("judges the page it was given, and scores it from the checks that could be decided", async () => {
    const files = {
      [SITE]: PAGE,
      "https://sitebuildup.co.uk/robots.txt": "User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n",
      "https://sitebuildup.co.uk/sitemap.xml": "<urlset><url><loc>https://sitebuildup.co.uk/</loc></url></urlset>",
      "https://sitebuildup.co.uk/llms.txt": `# SiteBuildUp\n\n${"x".repeat(240)}`,
    };
    const outcome = await auditUrl(SITE, proxy(files), new Date("2026-11-20T10:00:00Z"));
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.report.url).toBe(SITE);
    expect(outcome.report.checks.find((check) => check.id === "title")?.verdict).toBe("pass");
    expect(outcome.report.checks.find((check) => check.id === "ai-crawlers")?.verdict).toBe("pass");
    expect(outcome.report.checks.find((check) => check.id === "entity")?.verdict).toBe("fail");
    expect(typeof outcome.report.score).toBe("number");
  });
});

describe("what the Studio says about it afterwards", () => {
  it("writes a headline with the first fix in it, or says there is nothing to fix", async () => {
    const outcome = await auditUrl(SITE, proxy({ [SITE]: PAGE }), new Date("2026-11-20T10:00:00Z"));
    if (!outcome.ok) throw new Error(outcome.error);
    const line = headline(outcome.report);
    expect(line).toContain("%");
    expect(line).toMatch(/first fix:|nothing in the HTML/);
  });

  it("hands back text that can be pasted into a brief", async () => {
    const outcome = await auditUrl(SITE, proxy({ [SITE]: PAGE }), new Date("2026-11-20T10:00:00Z"));
    if (!outcome.ok) throw new Error(outcome.error);
    const text = auditAsText(outcome.report, new Date("2026-11-20T10:00:00Z"));
    expect(text).toContain("Audit of https://sitebuildup.co.uk/");
    expect(text).toContain("SEO");
    expect(text).toContain("GEO");
    expect(text).not.toContain("undefined");
  });
});
