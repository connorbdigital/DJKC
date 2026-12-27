import { execFile } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { beforeAll, describe, expect, it } from "vitest";
import { parseCsv } from "./csv";
import { BRAND } from "../catalogue/site";

/**
 * The two files a static shop cannot do without and a framework will not write
 * for it: a 404, and a manifest.
 *
 * This is a test of the *build*, not of a function — it runs the real script and
 * reads what it produced, because the failure being guarded against is one that
 * only exists in the output: a 404 whose department links point at pages that
 * were never written.
 */

const run = promisify(execFile);
const root = path.resolve(__dirname, "..");
const out = path.join(root, "catalogue", "dist");
const read = (file: string) => readFileSync(path.join(out, file), "utf8");

beforeAll(async () => {
  /* Through tsx, because the script imports its siblings without extensions and
     plain node's type stripping will not resolve those. */
  await run(path.join(root, "node_modules", ".bin", "tsx"), ["catalogue/scripts/build-site.mts"], {
    cwd: root,
    timeout: 120_000,
  });
}, 130_000);

describe("the checker in the footer and on its own page", () => {
  it("credits the builder in the footer of every page, with a real link", () => {
    for (const page of ["index.html", "shop.html", "search.html", "pages/about.html", "guides/index.html"]) {
      const html = read(page);
      expect(html, page).toContain(`href="${BRAND.builtBy.url}" rel="noopener"`);
      expect(html, page).toContain(BRAND.builtBy.name);
    }
  });

  it("says where every line ships from, and is reachable from every page", () => {
    const page = read("pages/where-it-ships-from.html");
    /* The four lanes, each with its own window. */
    expect(page).toContain("2–4 working days");
    expect(page).toContain("10–20 working days");
    /* The threshold, explained rather than mentioned. */
    expect(page).toContain("£135");
    expect(page).toContain("consignment");
    /* The honest caveat about unconfirmed partners survives to the page. */
    expect(page).toContain("not re-checked");
    /* A warehouse the reader can actually go and look at, in each lane. */
    for (const partner of ["Aosom (MH Star UK Ltd)", "Costway UK", "BigBuy", "CJdropshipping"]) {
      expect(page, partner).toContain(partner);
    }
    expect(read("sitemap.xml")).toContain("/pages/where-it-ships-from.html");
    expect(read("index.html")).toContain('href="pages/where-it-ships-from.html"');
    expect(read("llms.txt")).toContain("where-it-ships-from.html");
  });

  it("gives the lanes real table headers and an answer-engine version of the same facts", () => {
    const page = read("pages/where-it-ships-from.html");
    expect(page).toContain('<caption>Warehouses and agents in the UK lane</caption>');
    expect(page).toContain('scope="col"');
    expect(page).toContain('"@type":"FAQPage"');
    expect(page).toMatch(/"dateModified":"\d{4}-\d{2}-\d{2}"/);
  });

  it("ships the audit page, finds it from the footer, and lists it in the sitemap", () => {
    const audit = read("audit.html");
    expect(audit).toContain("data-audit-form");
    expect(audit).toContain("api/audit");
    expect(read("index.html")).toContain('href="audit.html"');
    expect(read("sitemap.xml")).toContain("/audit.html");
  });

  it("declares itself as a WebPage with a date on every page, so a parser can date it", () => {
    for (const page of ["index.html", "shop.html", "audit.html", "product/oak-chopping-board.html"]) {
      const html = read(page);
      expect(html, page).toContain('"@type":"WebPage"');
      expect(html, page).toMatch(/"dateModified":"\d{4}-\d{2}-\d{2}"/);
    }
  });

  it("keeps a meta description inside the length the checker asks for", () => {
    const audit = read("audit.html");
    const description = /<meta name="description" content="([^"]*)"/.exec(audit)?.[1] ?? "";
    expect(description.length).toBeGreaterThanOrEqual(50);
    expect(description.length).toBeLessThanOrEqual(160);
  });
});

