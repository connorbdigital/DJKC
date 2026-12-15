import { describe, expect, it } from "vitest";
import { externalLinks, isFailure, judgeLive, liveAsMarkdown, liveLine, type LiveRow } from "./liveLinks";
import { studioLinks } from "./linkAudit";
import { buildAtlas } from "./atlas";

/**
 * The live audit's only hard part is the judgement, and the judgement is the part
 * that decides whether anybody trusts the report. So it is tested case by case:
 *
 *   a 403 is a server refusing a program, which is not a broken link;
 *   a 404 is a broken link, and must fail the run;
 *   a 301 is a site that moved, which is worth saying and not worth failing.
 *
 * The fetching itself is not tested here — that needs a network, and a test that
 * needs one is a test that fails on a train.
 */

const row = (overrides: Partial<LiveRow>): LiveRow => ({
  url: "https://example.com/x",
  verdict: "ok",
  status: 200,
  why: "",
  ...overrides,
});

describe("which links are outside the repository", () => {
  const links = externalLinks(studioLinks(buildAtlas()));

  it("takes only the addresses, once each, with every place they appear", () => {
    expect(links.length).toBeGreaterThan(50);
    expect(new Set(links.map((link) => link.url)).size).toBe(links.length);
    expect(links.every((link) => /^https?:\/\//.test(link.url))).toBe(true);
    expect(links.some((link) => link.sources.length > 1)).toBe(true);
  });

  it("leaves every hash and every repository file alone", () => {
    expect(links.some((link) => link.url.startsWith("#"))).toBe(false);
    expect(links.some((link) => link.url.includes("github.com/connorbdigital/DJKC/blob"))).toBe(false);
  });
});

describe("what a response means", () => {
  it("is ok for a 2xx that stays put", () => {
    expect(judgeLive("https://example.com", { status: 200, finalUrl: "https://example.com" }).verdict).toBe("ok");
  });

  it("is a redirect when the address it lands on is different, and says where", () => {
    const moved = judgeLive("https://example.com", { status: 200, finalUrl: "https://www.example.com/" });
    expect(moved.verdict).toBe("redirected");
    expect(moved.to).toBe("https://www.example.com/");
    expect(moved.why).toContain("www.example.com");
    expect(judgeLive("https://a.test", { status: 301, finalUrl: "https://b.test" }).verdict).toBe("redirected");
  });

  it("is blocked — not broken — when the server refuses a program", () => {
    for (const status of [401, 403, 405, 406, 429, 999]) {
      const judged = judgeLive("https://example.com", { status });
      expect(judged.verdict, String(status)).toBe("blocked");
      expect(isFailure(judged)).toBe(false);
    }
  });

  it("is gone for a 404 or a 410, and that is a failure", () => {
    for (const status of [404, 410]) {
      const judged = judgeLive("https://example.com", { status });
      expect(judged.verdict).toBe("gone");
      expect(isFailure(judged)).toBe(true);
    }
  });

  it("is an error for a 5xx, a dead request, or an answer with no status", () => {
    expect(judgeLive("https://example.com", { status: 503 }).verdict).toBe("error");
    const thrown = judgeLive("https://example.com", { error: "TypeError: fetch failed" });
    expect(thrown.verdict).toBe("error");
    expect(thrown.why).toContain("fetch failed");
    expect(judgeLive("https://example.com", {}).verdict).toBe("error");
    expect(isFailure(judgeLive("https://example.com", { status: 500 }))).toBe(true);
  });
});

describe("the report", () => {
  const rows: LiveRow[] = [
    row({ url: "https://ok.test", verdict: "ok", status: 200, why: "2xx." }),
    row({ url: "https://blocked.test", verdict: "blocked", status: 403, why: "refused a program" }),
    row({ url: "https://gone.test", verdict: "gone", status: 404, why: "Gone: 404.", sources: ["resources.ts · A supplier"] }),
    row({ url: "https://moved.test", verdict: "redirected", status: 301, to: "https://new.test", why: "Redirects." }),
  ];

  it("counts them the way the line says it does", () => {
    const line = liveLine(rows);
    expect(line).toContain("4 links outside the repository");
    expect(line).toContain("1 answered");
    expect(line).toContain("1 redirect");
    expect(line).toContain("1 refuse programs");
    expect(line).toContain("**1 broken**");
    expect(liveLine(rows.filter((entry) => entry.verdict !== "gone"))).toContain("nothing broken");
  });

  it("puts the broken ones first, with where they came from", () => {
    const markdown = liveAsMarkdown(rows, "2026-11-20T00:00:00.000Z");
    expect(markdown).toContain("# Every outside link, checked against the live internet");
    expect(markdown).toContain("## Broken");
    expect(markdown).toContain("https://gone.test` — Gone: 404. — from resources.ts · A supplier");
    expect(markdown.indexOf("## Broken")).toBeLessThan(markdown.indexOf("| link | verdict |"));
    expect(markdown).toContain("| ok.test | ok | 200 |");
  });

  it("reports a declared-down link without failing the run", () => {
    const known: LiveRow = row({
      url: "https://down.test",
      verdict: "declared",
      why: "checked 20 November 2026: the root answers 500 — Dropship For You",
    });
    expect(isFailure(known)).toBe(false);
    const markdown = liveAsMarkdown([...rows.filter((entry) => entry.verdict !== "gone"), known], "2026-11-20T00:00:00.000Z");
    expect(markdown).toContain("## Declared down, not counted against the run");
    expect(markdown).toContain("https://down.test");
    expect(liveLine([known])).toContain("1 declared down");
    expect(liveLine([known])).toContain("nothing broken");
  });

  it("says plainly when nothing is broken", () => {
    const clean = liveAsMarkdown(rows.filter((entry) => entry.verdict !== "gone"), "2026-11-20T00:00:00.000Z");
    expect(clean).toContain("Nothing is broken");
    expect(clean).not.toContain("## Broken");
  });
});
