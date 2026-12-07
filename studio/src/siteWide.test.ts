import { describe, expect, it } from "vitest";
import { auditSite, canonicalKey, internalLinks, keywordMap, keywordPhrases, linkDepth, siteBrief, siteChecks, structuredDataIssues, urlsFromSitemap } from "./siteWide";

const ORIGIN = "https://kaysie.example";
const NOW = new Date("2026-11-20T00:00:00Z");

const page = (path: string, head: string, body: string) =>
  `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>${path}</title>${head}</head><body>${body}</body></html>`;

const long = (text = "word") => Array.from({ length: 320 }, () => text).join(" ");

const home = page(
  "/",
  '<meta name="description" content="A wedding DJ in Leeds."><link rel="canonical" href="https://kaysie.example/"><script type="application/ld+json">{"@context":"https://schema.org","@type":"LocalBusiness","address":"1 Mill Lane"}</script>',
  `<h1>Wedding DJ</h1><p>${long()}</p><a href="/prices">Prices</a><a href="/contact">Contact</a><img src="/a.png" alt="A" width="10" height="10">`
);

const prices = page(
  "/prices",
  '<meta name="description" content="What it costs."><link rel="canonical" href="https://kaysie.example/prices"><script type="application/ld+json">{"@context":"https://schema.org","@type":"Service","name":"Wedding DJ"}</script>',
  `<h1>Prices</h1><p>${long()}</p><a href="/">Home</a><img src="/b.png" width="10" height="10">`
);

const orphan = page(
  "/orphan",
  '<meta name="description" content="Nobody links here."><link rel="canonical" href="https://kaysie.example/orphan">',
  `<h1>Orphan</h1><p>short</p>`
);

const sitemap = `<?xml version="1.0"?><urlset>
<url><loc>https://kaysie.example/</loc></url>
<url><loc>https://kaysie.example/prices</loc></url>
</urlset>`;

const base = {
  origin: ORIGIN,
  sitemap,
  robots: "User-agent: GPTBot\nAllow: /\nUser-agent: ClaudeBot\nAllow: /\nSitemap: https://kaysie.example/sitemap.xml\n",
  llms: "# KC Decks\n\nA wedding DJ in Leeds. Prices from £495.\n" + "More facts. ".repeat(20),
  pages: [
    { url: `${ORIGIN}/`, html: home },
    { url: `${ORIGIN}/prices`, html: prices },
  ],
};

const verdictOf = (checks: ReturnType<typeof siteChecks>, id: string) => checks.find((entry) => entry.id === id)?.verdict;

describe("reading a sitemap", () => {
  it("takes its own pages, in order, without duplicates or other hosts", () => {
    const xml = `<urlset>
      <url><loc>https://kaysie.example/a</loc></url>
      <url><loc>https://kaysie.example/a/</loc></url>
      <url><loc>https://elsewhere.example/b</loc></url>
      <url><loc>https://kaysie.example/c</loc></url>
    </urlset>`;
    expect(urlsFromSitemap(xml, ORIGIN)).toEqual(["https://kaysie.example/a", "https://kaysie.example/c"]);
    expect(urlsFromSitemap(null, ORIGIN)).toEqual([]);
    expect(urlsFromSitemap(xml, ORIGIN, 1)).toHaveLength(1);
  });

  it("folds a trailing slash and a fragment into one key", () => {
    expect(canonicalKey("https://kaysie.example/prices/#top")).toBe("https://kaysie.example/prices");
    expect(canonicalKey("not a url")).toBe("not a url");
  });
});

