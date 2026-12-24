import { describe, expect, it } from "vitest";
import {
  BANNED,
  BUSINESS,
  BUNDLES,
  CATALOGUE_COUNTS,
  BLOG_POSTS,
  ROUTES,
  SERVICES,
  UNIT_LABEL,
  businessModule,
  cheapestOneOff,
  kitAsMarkdown,
  kitFiles,
  kitLine,
  kitProblems,
  kitReady,
  legalModule,
  llmsTxt,
  priceLine,
  robotsTxt,
  routesModule,
  sitemapXml,
  websiteFrom,
} from "./sitebuildupKit";

const tiers = SERVICES.reduce((sum, service) => sum + service.tiers.length, 0);

describe("the catalogue, as the site sells it", () => {
  it("is the 15 services and 37 tiers the services page counts", () => {
    expect(SERVICES).toHaveLength(CATALOGUE_COUNTS.services);
    expect(tiers).toBe(CATALOGUE_COUNTS.tiers);
    expect(priceLine()).toContain(`${SERVICES.length} services`);
    expect(priceLine()).toContain(`${tiers} tiers`);
  });

  it("has one id per service, and at least one tier in each", () => {
    expect(new Set(SERVICES.map((service) => service.id)).size).toBe(SERVICES.length);
    for (const service of SERVICES) {
      expect(service.name.trim().length).toBeGreaterThan(2);
      expect(service.tiers.length).toBeGreaterThan(0);
      for (const tier of service.tiers) {
        expect(Number.isInteger(tier.price)).toBe(true);
        expect(tier.price).toBeGreaterThan(0);
        expect(UNIT_LABEL[tier.unit]).toBeTruthy();
        expect(tier.lead.trim().length).toBeGreaterThan(1);
      }
    }
  });

  it("never guesses a page that has not been seen", () => {
    /* Six service pages are linked from the home page; the other seven have no
       confirmed URL, and a guessed one in a sitemap is a 404 with a bow on it. */
    for (const service of SERVICES) {
      if (service.href === null) continue;
      /* Apex, because `BUSINESS.site` is apex: a service page linked from www while
         the sitemap names apex is the same page under two hosts. */
      expect(service.href).toMatch(/^https:\/\/sitebuildup\.co\.uk\/services\/[a-z0-9-]+$/);
    }
    expect(SERVICES.filter((service) => service.href).length).toBe(6);
  });

  it("derives the hero's 'from' number rather than typing it", () => {
    const websites = SERVICES.find((service) => service.id === "web-development")!.tiers.map((tier) => tier.price);
    expect(websiteFrom()).toBe(Math.min(...websites));
    expect(businessModule()).toContain(`WEBSITE_FROM = ${websiteFrom()}`);
    /* The cheapest thing sold at all is a £40 graphic, which is why the hero may
       say "websites from" and not "from". */
    const cheapest = cheapestOneOff();
    expect(cheapest.tier.price).toBeLessThan(websiteFrom());
    /* The cheapest thing in the catalogue is carried as a number, so the formatter
       decides how it is printed and not this test. */
    expect(businessModule()).toContain(`price: ${cheapest.tier.price},`);
  });

  it("keeps the bundle discounts the page states", () => {
    expect(BUNDLES.map((bundle) => bundle.off)).toEqual([10, 15, 25]);
    expect(BUNDLES[0]!.services).toBe(2);
    expect(BUNDLES[1]!.services).toBe(3);
  });
});

