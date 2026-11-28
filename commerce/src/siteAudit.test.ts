import { describe, expect, it } from "vitest";
import { aiCrawlerPolicy, auditPage, bansEverything, decodeEntities, readFacts, reportText, textOf } from "./siteAudit.js";

/**
 * The audit, judged on pages whose every flaw is deliberate.
 *
 * The fixtures are the point. `GOOD` is a page that does all the things the
 * checks ask for; `BAD` does none of them and says so. If a rule ever passes
 * `BAD`, the rule is wrong — which is the failure mode that matters, because an
 * audit that flatters a bad page is worse than no audit at all.
 */

const BODY = `<p>This hand-thrown stoneware mug holds 350ml, is dishwasher safe and arrives
in two working days. It costs £18 with free delivery over £40, and it can be returned
for thirty days without a reason.</p>`;

const GOOD = `<!doctype html>
<html lang="en-GB">
<head>
<title>Stoneware mug, 350ml — Hearth &amp; Grain</title>
<meta name="description" content="A 350ml hand-thrown stoneware mug, dishwasher safe, £18, delivered in two working days. Free delivery over £40 and 30 days to return.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="canonical" href="https://shop.example/product/stoneware-mug.html">
<meta property="og:title" content="Stoneware mug, 350ml">
<meta property="og:image" content="https://shop.example/mug.png">
<script type="application/ld+json">
{"@context":"https://schema.org","@graph":[
 {"@type":"Organization","name":"Hearth & Grain","sameAs":["https://www.instagram.com/example","https://find-and-update.company-information.service.gov.uk/company/00000000"]},
 {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":"How long does delivery take?","acceptedAnswer":{"@type":"Answer","text":"Two working days to mainland UK."}}]},
 {"@type":"Product","name":"Stoneware mug","brand":{"@type":"Brand","name":"Hearth & Grain"},
  "gtin13":"1234567890128","sku":"HG-MUG-350",
  "offers":{"@type":"Offer","price":"18.00","priceCurrency":"GBP","availability":"https://schema.org/InStock"},
  "dateModified":"2026-11-20",
  "author":{"@type":"Person","name":"Alex Turner"},
  "aggregateRating":{"@type":"AggregateRating","ratingValue":"4.6","reviewCount":"31"}}]}
</script>
</head>
<body>
<h1>Stoneware mug, 350ml</h1>
${BODY}
<h2>How long does delivery take?</h2>
<p>Two working days to mainland UK.</p>
<h2>What is it made of?</h2>
<ul><li>Stoneware</li><li>350ml</li><li>Dishwasher safe</li></ul>
<table><tr><td>Weight</td><td>380g</td></tr></table>
<p>Prices follow the <a href="https://www.gov.uk/vat-rates">current VAT rate</a> and
returns follow the <a href="https://www.legislation.gov.uk/ukpga/2015/15/contents">Consumer Rights Act</a>.</p>
<ul><li>Free returns</li><li>UK warehouse</li></ul>
<p>Every mug is thrown on a wheel in Stoke and fired twice, which is why the colour
sits slightly differently on each one. The glaze is food safe, lead free and stable
in a dishwasher at sixty degrees. We pack in moulded pulp rather than polystyrene,
and the box fits through a letterbox so nobody has to be at home for it.</p>
<img src="/mug.png" alt="A stoneware mug on a wooden table">
<time datetime="2026-11-20">Updated 20 November 2026</time>
</body></html>`;

const BAD = `<!doctype html><html><head><title>Shop</title></head><body>
<h1>Welcome</h1><h1>Also welcome</h1>
<div id="app"></div><script>document.getElementById("app").innerHTML = "<p>loading</p>";</script>
<img src="/a.png"><img src="/b.png">
</body></html>`;

const GOOD_COMPANIONS = {
  robots: `User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nSitemap: https://shop.example/sitemap.xml\n`,
  sitemap: `<?xml version="1.0"?><urlset><url><loc>https://shop.example/product/stoneware-mug.html</loc></url></urlset>`,
  llms: `# Hearth & Grain\n\nHomeware at honest prices. Free delivery over £40, 30 days to return. ${"x".repeat(220)}`,
};

