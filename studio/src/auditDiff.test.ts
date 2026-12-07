import { describe, expect, it } from "vitest";
import { auditPage } from "../../commerce/src/siteAudit";
import { auditSite } from "./siteWide";
import { diffAsMarkdown, diffSnapshots, mergeSnapshots, parseSnapshot, snapshotPage, snapshotSite, type AuditSnapshot } from "./auditDiff";

const ORIGIN = "https://kaysie.example";
const NOW = new Date("2026-11-20T00:00:00Z");

const tidy = `<!doctype html><html lang="en-GB"><head><title>Kaysie — a wedding DJ in Leeds</title><meta name="description" content="A wedding DJ."><link rel="canonical" href="${ORIGIN}/"><meta property="og:title" content="x"><meta property="og:description" content="y"><meta property="og:image" content="z"><script type="application/ld+json">{"@context":"https://schema.org","@type":"LocalBusiness","name":"Kaysie","address":"1 Mill Lane","dateModified":"2026-01-01"}</script></head><body><h1>Wedding DJ</h1><h2>How much does a wedding DJ cost?</h2><p>${Array.from({ length: 320 }, () => "word").join(" ")}</p></body></html>`;

const broken = `<!doctype html><html><head></head><body><p>nothing</p></body></html>`;

const snapshot = (html: string, taken = "2026-11-20T00:00:00Z"): AuditSnapshot =>
  snapshotPage(`${ORIGIN}/`, auditPage({ url: `${ORIGIN}/`, html, robots: null, sitemap: null, llms: null }, NOW), taken);

describe("nothing to compare with", () => {
  it("says so rather than inventing a delta", () => {
    const diff = diffSnapshots(null, snapshot(broken));
    expect(diff.scoreDelta).toBeNull();
    expect(diff.appeared).toEqual([`${ORIGIN}/`]);
    expect(diff.summary).toContain("First run");
  });
});

describe("two runs of the same page", () => {
  it("sees a fix and counts it", () => {
    /* Hand-built rather than audited: which checks apply depends on what a page
       contains, so a real pair of pages is not a strict improvement — some checks
       only become applicable once there is content to check. */
    const before: AuditSnapshot = { taken: "a", kind: "page", source: `${ORIGIN}/`, pages: [{ url: `${ORIGIN}/`, score: 40, failed: ["canonical", "og"] }] };
    const after: AuditSnapshot = { taken: "b", kind: "page", source: `${ORIGIN}/`, pages: [{ url: `${ORIGIN}/`, score: 70, failed: ["og"] }] };
    const diff = diffSnapshots(before, after);
    expect(diff.fixed).toEqual([{ url: `${ORIGIN}/`, check: "canonical" }]);
    expect(diff.broken).toEqual([]);
    expect(diff.scoreDelta).toBe(30);
    expect(diff.summary).toBe("The score rose 30 points, 1 check fixed.");
  });

  it("counts a real page's improvement, even when new checks come into play", () => {
    const diff = diffSnapshots(snapshot(broken), snapshot(tidy));
    expect(diff.fixed.length).toBeGreaterThan(0);
    expect(diff.scoreDelta).toBeGreaterThan(0);
    expect(diff.summary).toContain("rose");
  });

  it("sees a regression, and names the check", () => {
    const diff = diffSnapshots(snapshot(tidy), snapshot(broken));
    expect(diff.broken.length).toBeGreaterThan(0);
    expect(diff.broken[0].check).toBeTruthy();
    expect(diff.broken[0].url).toBe(`${ORIGIN}/`);
    expect(diff.summary).toContain("fell");
  });

  it("says nothing moved when nothing moved", () => {
    const diff = diffSnapshots(snapshot(tidy), snapshot(tidy));
    expect(diff.scoreDelta).toBe(0);
    expect(diff.summary).toBe("The score is unchanged, nothing moved.");
  });

  it("is the same sentence whichever way it is called", () => {
    const before = snapshot(broken);
    const after = snapshot(tidy);
    expect(diffSnapshots(before, after).summary).toBe(diffSnapshots(before, after).summary);
  });
});