describe("every route gets its own head", () => {
  it("has a unique title of sixty characters or fewer", () => {
    const titles = ROUTES.map((entry) => entry.title);
    expect(new Set(titles).size).toBe(titles.length);
    for (const title of titles) expect(title.length).toBeLessThanOrEqual(60);
  });

  it("has a description between 120 and 160 characters", () => {
    for (const entry of ROUTES) {
      expect(entry.description.length).toBeGreaterThanOrEqual(120);
      expect(entry.description.length).toBeLessThanOrEqual(160);
    }
    expect(new Set(ROUTES.map((entry) => entry.description)).size).toBe(ROUTES.length);
  });

  it("starts every path at the root and names a group", () => {
    for (const entry of ROUTES) {
      expect(entry.path.startsWith("/")).toBe(true);
      expect(entry.path.includes(" ")).toBe(false);
      expect(entry.group.trim().length).toBeGreaterThan(2);
    }
    expect(ROUTES[0]!.path).toBe("/");
  });

  it("lists the writing once each, by the slug the site already serves", () => {
    expect(new Set(BLOG_POSTS).size).toBe(BLOG_POSTS.length);
    expect(BLOG_POSTS.length).toBe(32);
    for (const slug of BLOG_POSTS) {
      expect(slug).toMatch(/^[a-z0-9-]+$/);
      /* A post may already be a route (its head was read); if so the sitemap
         must still carry it exactly once — asserted above. */
      expect(ROUTES.some((entry) => entry.path === `/blog/${slug}`)).toBe(
        slug === "seo-guide-uk-2026",
      );
    }
  });

  it("puts only the seen pages in the sitemap", () => {
    const xml = sitemapXml("2026-12-21");
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    for (const entry of ROUTES.filter((route) => route.seen)) {
      expect(xml).toContain(`<loc>${BUSINESS.site}${entry.path}</loc>`);
    }
    /* The URLs, not the tags: `<loc>` twice is two identical strings. */
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((hit) => hit[1]!);
    expect(new Set(locs).size).toBe(locs.length);
    const paths = new Set([
      ...ROUTES.filter((entry) => entry.seen).map((entry) => entry.path),
      ...BLOG_POSTS.map((slug) => `/blog/${slug}`),
    ]);
    expect(locs.length).toBe(paths.size);
    /* The writing is in the sitemap even though its heads are the next pass: a
       sitemap that dropped 32 posts would be a demotion, not a fix. */
    for (const slug of BLOG_POSTS) expect(xml).toContain(`<loc>${BUSINESS.site}/blog/${slug}</loc>`);
    expect(xml).toContain("<lastmod>2026-12-21</lastmod>");
  });
});