describe("reading a page", () => {
  it("decodes the entities a page actually uses", () => {
    expect(decodeEntities("Hearth &amp; Grain &pound;18 &#163; &mdash; &#x2014;")).toBe("Hearth & Grain £18 £ — —");
  });

  it("keeps script contents out of the text", () => {
    expect(textOf("<p>real</p><script>var fake = '<p>no</p>';</script><style>p{}</style>")).toBe("real");
  });

  it("finds the title, the description and the canonical", () => {
    const facts = readFacts(GOOD);
    expect(facts.title).toBe("Stoneware mug, 350ml — Hearth & Grain");
    expect(facts.description?.startsWith("A 350ml hand-thrown")).toBe(true);
    expect(facts.canonical).toBe("https://shop.example/product/stoneware-mug.html");
    expect(facts.lang).toBe("en-GB");
    expect(facts.viewport).toBe(true);
  });

  it("reads @graph, not just the top of the block", () => {
    const facts = readFacts(GOOD);
    expect(facts.types).toContain("Product");
    expect(facts.types).toContain("Organization");
    expect(facts.sameAs).toHaveLength(2);
    expect(facts.product.price).toBe("18.00");
    expect(facts.product.availability).toBe("InStock");
    expect(facts.product.identifier).toBe("1234567890128");
  });

  it("counts the images that have no alt rather than the ones that do", () => {
    expect(readFacts(GOOD).images.filter((image) => !image.alt)).toHaveLength(0);
    expect(readFacts(BAD).images.filter((image) => !image.alt)).toHaveLength(2);
  });

  it("notices structured data that does not parse", () => {
    const facts = readFacts(`<script type="application/ld+json">{"@type": "Product",}</script>`);
    expect(facts.brokenJsonLd).toBe(1);
    expect(facts.jsonLd).toHaveLength(0);
  });

  it("reads a date, an author and a first paragraph", () => {
    const facts = readFacts(GOOD);
    expect(facts.dateModified).toBe("2026-11-20");
    expect(facts.author).toBe("Alex Turner");
    expect(facts.firstParagraph.split(/\s+/).length).toBeGreaterThan(20);
  });
});

describe("a page that does everything", () => {
  const report = auditPage({ url: "https://shop.example/product/stoneware-mug.html", html: GOOD, ...GOOD_COMPANIONS });

  it("recognises it as a product page", () => {
    expect(report.kind).toBe("product");
  });

  it("passes every SEO check", () => {
    const seo = report.checks.filter((entry) => entry.group === "seo");
    expect(seo.filter((entry) => entry.verdict === "fail")).toEqual([]);
    expect(seo.length).toBeGreaterThanOrEqual(9);
  });

  it("passes the AEO checks about questions, dates, authors and sources", () => {
    for (const id of ["questions", "dates", "author", "citations", "llms", "structure"]) {
      expect(report.checks.find((entry) => entry.id === id)?.verdict, id).toBe("pass");
    }
  });

  it("passes the GEO checks", () => {
    for (const id of ["ai-crawlers", "readable-without-js", "entity"]) {
      expect(report.checks.find((entry) => entry.id === id)?.verdict, id).toBe("pass");
    }
  });

  it("passes the product checks, and says so with the numbers it found", () => {
    const offer = report.checks.find((entry) => entry.id === "product-offer");
    expect(offer?.verdict).toBe("pass");
    expect(offer?.evidence).toContain("GBP 18.00");
    expect(report.checks.find((entry) => entry.id === "product-rating")?.verdict).toBe("pass");
  });

  it("scores it at 100 and has no fix to offer", () => {
    expect(report.score).toBe(100);
    expect(report.counts.fail).toBe(0);
    expect(report.first).toEqual([]);
  });
});

describe("a page that does nothing", () => {
  const report = auditPage({ url: "https://bad.example/", html: BAD, robots: null, sitemap: null, llms: null });

  it("fails the checks that a blank page cannot pass", () => {
    const failed = report.checks.filter((entry) => entry.verdict === "fail").map((entry) => entry.id);
    for (const id of ["title", "description", "h1", "canonical", "lang", "alt", "jsonld", "og", "questions", "dates", "author", "citations", "readable-without-js", "entity"]) {
      expect(failed, id).toContain(id);
    }
  });

  it("marks what it could not read as unknown, never as a pass", () => {
    for (const id of ["robots", "sitemap", "llms", "ai-crawlers"]) {
      expect(report.checks.find((entry) => entry.id === id)?.verdict, id).toBe("unknown");
    }
  });

  it("says how many it could not decide, in the verdict", () => {
    expect(report.counts.unknown).toBeGreaterThanOrEqual(3);
    expect(report.verdict).toContain("could not be checked");
  });

  it("puts the most expensive fix first", () => {
    expect(report.first.length).toBe(3);
    expect(report.first[0]).toMatch(/title|description|H1/i);
  });
});