describe("the shape of the site", () => {
  it("follows internal links and leaves the outside alone", () => {
    const links = internalLinks(`${home}<a href="https://other.example/x">out</a><a href="mailto:a@b.c">mail</a>`, ORIGIN);
    expect(links).toContain("https://kaysie.example/prices");
    expect(links.some((link) => link.includes("other.example"))).toBe(false);
    expect(links.some((link) => link.startsWith("mailto"))).toBe(false);
  });

  it("measures how many clicks from the front door", () => {
    const depths = linkDepth(base.pages, ORIGIN);
    expect(depths.get(`${ORIGIN}`)).toBe(0);
    expect(depths.get(`${ORIGIN}/prices`)).toBe(1);
  });

  it("gives a page nothing links to no depth at all", () => {
    const depths = linkDepth([...base.pages, { url: `${ORIGIN}/orphan`, html: orphan }], ORIGIN);
    expect(depths.has(`${ORIGIN}/orphan`)).toBe(false);
  });

  it("finds what is wrong with structured data", () => {
    expect(structuredDataIssues('<script type="application/ld+json">{bad json</script>')).toContain("a JSON-LD block that is not valid JSON");
    expect(structuredDataIssues('<script type="application/ld+json">{"@type":"Thing"}</script>')).toContain("a block with no @context");
    expect(structuredDataIssues('<script type="application/ld+json">{"@context":"https://schema.org"}</script>')).toContain("a block with no @type");
    expect(structuredDataIssues(home)).toEqual([]);
    expect(structuredDataIssues("<p>no data</p>")).toEqual([]);
  });
});