describe("the three files a crawler asks for first", () => {
  it("allows the AI crawlers by name and points at the sitemap", () => {
    const robots = robotsTxt();
    for (const bot of ["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) {
      expect(robots).toContain(`User-agent: ${bot}`);
    }
    expect(robots).toContain(`Sitemap: ${BUSINESS.site}/sitemap.xml`);
    expect(robots).toContain("User-agent: *\nAllow: /");
    /* It blocks the two paths that should not be read, and nothing else. */
    const disallows = robots.split("\n").filter((line) => line.startsWith("Disallow:"));
    expect(disallows).toEqual(["Disallow: /api/", "Disallow: /bundle-link/"]);
  });

  it("says who we are, what it costs and where the pages are", () => {
    const llms = llmsTxt();
    expect(llms).toContain(`# ${BUSINESS.name}`);
    expect(llms).toContain(BUSINESS.email);
    expect(llms).toContain(BUSINESS.phone);
    for (const service of SERVICES) expect(llms).toContain(service.name);
    for (const entry of ROUTES.filter((route) => route.seen)) expect(llms).toContain(`${BUSINESS.site}${entry.path}`);
    expect(llms).toContain("Bundle discounts");
  });
});

describe("the handover is checked, not hoped for", () => {
  it("catches every string the audit found", () => {
    const samples: [string, string][] = [
      ["yourcompany.com", "yourcompany"],
      ["[Your Business Address]", "[Your"],
      ["Call 020 7946 0958", "020 7946"],
      ["hello@digital-solutions.uk", "digital-solutions"],
      ["Per starting from", "Per starting from"],
      ["0+ Projects Delivered", "0+"],
      ["Drive Traffic & BoostSales", "BoostSales"],
      ["Your Name Here", "Your Name Here"],
      ["24/7 Support", "24/7 Support"],
    ];
    for (const [sample, expected] of samples) {
      const hit = BANNED.find(({ pattern }) => pattern.test(sample));
      expect(hit, sample).toBeTruthy();
      expect(hit!.why.length).toBeGreaterThan(10);
      expect(hit!.pattern.test(expected)).toBe(true);
    }
  });

  it("finds nothing open in what it writes, now the address is carried", () => {
    /* The address is the last item that was open. It is in the export's own
       business.ts, so the kit carries it rather than asking for it again. */
    expect(kitProblems(kitFiles())).toEqual([]);
    expect(kitReady()).toBe(true);
    expect(kitLine()).toContain("71-75 Shelton Street");
  });

  it("still reports a missing address rather than printing a blank one", () => {
    /* The check has to be able to fail: blank the field and the kit must say so. */
    const before = BUSINESS.address;
    (BUSINESS as { address: string | null }).address = null;
    try {
      const problems = kitProblems(kitFiles());
      expect(problems.some((problem) => problem.includes("no trading address"))).toBe(true);
      expect(kitReady()).toBe(false);
      expect(kitLine()).toContain("not supplied yet");
    } finally {
      (BUSINESS as { address: string | null }).address = before;
    }
  });

  it("reports a duplicate title rather than shipping it", () => {
    /* The check is only worth having if it can fail: a second page claiming the
       home page's title is the mistake a person would not notice. */
    ROUTES.push({ ...ROUTES[0]!, path: "/a-second-home", name: "A second home" });
    try {
      expect(kitProblems(kitFiles()).some((problem) => problem.includes("two pages share a title"))).toBe(true);
    } finally {
      ROUTES.pop();
    }
    expect(kitProblems(kitFiles())).toEqual([]);
  });
});

describe("the files somebody copies", () => {
  it("exports one identity and one price list", () => {
    const module = businessModule();
    expect(module).toContain("export const BUSINESS");
    expect(module).toContain("export const SERVICES");
    expect(module).toContain('address: "71-75 Shelton Street, Covent Garden, London, WC2H 9JQ, United Kingdom"');
    expect(module).toContain("export function footerBlock");
    expect(module).toContain("export function priceLabel");
    for (const service of SERVICES) expect(module).toContain(JSON.stringify(service.name));
    /* No price may appear in the module that is not one of the tiers. */
    for (const price of [...module.matchAll(/price: (\d+)/g)]) {
      expect(SERVICES.some((service) => service.tiers.some((tier) => String(tier.price) === price[1]))).toBe(true);
    }
  });

  it("writes the route table the router reads", () => {
    const module = routesModule();
    for (const entry of ROUTES) {
      expect(module).toContain(JSON.stringify(entry.path));
      expect(module).toContain(JSON.stringify(entry.title));
    }
    expect(module).toContain("export const routeFor");
  });

  it("writes legal pages that are not templates", () => {
    const module = legalModule();
    expect(module).toContain("export const PRIVACY");
    expect(module).toContain("export const TERMS");
    expect(module).toContain("export const COOKIE_PAGE");
    expect(module).toContain("England and Wales");
    expect(module).toContain("Information Commissioner");
    /* The cookies page tells the truth about an empty list instead of pretending. */
    expect(module).toContain("sets no cookies before you ask it to");
    expect(module).not.toContain("[Your");
  });

  it("writes every file the handover promises, and the page about them", () => {
    const files = kitFiles();
    expect(Object.keys(files).sort()).toEqual([
      "llms.txt",
      "robots.txt",
      "sitemap.xml",
      "src/data/business.ts",
      "src/data/legal.ts",
      "src/data/routes.ts",
    ]);
    const markdown = kitAsMarkdown();
    expect(markdown).toContain("# The SiteBuildup kit");
    expect(markdown).toContain("What is still wrong");
    expect(markdown).toContain("Nothing. The kit passes its own checks.");
    for (const service of SERVICES) expect(markdown).toContain(service.name);
  });
});