describe("the rules that are easy to get wrong", () => {
  it("fails a title that is too short or too long", () => {
    const short = auditPage({ url: "https://a.example/", html: "<html><head><title>Shop</title></head><body></body></html>" });
    expect(short.checks.find((entry) => entry.id === "title")?.verdict).toBe("fail");
    const long = `<title>${"a".repeat(90)}</title>`;
    expect(auditPage({ url: "https://a.example/", html: long }).checks.find((entry) => entry.id === "title")?.verdict).toBe("fail");
  });

  it("fails two H1s, because a page with two has none", () => {
    const report = auditPage({ url: "https://a.example/", html: "<h1>One</h1><h1>Two</h1>" });
    expect(report.checks.find((entry) => entry.id === "h1")?.verdict).toBe("fail");
    expect(report.checks.find((entry) => entry.id === "h1")?.evidence).toContain("2 of them");
  });

  it("fails a rating with no reviews behind it", () => {
    const html = `<script type="application/ld+json">{"@type":"Product","name":"Mug","aggregateRating":{"@type":"AggregateRating","ratingValue":"4.9"}}</script>`;
    const report = auditPage({ url: "https://a.example/", html });
    expect(report.checks.find((entry) => entry.id === "product-rating")?.verdict).toBe("fail");
    expect(report.checks.find((entry) => entry.id === "product-rating")?.fix).toContain("DMCCA");
  });

  it("passes one linked source, and names where it points", () => {
    const html = `<main><h1>Mugs</h1><p>${"word ".repeat(40)}</p><p>See the <a href="https://www.nhs.uk/">NHS</a>.</p></main>`;
    const report = auditPage({ url: "https://a.example/", html });
    const citations = report.checks.find((entry) => entry.id === "citations");
    expect(citations?.verdict).toBe("pass");
    expect(citations?.evidence).toContain("www.nhs.uk");
  });

  it("does not count a footer credit as a source", () => {
    const html = `<main><h1>Mugs</h1><p>${"word ".repeat(40)}</p></main><footer>Built by <a href="https://sitebuildup.co.uk">SiteBuildUp</a></footer>`;
    const report = auditPage({ url: "https://a.example/", html });
    expect(report.checks.find((entry) => entry.id === "citations")?.verdict).toBe("fail");
  });

  it("fails an unmarked-up question, and says the markup is the fix", () => {
    const html = `<h1>Mugs</h1><h2>How big is it?</h2><p>${"word ".repeat(50)}</p>`;
    const report = auditPage({ url: "https://a.example/", html });
    expect(report.checks.find((entry) => entry.id === "questions")?.verdict).toBe("pass");
    expect(report.checks.find((entry) => entry.id === "faq")?.verdict).toBe("fail");
    const markedUp = auditPage({
      url: "https://a.example/",
      html: `<h2>How big is it?</h2><script type="application/ld+json">{"@type":"FAQPage","mainEntity":[]}</script>`,
    });
    expect(markedUp.checks.find((entry) => entry.id === "faq")?.verdict).toBe("pass");
  });

  it("passes a rating that has reviews behind it, and fails a ban on an AI crawler", () => {
    const html = `<script type="application/ld+json">{"@type":"Product","name":"Mug","aggregateRating":{"ratingValue":"4.9","reviewCount":"12"}}</script>`;
    expect(auditPage({ url: "https://a.example/", html }).checks.find((entry) => entry.id === "product-rating")?.verdict).toBe("pass");
    const robots = "User-agent: GPTBot\nDisallow: /\n\nUser-agent: ClaudeBot\nAllow: /\n";
    const report = auditPage({ url: "https://a.example/", html, robots });
    expect(report.checks.find((entry) => entry.id === "ai-crawlers")?.verdict).toBe("fail");
    expect(report.checks.find((entry) => entry.id === "ai-crawlers")?.evidence).toContain("banned: gptbot");
  });

  it("only asks a service page for service things", () => {
    const html = `<script type="application/ld+json">{"@type":"LocalBusiness","name":"A shop","telephone":"+44 20 7946 0000","address":{"streetAddress":"1 Mill Lane","addressLocality":"Leeds"},"areaServed":"Leeds","priceRange":"££"}</script>`;
    const report = auditPage({ url: "https://a.example/", html });
    expect(report.kind).toBe("service");
    expect(report.checks.filter((entry) => entry.group === "product")).toHaveLength(0);
    expect(report.checks.filter((entry) => entry.group === "service").every((entry) => entry.verdict === "pass")).toBe(true);
  });
});

describe("robots.txt, read properly", () => {
  it("spots a blanket ban", () => {
    expect(bansEverything("User-agent: *\nDisallow: /\n")).toBe(true);
    expect(bansEverything("User-agent: *\nAllow: /\n")).toBe(false);
  });

  it("does not mistake a path rule for a ban", () => {
    expect(bansEverything("User-agent: *\nDisallow: /checkout\n")).toBe(false);
  });

  it("names the AI crawlers, and only the ones it banned", () => {
    const policy = aiCrawlerPolicy("User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n");
    expect(policy.named).toEqual(["gptbot", "perplexitybot"]);
    expect(policy.banned).toEqual(["gptbot"]);
  });

  it("is not fooled by comments or Windows line endings", () => {
    const policy = aiCrawlerPolicy("# crawlers\r\nUser-agent: GPTBot # the OpenAI one\r\nAllow: /\r\n\r\nUser-agent: ClaudeBot\r\nAllow: /\r\n");
    expect(policy.named).toEqual(["gptbot", "claudebot"]);
    expect(policy.banned).toEqual([]);
  });
});

describe("the report as text", () => {
  const report = auditPage({ url: "https://bad.example/", html: BAD, robots: null, sitemap: null, llms: null });
  const text = reportText(report, new Date("2026-11-20T09:00:00Z"));

  it("ticks, crosses and questions, so a terminal can be skimmed", () => {
    expect(text).toContain("✗");
    expect(text).toContain("?");
    expect(text).not.toContain("undefined");
  });

  it("carries the date it was run, and the first fix", () => {
    expect(text).toContain("2026-11-20");
    expect(text).toContain("Fix first:");
  });
});