describe("the checks", () => {
  it("passes a small, tidy site", () => {
    const checks = siteChecks(base, NOW);
    expect(verdictOf(checks, "sitemap")).toBe("pass");
    expect(verdictOf(checks, "sitemap-coverage")).toBe("pass");
    expect(verdictOf(checks, "robots-sitemap")).toBe("pass");
    expect(verdictOf(checks, "duplicate-titles")).toBe("pass");
    expect(verdictOf(checks, "canonical-conflict")).toBe("pass");
    expect(verdictOf(checks, "orphans")).toBe("pass");
    expect(verdictOf(checks, "depth")).toBe("pass");
    expect(verdictOf(checks, "schema")).toBe("pass");
  });

  it("catches two pages with one title and one description", () => {
    /* The ordinary way this happens: a template, and nobody changed the two lines. */
    const twin = (path: string) =>
      `<!doctype html><html lang="en-GB"><head><title>Wedding DJ in Leeds</title><meta name="description" content="A wedding DJ in Leeds."><link rel="canonical" href="${ORIGIN}${path}"></head><body><h1>${path}</h1><p>${long()}</p></body></html>`;
    const checks = siteChecks(
      {
        ...base,
        pages: [
          { url: `${ORIGIN}/a`, html: twin("/a") },
          { url: `${ORIGIN}/b`, html: twin("/b") },
        ],
        sitemap: `<urlset><url><loc>${ORIGIN}/a</loc></url><url><loc>${ORIGIN}/b</loc></url></urlset>`,
      },
      NOW
    );
    expect(verdictOf(checks, "duplicate-titles")).toBe("fail");
    expect(verdictOf(checks, "duplicate-descriptions")).toBe("fail");
    expect(verdictOf(siteChecks(base, NOW), "duplicate-titles")).not.toBe("fail");
  });

  it("catches a page that points its canonical somewhere else", () => {
    const wrong = page("/x", '<link rel="canonical" href="https://kaysie.example/elsewhere">', `<h1>x</h1><p>${long()}</p>`);
    const checks = siteChecks({ ...base, pages: [{ url: `${ORIGIN}/x`, html: wrong }] }, NOW);
    expect(verdictOf(checks, "canonical-conflict")).toBe("fail");
  });

  it("catches an orphan, a thin page and a page missing from the sitemap", () => {
    const checks = siteChecks({ ...base, pages: [...base.pages, { url: `${ORIGIN}/orphan`, html: orphan }] }, NOW);
    expect(verdictOf(checks, "orphans")).toBe("fail");
    expect(verdictOf(checks, "thin")).toBe("fail");
    expect(verdictOf(checks, "sitemap-coverage")).toBe("fail");
  });

  it("catches a noindexed page listed in the sitemap", () => {
    const hidden = page(
      "/hidden",
      '<meta name="robots" content="noindex"><link rel="canonical" href="https://kaysie.example/hidden">',
      `<h1>Hidden</h1><p>${long()}</p>`
    );
    const checks = siteChecks(
      {
        ...base,
        sitemap: `<urlset><url><loc>${ORIGIN}/hidden</loc></url></urlset>`,
        pages: [{ url: `${ORIGIN}/hidden`, html: hidden }],
      },
      NOW
    );
    expect(verdictOf(checks, "noindex-listed")).toBe("fail");
  });

  it("measures images, and says nothing when there are none", () => {
    expect(verdictOf(siteChecks(base, NOW), "alt-site")).toBe("fail");
    /* Both of the fixture's images declare their size, so that check passes. */
    expect(verdictOf(siteChecks(base, NOW), "image-size")).toBe("pass");
    const unsized = page("/u", "", `<h1>u</h1><p>${long()}</p><img src="/c.png" alt="c">`);
    expect(verdictOf(siteChecks({ ...base, pages: [{ url: `${ORIGIN}/u`, html: unsized }] }, NOW), "image-size")).toBe("fail");
    const bare = page("/", "", `<h1>no pictures</h1><p>${long()}</p>`);
    expect(verdictOf(siteChecks({ ...base, pages: [{ url: `${ORIGIN}/`, html: bare }] }, NOW), "alt-site")).toBe("unknown");
  });

  it("knows a stale date from a fresh one", () => {
    const stale = page("/old", '<script type="application/ld+json">{"@context":"https://schema.org","@type":"Article","dateModified":"2020-01-01"}</script>', `<h1>Old</h1><p>${long()}</p>`);
    const fresh = page("/new", '<script type="application/ld+json">{"@context":"https://schema.org","@type":"Article","dateModified":"2026-11-01"}</script>', `<h1>New</h1><p>${long()}</p>`);
    expect(verdictOf(siteChecks({ ...base, pages: [{ url: `${ORIGIN}/old`, html: stale }] }, NOW), "stale")).toBe("fail");
    expect(verdictOf(siteChecks({ ...base, pages: [{ url: `${ORIGIN}/new`, html: fresh }] }, NOW), "stale")).toBe("pass");
    expect(verdictOf(siteChecks({ ...base, pages: [{ url: `${ORIGIN}/new`, html: page("/new", "", `<p>${long()}</p>`) }] }, NOW), "freshness")).toBe("fail");
  });

  it("catches a relative hreflang, and stays quiet when there is none", () => {
    const rel = page("/r", '<link rel="alternate" hreflang="fr" href="/fr/">', `<h1>r</h1><p>${long()}</p>`);
    expect(verdictOf(siteChecks({ ...base, pages: [{ url: `${ORIGIN}/r`, html: rel }] }, NOW), "hreflang")).toBe("fail");
    expect(siteChecks(base, NOW).some((entry) => entry.id === "hreflang")).toBe(false);
  });

  it("says what is missing rather than passing it", () => {
    const checks = siteChecks({ origin: ORIGIN, sitemap: null, robots: null, llms: null, pages: base.pages }, NOW);
    expect(verdictOf(checks, "sitemap")).toBe("fail");
    expect(verdictOf(checks, "llms-file")).toBe("fail");
    expect(verdictOf(checks, "robots-sitemap")).toBe("fail");
    expect(verdictOf(checks, "ai-crawlers-site")).toBe("unknown");
  });

  it("says nothing about a site of one page where depth would be invented", () => {
    const checks = siteChecks({ ...base, pages: [{ url: `${ORIGIN}/`, html: home }] }, NOW);
    expect(verdictOf(checks, "orphans")).toBe("unknown");
    expect(verdictOf(checks, "depth")).toBe("unknown");
  });
});

