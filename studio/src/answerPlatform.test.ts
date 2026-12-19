import { describe, expect, it } from "vitest";
import { answerAudit } from "./aeoGeo";
import {
  PLATFORM_SITES,
  planAsMarkdown,
  planFor,
  platformLine,
  siteById,
  snapshotName,
  tabHashFor,
} from "./answerPlatform";
import { SITE_PACKS } from "./sitePacks";

const URL_ = "https://kaysie.sitebuildup.co.uk/";

const thin = `<!doctype html><html><head><title>Kaysie — a wedding DJ in Leeds</title></head><body><h1>Kaysie</h1><p>Welcome to the site. We are a DJ.</p></body></html>`;

const good = `<!doctype html><html lang="en-GB"><head><title>A wedding DJ in Leeds — Kaysie</title>
<script type="application/ld+json">{"@context":"https://schema.org","@type":["LocalBusiness","FAQPage"],"author":{"@type":"Person","name":"Kaysie"}}</script></head>
<body><h1>Wedding DJ in Leeds</h1>
<p>Kaysie is a wedding DJ based in Leeds, playing weddings across Yorkshire for eight years. A full evening costs £495 for up to eight hours, including travel within 30 miles and a planning call two weeks before the day.</p>
<h2>How much does a wedding DJ cost in Leeds?</h2>
<p>A wedding DJ in Leeds usually costs between £350 and £700. Our own price is £495 for a full evening of up to eight hours, and £300 for a shorter afternoon set covering the ceremony.</p>
<p>Call 0113 496 0123 or email hello@kaysie.example. The diary is open for Saturday 14 March 2026.</p>
<a href="https://www.hse.gov.uk/event-safety/">Event safety guidance</a>
<a href="https://www.gov.uk/marriage-ceremonies">Ceremony rules</a></body></html>`;

describe("the three sites", () => {
  it("names the three properties, each with a real https address", () => {
    expect(PLATFORM_SITES.map((site) => site.id)).toEqual(["djkc", "sitebuildup", "ecommerce"]);
    for (const site of PLATFORM_SITES) {
      expect(site.url.startsWith("https://")).toBe(true);
      expect(site.pages.length).toBeGreaterThan(0);
      for (const page of site.pages) {
        expect(page.url.startsWith("https://"), page.label).toBe(true);
        expect(page.why.length, page.label).toBeGreaterThan(10);
      }
    }
  });

  it("points at a pack that exists, so the site cannot be described twice and disagree", () => {
    for (const site of PLATFORM_SITES) {
      const pack = SITE_PACKS.find((entry) => entry.id === site.packId);
      expect(pack, site.id).toBeDefined();
      expect(pack!.url.startsWith("https://")).toBe(true);
    }
  });

  it("says why the two engines matter to that trade rather than to pages in general", () => {
    const dj = siteById("djkc")!;
    expect(dj.soWhat.toLowerCase()).toContain("dj");
    const shop = siteById("ecommerce")!;
    expect(shop.soWhat.toLowerCase()).toMatch(/delivery|stock|shop/);
    for (const site of PLATFORM_SITES) expect(site.soWhat.length).toBeGreaterThan(80);
  });

  it("answers by id, and gives null for a site it does not have", () => {
    expect(siteById("sitebuildup")?.label).toContain("SiteBuildup");
    expect(siteById("nope")).toBeNull();
  });

  it("has a link for each site, and a saved-copy folder", () => {
    for (const site of PLATFORM_SITES) {
      expect(tabHashFor(site.id)).toBe(`#tab=answers&site=${site.id}`);
      expect(site.snapshotDir.startsWith("snapshots/")).toBe(true);
    }
  });
});

describe("where a saved copy goes", () => {
  it("names a page by its path, so two pages cannot overwrite each other", () => {
    expect(snapshotName("https://kaysie.sitebuildup.co.uk/")).toBe("index.html");
    expect(snapshotName("https://kaysie.sitebuildup.co.uk/prices.html")).toBe("prices.html");
    expect(snapshotName("https://www.sitebuildup.co.uk/services/website-design")).toBe("services-website-design.html");
  });

  it("does not throw on rubbish", () => {
    expect(snapshotName("not a url")).toBe("page.html");
  });
});

describe("the plan for one site", () => {
  it("starts with the blocking work, then the answer engine, then the facts", () => {
    const site = siteById("djkc")!;
    const plan = planFor(answerAudit({ url: URL_, html: thin }), site);
    expect(plan[0]!.state).toBe("now");
    expect(plan[0]!.order).toBe(1);
    const firstNext = plan.findIndex((step) => step.state === "next");
    expect(firstNext).toBeGreaterThan(-1);
    expect(plan.slice(0, firstNext).every((step) => step.state === "now")).toBe(true);
  });

  it("numbers the steps without gaps", () => {
    const plan = planFor(answerAudit({ url: URL_, html: thin }), siteById("sitebuildup")!);
    expect(plan.map((step) => step.order)).toEqual(plan.map((_, index) => index + 1));
  });

  it("takes the site's name out of the title, since the page is already about it", () => {
    const plan = planFor(answerAudit({ url: URL_, html: thin }), siteById("djkc")!);
    expect(plan.every((step) => !step.title.startsWith("djkc: "))).toBe(true);
  });

  it("has less to do when the page already answers", () => {
    const site = siteById("djkc")!;
    const thinPlan = planFor(answerAudit({ url: URL_, html: thin }), site);
    const goodPlan = planFor(answerAudit({ url: URL_, html: good }), site);
    expect(goodPlan.length).toBeLessThan(thinPlan.length);
  });

  it("writes the plan as a brief with the site's own address and reason", () => {
    const site = siteById("djkc")!;
    const markdown = planAsMarkdown(planFor(answerAudit({ url: URL_, html: thin }), site), site, answerAudit({ url: URL_, html: thin }));
    expect(markdown).toContain("# DJKC — the artist site — AEO and GEO");
    expect(markdown).toContain(site.url);
    expect(markdown).toContain("## 1.");
    expect(markdown).toContain("## Pages this was read from");
  });
});

describe("the one line above the platform", () => {
  it("says nothing has been read rather than implying it is fine", () => {
    expect(platformLine(PLATFORM_SITES.map((site) => ({ site, score: null })))).toContain("No site has been read");
  });

  it("counts what needs work, and says the unread ones are unread", () => {
    const line = platformLine([
      { site: PLATFORM_SITES[0]!, score: { aeo: 10, geo: 5 } },
      { site: PLATFORM_SITES[1]!, score: null },
      { site: PLATFORM_SITES[2]!, score: { aeo: 90, geo: 80 } },
    ]);
    expect(line).toContain("2 of 3 sites read");
    expect(line).toContain("1 needing work");
    expect(line).toContain("unread, not fine");
  });
});