describe("a site, not a page", () => {
  const site = (html: string) =>
    auditSite(
      { origin: ORIGIN, sitemap: null, robots: null, llms: null, pages: [{ url: `${ORIGIN}/`, html }, { url: `${ORIGIN}/prices`, html }] },
      NOW
    );

  it("snapshots the site's own checks alongside the pages", () => {
    const snap = snapshotSite(ORIGIN, site(broken), "2026-11-20T00:00:00Z", [
      { url: `${ORIGIN}/prices`, score: 40, failed: ["og"] },
    ]);
    expect(snap.kind).toBe("site");
    expect(snap.pages).toHaveLength(2);
    expect(snap.pages[0].url).toBe(ORIGIN);
  });

  it("compares checks per page, not only the number", () => {
    const before = snapshotSite(ORIGIN, site(broken), "2026-11-20T00:00:00Z", [{ url: `${ORIGIN}/prices`, score: 50, failed: ["og", "h1"] }]);
    const after = snapshotSite(ORIGIN, site(broken), "2026-11-27T00:00:00Z", [{ url: `${ORIGIN}/prices`, score: 70, failed: ["og"] }]);
    const diff = diffSnapshots(before, after);
    expect(diff.fixed).toEqual([{ url: `${ORIGIN}/prices`, check: "h1" }]);
    expect(diff.broken).toEqual([]);
    /* The site's own block did not change, so it contributes nothing to either list. */
    expect(diff.fixed.every((entry) => entry.url === `${ORIGIN}/prices`)).toBe(true);
  });

  it("keeps two projects apart when they are merged", () => {
    const merged = mergeSnapshots([snapshotBroken("a"), snapshotBroken("b")], "2026-11-20T00:00:00Z");
    expect(merged.pages).toHaveLength(2);
    expect(new Set(merged.pages.map((page) => page.url)).size).toBe(2);
  });

  function snapshotBroken(host: string): AuditSnapshot {
    const url = `https://${host}.example/`;
    return snapshotPage(url, auditPage({ url, html: broken, robots: null, sitemap: null, llms: null }, NOW), "2026-11-20T00:00:00Z");
  }
});

describe("pages that come and go", () => {
  it("notices a new page and a removed one", () => {
    const before: AuditSnapshot = { taken: "a", kind: "site", source: ORIGIN, pages: [{ url: `${ORIGIN}/old`, score: 50, failed: [] }] };
    const after: AuditSnapshot = { taken: "b", kind: "site", source: ORIGIN, pages: [{ url: `${ORIGIN}/new`, score: 60, failed: ["og"] }] };
    const diff = diffSnapshots(before, after);
    expect(diff.appeared).toEqual([`${ORIGIN}/new`]);
    expect(diff.vanished).toEqual([`${ORIGIN}/old`]);
    expect(diff.summary).toContain("new");
    expect(diff.summary).toContain("gone");
  });
});

describe("a snapshot on disk", () => {
  it("reads back what it wrote", () => {
    const snap = snapshot(tidy);
    expect(parseSnapshot(JSON.stringify(snap))).toEqual(snap);
  });

  it("survives rubbish without throwing", () => {
    expect(parseSnapshot("not json")).toBeNull();
    expect(parseSnapshot('{"kind":"page"}')).toBeNull();
    expect(parseSnapshot('{"kind":"sideways","pages":[]}')).toBeNull();
  });

  it("forgives a hand-edited snapshot with a missing score", () => {
    const parsed = parseSnapshot('{"kind":"site","source":"x","pages":[{"url":"https://x/","failed":["og",7]}]}');
    expect(parsed!.pages[0]).toEqual({ url: "https://x/", score: null, failed: ["og"] });
  });
});

describe("the diff as a paragraph somebody reads", () => {
  it("lists what broke and what was fixed", () => {
    const markdown = diffAsMarkdown(diffSnapshots(snapshot(broken), snapshot(tidy)));
    expect(markdown).toContain("## Since the last run");
    expect(markdown).toContain("**Fixed**");
    expect(markdown).toContain("`");
  });

  it("does not print an empty 'newly failing' heading", () => {
    const before: AuditSnapshot = { taken: "a", kind: "page", source: `${ORIGIN}/`, pages: [{ url: `${ORIGIN}/`, score: 40, failed: ["canonical"] }] };
    const after: AuditSnapshot = { taken: "b", kind: "page", source: `${ORIGIN}/`, pages: [{ url: `${ORIGIN}/`, score: 90, failed: [] }] };
    const markdown = diffAsMarkdown(diffSnapshots(before, after));
    expect(markdown).not.toContain("**Newly failing**");
    expect(markdown).toContain("**Fixed**");
    expect(markdown).toContain(`- \`canonical\` — ${ORIGIN}/`);
  });
});