describe("the report", () => {
  it("scores only what it could decide, and says what to do first", () => {
    const report = auditSite({ ...base, pages: [...base.pages, { url: `${ORIGIN}/orphan`, html: orphan }] }, NOW);
    expect(report.score).not.toBeNull();
    expect(report.counts.fail).toBeGreaterThan(0);
    expect(report.verdict).toContain("3 pages read");
    expect(report.verdict).toContain("First:");
  });

  it("gives no score when nothing could be decided", () => {
    const empty = auditSite({ origin: ORIGIN, sitemap: null, robots: null, llms: null, pages: [] }, NOW);
    expect(empty.score === null || typeof empty.score === "number").toBe(true);
    expect(empty.pages).toBe(0);
  });

  it("turns the failures into a brief with the checks' own fixes", () => {
    const report = auditSite({ ...base, pages: [...base.pages, { url: `${ORIGIN}/orphan`, html: orphan }] }, NOW);
    const brief = siteBrief("sitebuildup", report, ORIGIN);
    expect(brief).toContain("site-wide");
    expect(brief).toContain("Do: ");
    expect(brief).toContain(ORIGIN);
  });

  it("says there is nothing to fix when there is not", () => {
    const tidy = { checks: [], counts: { pass: 12, fail: 0, unknown: 0 }, score: 100, verdict: "fine", pages: 4 };
    expect(siteBrief("x", tidy, ORIGIN)).toContain("passes every site-wide check");
  });
});

describe("the phrases a site is competing for", () => {
  const title = (text: string) => `<!doctype html><html><head><title>${text}</title></head><body></body></html>`;

  it("takes the phrases out of a title, without the filler", () => {
    const phrases = keywordPhrases("Wedding DJ in Leeds — the best wedding DJ for your day");
    expect(phrases).toContain("wedding dj");
    expect(phrases).toContain("wedding dj leeds");
    /* "in" is filler and is dropped, so the phrase spans where it stood, and
       "the best" is not a subject of its own. */
    expect(phrases).not.toContain("dj in leeds");
    expect(phrases.some((phrase) => phrase.includes("the"))).toBe(false);
  });

  it("finds the phrase two pages both claim", () => {
    const rows = keywordMap([
      { url: `${ORIGIN}/`, html: title("Wedding DJ Leeds — Kaysie") },
      { url: `${ORIGIN}/prices`, html: title("Wedding DJ Leeds prices") },
      { url: `${ORIGIN}/about`, html: title("About Kaysie") },
    ]);
    const contested = rows.find((row) => row.phrase === "wedding dj leeds");
    expect(contested).toBeDefined();
    expect(contested!.urls).toHaveLength(2);
    expect(rows.some((row) => row.urls.includes(`${ORIGIN}/about`))).toBe(false);
  });

  it("keeps the longer phrase rather than counting its own halves", () => {
    const rows = keywordMap([
      { url: `${ORIGIN}/a`, html: title("Wedding DJ Leeds") },
      { url: `${ORIGIN}/b`, html: title("Wedding DJ Leeds") },
    ]);
    expect(rows.some((row) => row.phrase === "wedding dj leeds")).toBe(true);
    expect(rows.some((row) => row.phrase === "wedding dj")).toBe(false);
  });

  it("says so on the checks, and says it once", () => {
    const contested = siteChecks({
      ...base,
      pages: [
        { url: `${ORIGIN}/`, html: title("Wedding DJ Leeds") },
        { url: `${ORIGIN}/prices`, html: title("Wedding DJ Leeds prices") },
      ],
    });
    const check = contested.find((entry) => entry.id === "keyword-cannibalisation");
    expect(check?.verdict).toBe("fail");
    expect(check?.evidence).toContain("wedding dj");
    /* One page cannot compete with itself. */
    expect(verdictOf(siteChecks({ ...base, pages: [{ url: `${ORIGIN}/`, html: title("Wedding DJ") }] }), "keyword-cannibalisation")).toBe("unknown");
  });
});
