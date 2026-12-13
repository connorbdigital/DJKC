import { describe, expect, it } from "vitest";
import { FEE_NOTE, orderedOptions, PAYMENT_OPTIONS, paymentLine, paymentsAsMarkdown, setupSteps, VERDICT_LABEL } from "./paymentOptions";
import { seoOf, sweepSeo, SEO_BLIND, seoAsMarkdown } from "./seoParity";

const good = `<!doctype html><html lang="en"><head><title>Wedding DJ hire in Manchester — Kaysie</title>
<meta name="description" content="A wedding DJ in Manchester, with prices from the first page and a reply within a day. Read what a night costs before you ask.">
<link rel="canonical" href="https://kaysie.sitebuildup.co.uk/wedding-dj.html">
<script type="application/ld+json">{"@type":"Service","name":"Wedding DJ","areaServed":"Manchester","priceRange":"££"}</script>
</head><body><header><h1>What does a wedding DJ cost in Manchester?</h1></header>
<main><p>A wedding DJ in Manchester costs between 250 and 450 pounds for a night, depending on the hours and the venue.</p>
<h2>What is included?</h2><p>Sound, lights, and a microphone for the speeches.</p>
<img src="/a.jpg" alt="A DJ booth set up for a wedding">
<a href="/prices.html">Prices</a></main></body></html>`;

const bare = `<!doctype html><html><head></head><body><div>hello</div></body></html>`;

describe("payments — what SiteBuildup can take", () => {
  it("covers the four jobs an agency actually has", () => {
    const ids = PAYMENT_OPTIONS.map((option) => option.id);
    expect(ids).toContain("stripe-checkout");
    expect(ids).toContain("stripe-invoice");
    expect(ids).toContain("stripe-subscription");
    expect(ids).toContain("bank-transfer");
    expect(ids).toContain("gocardless");
  });

  it("says what is already in the code rather than claiming credit", () => {
    const checkout = PAYMENT_OPTIONS.find((option) => option.id === "stripe-checkout")!;
    expect(checkout.wired).toContain("api/deposit.ts");
    expect(checkout.verdict).toBe("live");
    expect(PAYMENT_OPTIONS.filter((option) => option.wired === null).length).toBeGreaterThan(3);
  });

  it("rules buy-now-pay-later out for agency invoices, and says why", () => {
    const klarna = PAYMENT_OPTIONS.find((option) => option.id === "klarna")!;
    expect(klarna.verdict).toBe("no");
    expect(klarna.fits.toLowerCase()).toContain("retail");
  });

  it("never states a fee", () => {
    const text = `${paymentsAsMarkdown()} ${FEE_NOTE} ${PAYMENT_OPTIONS.map((option) => option.feeModel).join(" ")}`;
    expect(text).not.toMatch(/[0-9]+(\.[0-9]+)?\s?%/);
    expect(text).not.toMatch(/£\s?[0-9]/);
  });

  it("orders by what is worth doing, not by alphabet", () => {
    const ordered = orderedOptions();
    expect(ordered[0]!.verdict).toBe("live");
    expect(ordered.at(-1)!.verdict).toBe("no");
  });

  it("turns every option into steps somebody can take", () => {
    const steps = setupSteps();
    expect(steps.length).toBeGreaterThan(4);
    expect(steps.every((step) => step.option.length > 0 && step.step.length > 10)).toBe(true);
  });

  it("counts what is live in one line", () => {
    const line = paymentLine();
    expect(line).toContain("available now");
    expect(line).toContain("Stripe");
  });

  it("labels every verdict", () => {
    for (const option of PAYMENT_OPTIONS) expect(VERDICT_LABEL[option.verdict].length).toBeGreaterThan(3);
    expect(VERDICT_LABEL.no).toContain("agency");
  });
});

describe("seo — the same treatment the answer lane gets", () => {
  it("scores a page that has the tags, and scores it down when they are missing", () => {
    const rich = seoOf("https://kaysie.sitebuildup.co.uk/wedding-dj.html", good);
    const thin = seoOf("https://kaysie.sitebuildup.co.uk/blank.html", bare);
    expect(rich.score).not.toBeNull();
    expect(rich.failed).toBeLessThan(thin.failed);
  });

  it("reads only the search group, not the answer ones", () => {
    const { report } = seoOf("https://kaysie.sitebuildup.co.uk/wedding-dj.html", good);
    const groups = new Set(report.checks.map((check) => check.group));
    expect(groups.size).toBeGreaterThan(1);
    expect(report.checks.some((check) => check.group === "seo")).toBe(true);
  });

  it("ranks worst first and counts the failure that is everywhere", () => {
    const lane = sweepSeo([
      { url: "https://example.test/good", html: good },
      { url: "https://example.test/bare", html: bare },
    ]);
    expect(lane.pages).toHaveLength(2);
    expect(lane.ranked[0]!.url).toBe("https://example.test/bare");
    expect(lane.common.length).toBeGreaterThan(0);
    expect(lane.common[0]!.count).toBeGreaterThanOrEqual(1);
    expect(lane.average).not.toBeNull();
  });

  it("says so rather than scoring zero when there is nothing to read", () => {
    const lane = sweepSeo([]);
    expect(lane.average).toBeNull();
    expect(lane.line).toContain("build first");
  });

  it("names what a page cannot tell you", () => {
    expect(SEO_BLIND.map((entry) => entry.what).join(" ")).toContain("ranks");
    expect(SEO_BLIND.map((entry) => entry.where).join(" ")).toContain("Search Console");
  });

  it("writes the table and the blind spots into the document", () => {
    const markdown = seoAsMarkdown(sweepSeo([{ url: "https://example.test/bare", html: bare }]));
    expect(markdown).toContain("worst first");
    expect(markdown).toContain("What no page can tell us");
    expect(markdown).toContain("example.test/bare");
  });
});