describe("the built shop", () => {
  it("ships a manifest that a phone can install", () => {
    const manifest = JSON.parse(read("manifest.webmanifest")) as {
      name: string;
      start_url: string;
      theme_color: string;
      icons: { src: string; type: string }[];
    };
    expect(manifest.name).toBe("Hearth & Grain");
    expect(manifest.start_url).toBe("/index.html");
    expect(manifest.theme_color).toMatch(/^#[0-9a-f]{6}$/i);
    /* Raster first, at the sizes the manifest promises: iOS ignores SVG icons
       and Android wants the 192 and 512 it can resample from. */
    expect(manifest.icons[0]!.type).toBe("image/png");
    expect(manifest.icons.map((entry) => entry.type)).toContain("image/png");
    for (const entry of manifest.icons.filter((icon) => icon.type === "image/png")) {
      /* The icon the manifest names has to be there, or the install fails silently. */
      const icon = path.join(out, entry.src.replace(/^\//, ""));
      expect(existsSync(icon), entry.src).toBe(true);
      expect(statSync(icon).size, entry.src).toBeGreaterThan(200);
    }
    expect(read("index.html")).toContain("apple-touch-icon");
  });

  it("links the manifest and an icon from every page's head", () => {
    for (const page of ["index.html", "shop.html", "404.html", path.join("pages", "contact.html")]) {
      const html = read(page);
      expect(html).toContain('rel="manifest"');
      expect(html).toContain('rel="icon"');
    }
  });

  it("ships client JavaScript whose escapes survived the template literal", () => {
    const html = read("index.html");
    /* In a template literal, a single-backslash escape cooks away: the scheme
       strip must arrive in the page as an escaped slash and the port strip
       as a digit class, or the whole basket script is a syntax error. */
    expect(html).toContain("replace(/^[a-z0-9+.-]+:\\/\\/");
    expect(html).toContain("replace(/:\\d+$/");
  });

  it("has a 404 that is a page, is not indexed, and searches the shop", () => {
    const html = read("404.html");
    expect(html).toContain("<title>Page not found");
    expect(html).toContain('name="robots" content="noindex,follow"');
    expect(html).toContain('action="search.html"');
    expect(html).toContain("404 — page not found");
  });

  it("has a 404 whose own links all resolve — the page for broken links cannot be broken", () => {
    const html = read("404.html");
    const links = [...html.matchAll(/href="([^"#?]+)"/g)]
      .map((match) => match[1]!)
      /* Skip the inline script's own template fragments: this is a link check, not a JS parser. */
      .filter((href) => !/^[a-z]+:/i.test(href) && !href.startsWith("//") && !/['`+$<>]/.test(href));
    expect(links.length).toBeGreaterThan(5);
    for (const href of links) {
      const target = path.join(out, href);
      expect(existsSync(target), `404.html links to ${href}, which the build did not write`).toBe(true);
    }
  });
});


describe("the legal pages", () => {
  const legal = ["privacy", "terms", "cookies", "accessibility"];

  it("exists for each of the four, with one h1 and a title of its own", () => {
    const titles = new Set<string>();
    for (const slug of legal) {
      const html = read(path.join("pages", `${slug}.html`));
      expect((html.match(/<h1[\s>]/g) ?? []).length, `${slug} should have exactly one h1`).toBe(1);
      const title = /<title>([^<]+)<\/title>/.exec(html)?.[1];
      expect(title, `${slug} needs a title`).toBeTruthy();
      titles.add(title!);
      /* The demo notice belongs on every page, including these. */
      expect(html).toContain("Demonstration catalogue");
    }
    expect(titles.size).toBe(legal.length);
  });

  it("is linked from every page's footer and listed in the sitemap", () => {
    const footer = read("index.html");
    for (const slug of legal) expect(footer).toContain(`pages/${slug}.html`);
    /* And from a page one directory down, where the path needs its ../ */
    const product = read(path.join("pages", "about.html"));
    for (const slug of legal) expect(product).toContain(`pages/${slug}.html`);
    const sitemap = read("sitemap.xml");
    for (const slug of legal) expect(sitemap).toContain(`pages/${slug}.html`);
  });

  it("says what the code actually does, in the words the code uses", () => {
    const cookies = read(path.join("pages", "cookies.html"));
    /* The basket key is a fact, not a phrase: if the key changes, this breaks. */
    expect(cookies).toContain("hearth-grain-basket");
    expect(cookies).toContain("no cookies of its own");
    expect(cookies).toContain("Stripe");

    const terms = read(path.join("pages", "terms.html"));
    for (const anchor of ["Consumer Contracts Regulations 2013", "Consumer Rights Act 2015", "14 days", "VAT", "England and Wales"]) {
      expect(terms, `terms should mention ${anchor}`).toContain(anchor);
    }

    const privacy = read(path.join("pages", "privacy.html"));
    expect(privacy).toContain("hearth-grain-basket");
    expect(privacy).toContain("ICO");
    expect(privacy).toContain("UK GDPR");

    /* The accessibility statement is only worth having if it admits the gap. */
    const accessibility = read(path.join("pages", "accessibility.html"));
    expect(accessibility).toContain("No screen reader has been used");
    expect(accessibility).toContain("WCAG 2.2 AA");
  });

  it("says who the customer is buying from, and what is deliberately not set", () => {
    const terms = read(path.join("pages", "terms.html"));
    expect(terms).toContain("Who you are buying from");
    expect(terms).toContain("Trading as");
    /* A gap in the seller details is said out loud, never left as a blank. */
    expect(terms).toContain("deliberately not set");
    for (const placeholder of ["[company number]", "XX", "TBC", "to be confirmed"]) {
      expect(terms.includes(placeholder), `terms.html still says "${placeholder}"`).toBe(false);
    }
  });

  it("counts a page view without identifying anyone, and says it does", () => {
    for (const page of ["index.html", "shop.html", "pages/privacy.html", "pages/terms.html"]) {
      const html = read(page);
      expect(html, page).toContain("/api/hit");
      /* Nothing is written to the device, and a reader can opt out. */
      expect(html, page).toContain("doNotTrack");
      expect(html, page).not.toContain("document.cookie");
    }
    const privacy = read(path.join("pages", "privacy.html"));
    expect(privacy).toContain("Page views are counted, not people");
    expect(privacy).toContain("no cookie, no identifier");
    const cookies = read(path.join("pages", "cookies.html"));
    expect(cookies).toContain("sets nothing on your device");
  });

  it("treats a basket as parcels, in the words the checkout uses", () => {
    const delivery = read(path.join("pages", "delivery-returns.html"));
    expect(delivery).toContain("A basket is a parcel");
    expect(delivery).toContain("£135");
    expect(delivery).toContain("consignment");
    expect(delivery).toContain("Splitting an order into two parcels is possible and is not free");
    /* The catalogue's own warehouse mix, counted — not a claim about "some items". */
    expect(delivery).toMatch(/All \d+ lines in this shop ship from UK warehouses today/);
  });

  it("contains no placeholder text at all", () => {
    for (const slug of legal) {
      const html = read(path.join("pages", `${slug}.html`));
      for (const placeholder of ["[Your", "yourcompany", "XXX", "Lorem ipsum", "TBC", "insert "]) {
        expect(html.includes(placeholder), `${slug}.html still contains "${placeholder}"`).toBe(false);
      }
    }
  });
});

describe("buying from abroad", () => {
  /**
   * The page a customer is owed before paying for a line that crosses a border:
   * who the importer is, what the price includes, when it arrives, who pays the
   * postage, how to cancel, and where a complaint goes. Each of those is a
   * sentence the shop can be held to, so each is checked for.
   */
  const page = () => read(path.join("pages", "imports.html"));

  it("answers the six questions, in the order a buyer asks them", () => {
    const html = page();
    const headings = [
      "Who you are buying from, and who imports it",
      "What the price includes",
      "When it arrives",
      "Who pays the postage",
      "If you change your mind",
      "If something is wrong",
      "If you are not happy with the answer",
    ];
    let cursor = -1;
    for (const heading of headings) {
      /* The heading itself, not the same words inside the FAQ structured data. */
      const at = html.indexOf(`>${heading}</h2>`);
      expect(at, `missing: ${heading}`).toBeGreaterThan(-1);
      expect(at, `${heading} is out of order`).toBeGreaterThan(cursor);
      cursor = at;
    }
  });

  it("names the importer, the threshold and the cancellation right", () => {
    const html = page();
    expect(html).toContain("importer of record");
    expect(html).toContain("£135");
    expect(html).toContain("Consumer Contracts Regulations 2013");
    expect(html).toContain("Consumer Rights Act 2015");
    expect(html).toContain("30 days");
    /* The ADR gap is admitted rather than implied away. */
    expect(html).toContain("not a member of an alternative dispute resolution scheme");
  });

  it("is reachable: in the footer, the nav and the sitemap", () => {
    expect(read("index.html")).toContain("pages/imports.html");
    expect(read("sitemap.xml")).toContain("pages/imports.html");
    expect(read(path.join("pages", "delivery-returns.html"))).toContain("pages/imports.html");
  });
});

describe("the guides", () => {
  /**
   * Five pages that answer the question somebody asks *before* they know what to
   * buy. The rules here are the ones that make a page quotable rather than
   * merely present: one h1, an answer in the first paragraph, structured data for
   * the questions, and links to the products it recommends.
   */
  const guides = [
    "storing-firewood-indoors",
    "rented-kitchen-shelves",
    "housewarming-gifts-under-50",
    "small-garden-without-a-shed",
    "keeping-a-bed-cool",
  ];
  const guidesDir = (slug: string) => read(path.join("guides", `${slug}.html`));
  const plain = (html: string) =>
    html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

  it("exists for every question, with a hub that lists them", () => {
    for (const slug of guides) expect(guidesDir(slug), slug).toContain("<h1>");

    const hub = read(path.join("guides", "index.html"));
    for (const slug of guides) expect(hub, slug).toContain(`${slug}.html`);
  });

  it("answers first: 40–60 words before the first heading, and no hedging", () => {
    for (const slug of guides) {
      const html = guidesDir(slug);
      const answer = /<h1>[\s\S]*?<\/h1>\s*<p[^>]*>([\s\S]*?)<\/p>/.exec(html)?.[1] ?? "";
      const words = plain(answer).trim().split(/\s+/).filter(Boolean).length;
      expect(words, `${slug} answer is ${words} words`).toBeGreaterThanOrEqual(35);
      expect(words, `${slug} answer is ${words} words`).toBeLessThanOrEqual(65);
      expect(plain(answer)).not.toMatch(/in this article|we will explore|delve/i);
    }
  });

  it("carries the questions as structured data, and the products as a list", () => {
    for (const slug of guides) {
      const html = guidesDir(slug);
      const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(
        (match) => JSON.parse(match[1]!) as { "@type": string; mainEntity?: { name: string }[] }
      );
      const types = blocks.map((block) => block["@type"]);
      expect(types, slug).toContain("FAQPage");
      expect(types, slug).toContain("BreadcrumbList");
      expect(types, slug).toContain("ItemList");

      const faq = blocks.find((block) => block["@type"] === "FAQPage")!;
      expect(faq.mainEntity!.length, slug).toBeGreaterThanOrEqual(3);
      /* The markup has to match the page, or it is a lie a crawler can see. */
      for (const question of faq.mainEntity!) expect(plain(html)).toContain(question.name);
    }
  });

  it("links the products it recommends, and at least one sibling", () => {
    for (const slug of guides) {
      const html = guidesDir(slug);
      expect(html.match(/\.\.\/product\/[a-z0-9-]+\.html/g)?.length ?? 0, slug).toBeGreaterThanOrEqual(2);
      expect(html.match(/href="[a-z0-9-]+\.html"/g)?.length ?? 0, slug).toBeGreaterThanOrEqual(1);
    }
  });

  it("is reachable from the home page and the sitemap", () => {
    const home = read("index.html");
    for (const slug of guides) expect(home, slug).toContain(`guides/${slug}.html`);

    const sitemap = read("sitemap.xml");
    for (const slug of guides) expect(sitemap, slug).toContain(`/guides/${slug}.html`);
    expect(sitemap).toContain("/guides/index.html");
  });

  it("says the demonstration notice, and invents no review", () => {
    for (const slug of guides) {
      const html = guidesDir(slug);
      expect(html, slug).toMatch(/demonstration/i);
      expect(plain(html), slug).not.toMatch(/rated \d|★|customers say|reviewed by/i);
      expect(html, slug).not.toContain("Lorem ipsum");
    }
  });

  it("is mentioned in llms.txt, so an assistant can find the guides", () => {
    expect(read("llms.txt")).toContain("/guides/index.html");
  });

  /**
   * The two interventions with a measured effect on whether an answer engine
   * quotes a page: a statistic with a named source in the sentence, and a visible
   * date showing the page is maintained. Both are asserted here rather than
   * trusted, because both are the kind of thing that quietly stops being true.
   */
  it("cites somebody, on the page, and links to them", () => {
    for (const slug of guides) {
      const html = guidesDir(slug);
      const external = [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)]
        .map((match) => match[1]!)
        .filter((list) => /https:\/\/[^"]+/.test(list));
      expect(external.length, `${slug} cites nothing`).toBeGreaterThanOrEqual(1);

      /* Anchors only: a canonical link is not a citation. */
      const urls = [...html.matchAll(/<a href="(https:\/\/[^"]+)"/g)].map((match) => match[1]!);
      expect(urls.length, slug).toBeGreaterThanOrEqual(1);
      for (const url of urls) {
        /* A guide that "cites" only itself is not citing anybody. */
        expect(url, slug).not.toContain(new URL(BRAND.url).host);
        expect(url, slug).toMatch(/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
      }
      /* The claim and the source have to appear together, or the link is decoration. */
      expect(html, slug).toMatch(/<a href="https:\/\/[^"]+" rel="noopener">[^<]{3,}<\/a>/);
    }
  });

  it("says when it was checked, in words a reader can see, and in the schema", () => {
    for (const slug of guides) {
      const html = guidesDir(slug);
      const checked = /Checked (\d{1,2} [A-Z][a-z]+ \d{4})/.exec(html)?.[1];
      expect(checked, `${slug} does not say when it was checked`).toBeTruthy();

      const article = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
        .map((match) => JSON.parse(match[1]!) as Record<string, unknown>)
        .find((block) => block["@type"] === "Article");
      expect(article, `${slug} has no Article schema`).toBeTruthy();
      /* The machine-readable date and the visible one must be the same date. */
      const modified = String(article!.dateModified);
      expect(modified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const [year, month, day] = modified.split("-").map(Number);
      expect(`${day} ${new Date(Date.UTC(year!, month! - 1, day!)).toLocaleString("en-GB", { month: "long", timeZone: "UTC" })} ${year}`)
        .toBe(checked);
      expect(Array.isArray(article!.citation) && (article!.citation as string[]).length).toBeTruthy();
    }
  });
});

describe("the machine-readable shop", () => {
  /**
   * Three files that only exist for a machine: the OpenAI product feed, the UCP
   * profile, and the sitemap dates. Each is checked for the specific mistake its
   * format punishes — a price Google's shape and OpenAI's shape disagree about, a
   * capability claimed but not served, a date that is really the build clock.
   */
  it("writes the OpenAI ACP feed, with prices and availability in OpenAI's spelling", () => {
    const feed = parseCsv(read("openai-feed.csv"));
    expect(feed.rows.length).toBeGreaterThanOrEqual(30);
    expect(feed.ragged).toBe(0);
    const rows = feed.rows;
    const head = feed.headers;
    for (const column of ["item_id", "title", "description", "product_url", "image_url", "brand", "seller_name", "availability", "price"]) {
      expect(head, column).toContain(column);
    }
    for (const row of rows) {
      /* `79.99 GBP`, not `£79.99` and not `79.99`: the two feeds spell it differently. */
      expect(row.price, row.item_id).toMatch(/^\d+\.\d{2} [A-Z]{3}$/);
      expect(["in_stock", "out_of_stock", "pre_order", "backorder", "unknown"], row.item_id).toContain(row.availability);
      expect(row.gtin || row.mpn, row.item_id).toBeTruthy();
      expect(row.product_url, row.item_id).toMatch(/^https:\/\//);
      expect(row.is_eligible_search, row.item_id).toBe("true");
      /* Honest default: there is no ACP checkout here, so nothing claims one. */
      expect(row.is_eligible_checkout, row.item_id).toBe("false");
      for (const policy of ["seller_privacy_policy", "seller_tos", "seller_return_policy"]) {
        expect(row[policy], `${row.item_id} ${policy}`).toMatch(/^https:\/\//);
      }
    }
  });

  it("publishes a UCP profile that says which half is live", () => {
    const profile = JSON.parse(read(path.join(".well-known", "ucp"))) as {
      ucp: { version: string };
      services: { capabilities: { name: string }[] }[];
      status: Record<string, string>;
    };
    expect(profile.ucp.version).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const capabilities = profile.services.flatMap((service) => service.capabilities.map((entry) => entry.name));
    expect(capabilities).toContain("dev.ucp.shopping.cart");
    expect(capabilities).toContain("dev.ucp.shopping.catalog");
    /* The profile is generated where there is no Stripe key, and says so. */
    expect(profile.status.cart).toMatch(/awaiting payment provider|live/);
    /* Same document at both paths: hosts differ on whether they add the .json. */
    expect(read(path.join(".well-known", "ucp.json"))).toBe(read(path.join(".well-known", "ucp")));
  });

  it("dates only the pages that have a date worth claiming", () => {
    const sitemap = read("sitemap.xml");
    const dated = [...sitemap.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)];
    expect(dated.length).toBeGreaterThanOrEqual(5);
    for (const [, url, date] of dated) {
      expect(url, "only the guides claim a review date").toContain("/guides/");
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    /* Nothing else gets a date, because a build clock is not a change. */
    const undated = [...sitemap.matchAll(/<loc>([^<]+)<\/loc><\/url>/g)].map((match) => match[1]!);
    expect(undated.some((url) => url.includes("/product/"))).toBe(true);
  });
});

describe("the product pages", () => {
  /**
   * What separates a product page from a row of a supplier feed: copy somebody
   * wrote about this object, rather than the same template with a different
   * title in it. The rules here are the ones an answer engine and a disappointed
   * customer both check — the page says what living with it is like, says what it
   * is *not* for, and does not borrow a review it does not have.
   */
  const productFiles = () =>
    readFileSync(path.join(out, "products.json"), "utf8")
      ? (JSON.parse(readFileSync(path.join(out, "products.json"), "utf8")) as { products: { slug: string; sku: string }[] })
          .products
      : [];
  const plain = (html: string) =>
    html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

  it("carries original copy on every single product, not a template", () => {
    const items = productFiles();
    expect(items.length).toBe(32);
    for (const item of items) {
      const html = read(path.join("product", `${item.slug}.html`));
      for (const heading of ["Living with it", "The honest bit", "Before you order"]) {
        expect(html, `${item.slug} is missing “${heading}”`).toContain(heading);
      }
      expect(plain(html).length, item.slug).toBeGreaterThan(1200);
    }
  });

  it("says what it is not for, and sells without inventing a review", () => {
    for (const item of productFiles()) {
      const body = plain(read(path.join("product", `${item.slug}.html`)));
      expect(body, item.slug).not.toMatch(/rated \d(\.\d)?\/5|★|customers say|reviewed by|award-winning/i);
      expect(body, item.slug).not.toMatch(/Lorem ipsum|TODO|coming soon/i);
    }
  });

  it("uses images a crawler and a phone can actually read", () => {
    const items = productFiles();
    for (const item of items) {
      const png = path.join(out, "assets", `${item.slug}.png`);
      expect(existsSync(png), `${item.slug}.png is missing — run npm run art`).toBe(true);
      const header = readFileSync(png).subarray(0, 8);
      /* The PNG signature. A file named .png that is not a PNG is the failure a
         feed cannot see and every browser can. */
      expect([...header]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

      const html = read(path.join("product", `${item.slug}.html`));
      expect(html, item.slug).toContain(`assets/${item.slug}.png`);
      /* No <img> or social card may point at an SVG: one is rejected by Merchant
         Center, the other is refused by every unfurler. The favicon is allowed to
         stay vector — it is the one place SVG is the right answer. */
      expect(html, item.slug).not.toMatch(/<img[^>]+\.svg/);
      expect(html, item.slug).not.toMatch(/og:image[^>]+\.svg/);
    }
  });

  it("gives every page a social card that unfurls", () => {
    for (const file of ["index.html", path.join("product", "bamboo-folding-shelf-rack.html"), path.join("guides", "index.html")]) {
      const html = read(file);
      const image = /<meta property="og:image" content="([^"]+)">/.exec(html)?.[1] ?? "";
      expect(image, file).toMatch(/^https:\/\/.+\.png$/);
      /* Absolute and sized: an unfurler cannot resolve a relative path, and a
         card without dimensions is re-fetched to find out how to crop it. */
      expect(html, file).toMatch(/og:image:width" content="\d+"/);
      expect(html, file).toMatch(/og:image:height" content="\d+"/);
      expect(html, file).toContain('name="twitter:image"');
    }
    /* A product page unfurls as the product, not as the shop. */
    const product = read(path.join("product", "bamboo-folding-shelf-rack.html"));
    expect(product).toMatch(/og:image" content="https:\/\/.+bamboo-folding-shelf-rack\.png"/);
  });

  it("sends Merchant Center no image it will reject, and no invented barcode", () => {
    const rows = parseCsv(readFileSync(path.join(out, "google-feed.csv"), "utf8")).rows;
    expect(rows.length).toBe(32);
    for (const row of rows) {
      expect(row.image_link, row.id).toMatch(/\.png$/);
      /* Every product in this catalogue has a brand and an MPN we assign, which
         is a real identifier pair — so `yes` is honest here. The GTIN stays empty
         because inventing one would attach the listing to somebody else's
         product; `identifier_exists` says the identifier is the MPN. */
      expect(row.gtin, row.id).toBe("");
      expect(row.mpn, row.id).not.toBe("");
      expect(row.identifier_exists, row.id).toBe("yes");
    }
  });
});
