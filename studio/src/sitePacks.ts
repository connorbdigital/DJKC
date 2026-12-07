/**
 * Packs for the sites that are already live.
 *
 * A pack in `packs.ts` is a set of processes that install together. This is the
 * other direction: a site that exists, what it already has, what has to be kept
 * current, and — the part worth having — what is wrong with it today. Written as
 * data so the audit can be re-read after the next deploy instead of remembered,
 * and so the space can show it beside the site it is about.
 *
 * The findings for sitebuildup.co.uk were read off the live site on 2026-11-20:
 * its robots.txt, its sitemap, /pricing, /services/website-design and /about.
 * Each one says what was seen, not what is probably true.
 */
import { TODOS } from "./resources";

export type SitePackSeverity = "now" | "next" | "later";

export interface SitePackNeed {
  severity: SitePackSeverity;
  title: string;
  /** What was actually seen. A finding without evidence is an opinion. */
  seen: string;
  /** What to do about it. */
  fix: string;
}

export interface SitePackCadence {
  title: string;
  lines: string[];
  /** How often this should be looked at, in words. */
  when: string;
}

export interface SitePack {
  id: string;
  label: string;
  url: string;
  /** What the property is, in one line. */
  line: string;
  /** Where it stands: what it already has. */
  has: string[];
  /** What has to be kept current, and how often. */
  cadence: SitePackCadence[];
  /** What is wrong now. */
  needs: SitePackNeed[];
  /** What was wrong and is now fixed — proof the audit is being worked, not filed. */
  resolved?: string[];
  /**
   * The note: what this property is meant to be, said plainly, in the voice of
   * somebody who has just read the whole thing. The findings below are a list;
   * this is the paragraph you would actually say out loud.
   */
  note: string[];
  /** If this were started again, in what order would it be built. */
  again: string[];
  /** The one thing to do next. */
  headline: string;
}

/**
 * Where this Studio is deployed — read off its own pack, so the Atlas, the estate
 * files and the sitemap all agree without anybody typing the host twice.
 */
export const STUDIO_PACK_ID = "studio";

export const STUDIO_ORIGIN = "https://studio-connorbdigital.vercel.app";

export const SITE_PACKS: SitePack[] = [
  {
    id: "sitebuildup",
    label: "sitebuildup.co.uk",
    url: "https://www.sitebuildup.co.uk/",
    line: "The agency: 25 pages and 32 posts selling websites, apps, AI and SEO at fixed prices.",
    has: [
      "25 pages in the sitemap, including /pricing, /portfolio, /industries, /comparison and /quote-calculator",
      "32 blog posts, or near enough, from cost guides to case studies",
      "Seven service pages, each with its own package table and calculator",
      "robots.txt that welcomes GPTBot, ClaudeBot, PerplexityBot and Google-Extended by name",
      "Privacy, terms and cookies pages",
    ],
    cadence: [
      {
        title: "The prices",
        when: "Every time a package changes, and once a quarter to check they still agree",
        lines: [
          "One table, one source: the price of a Starter website is £795 or £995 depending on which block of which page you are reading.",
          "Every page that quotes a figure should read it from the same place the quote calculator does.",
        ],
      },
      {
        title: "The proof",
        when: "Monthly, and never with a number you cannot point at",
        lines: [
          "Case studies, testimonials and the counters in the hero: these are the parts that go stale, and the parts a client checks first.",
          "A testimonial needs a name, a business and permission. A stock photograph of a stranger is not a client.",
        ],
      },
      {
        title: "The blog",
        when: "One post a month, plus a pass over the year in the slug each January",
        lines: [
          "Slugs ending -2025 in 2026 read as abandoned; either update the post or retire it to a new address with a redirect.",
          "Every post should end with the one service it is about and a link to that service's page.",
        ],
      },
    ],
    needs: [
      {
        severity: "now",
        title: "The homepage counters say “0+”",
        seen: "The homepage now renders (it did not this morning), and its four counters read “0+ Projects Delivered”, “0% Client Satisfaction”, “0% Average ROI”, “0+ Businesses Served”. The numbers appear lower down as 750+, 98%, 500+ and £2M+, so the top of the page is the only place they are zero.",
        fix: "Put the final number in the HTML and animate from it, never to it: a counter that starts at zero is a page that says zero whenever a script is slow, blocked or not run.",
      },
      {
        severity: "now",
        title: "The services strip still quotes different prices from the pricing page",
        seen: "The homepage services strip says Website Design “From £995”, Mobile Apps “From £3,995”, AI Automation “From £1,495”, E-Commerce “From £1,995”, SEO “From £499”, Business Automation “From £895”. /pricing lists websites from £995, apps from £6,995 and AI from £2,995. The hero says “Fixed prices from £795”, and /services/website-design's own table starts at £795.",
        fix: "One ladder, one file, every block reading from it. Right now a visitor who clicks Services from the homepage sees £3,995 for an app and then £6,995 on the pricing page.",
      },
      {
        severity: "now",
        title: "The claims still disagree with each other",
        seen: "/about says “200+ Projects Completed” and “5+ Years Experience”. The homepage says “750+ UK projects”, “500+ happy clients”, “500+ UK businesses”, “Trusted by 500+ UK businesses”, “4.9/5” from Google (127 reviews), Trustpilot 4.8 (89 reviews) and Clutch 5 (43 reviews).",
        fix: "Three numbers, one source, every page. 200 projects and 750 projects are the same claim told twice, and a client who reads both believes neither.",
      },
      {
        severity: "next",
        title: "Review scores are printed, not loaded",
        seen: "Google 4.9/127, Trustpilot 4.8/89 and Clutch 5/43 are rendered as plain text in the page, with no review widget or link behind them.",
        fix: "Either embed the live widget or link each score to the profile it comes from. A rating a visitor cannot click through to is a rating they have to take on trust, which is the thing the rating was for.",
      },
      {
        severity: "next",
        title: "Still no /llms.txt, and the sitemap still has no lastmod",
        seen: "Re-checked today: /llms.txt returns an error, and sitemap.xml lists URL, changefreq and priority for all 25 pages and 32 posts with no <lastmod> on any of them. robots.txt still advertises the non-www host.",
        fix: "Generate both from the same data: llms.txt and llms-full.txt for the AI crawlers robots.txt already welcomes, and a real <lastmod> per URL so a crawler can tell a rewritten cost guide from a two-year-old one.",
      },
    ],
    resolved: [
      "The homepage used to answer a scripts-off fetch with an empty body and the title “Homepage”. Today it renders, and its title is “SiteBuildUp | Website Design, Mobile Apps & AI Automation for UK Businesses — From £795”.",
    ],
    note: [
      "It is a good site with a hole in the middle of it: the writing is confident, the pricing is genuinely transparent by trade standards, and there are twenty-five pages of real content where most agencies have six and a phone number. The hole is that the same facts are told differently in different rooms — the hero says 500+, the about page says 200+, the services strip says an app starts at £3,995 and the pricing page says £6,995, and the counters at the top of the homepage say zero until a script finishes.",
      "None of that is a design problem. It is a filing problem: the number lives in five components instead of one file, so every component gets it slightly wrong on a different day. Fix the filing and the site becomes what it already claims to be.",
      "The second thing is proof. Three case studies with stock photographs of strangers and invented company names are worth less than one paragraph from one real client with a link to their site — and since the DMCC Act, an invented testimonial is a legal exposure as well as an embarrassing one. The reviews printed on the homepage (Google 4.9, Trustpilot 4.8, Clutch 5) need to open when clicked, or they read as decoration.",
    ],
    again: [
      "One Next.js app, server-rendered, with prices in a single typed file — `pricing.ts` — that every table, calculator, service page and schema block reads from. A test that fails the build if two pages disagree.",
      "Every claim lives in `claims.ts` with a `source` field that cannot be empty: a case study needs a client, a link and a quote; a rating needs a profile URL. A number without a source does not render.",
      "Pages generated from data, not hand-built: services, packages, comparison, quote calculator all derive from the same two files, so a new package is one entry and appears in seven places.",
      "Proof first on the page: one real client above the fold, the packages below it, the calculator last. The current order tells the visitor the price before it tells them anyone has paid it.",
      "llms.txt, llms-full.txt, sitemap with lastmod from git, and robot rules that match what the site actually serves — all emitted by the build, none written by hand.",
    ],
    headline:
      "The homepage is sorted. The price ladder and the counters are what is left — and both are the same bug: a number in three places.",
  },
  {
    id: "kaysie",
    label: "kaysie.sitebuildup.co.uk",
    url: "https://kaysie.sitebuildup.co.uk/",
    line: "The DJ site: house music, live vocals, prices, availability and a deposit.",
    has: [
      "One page that sells, with prices, packages and FAQs",
      "A priced enquiry form with a Stripe deposit",
      "A booking desk and an ICS feed for the dates already taken",
      "Nineteen static pages — prices, shows, coverage, FAQ, about, event types and one per occasion — all with lastmod dates in the sitemap",
      "Static pages generated for search, plus an llms.txt",
    ],
    cadence: [
      {
        title: "The availability",
        when: "Every week in season, and after every booking",
        lines: [
          "The dates on the page must match the calendar feed, or the site books a night that is already taken.",
          "Blocked dates need a reason recorded, not just a flag: a venue hold and a holiday look identical on a page.",
        ],
      },
      {
        title: "The prices",
        when: "Quarterly, and before every season announcement",
        lines: ["The deposit percentage and the package price must move together, or the deposit stops covering the date."],
      },
      {
        title: "The occasion pages",
        when: "Once a season, and whenever a new kind of booking turns up",
        lines: [
          "Each page is a different buyer; a page for a kind of night nobody books is a page to retire.",
          "The menu is generated from `src/pages.ts`, so adding a page adds a link — nothing to remember.",
        ],
      },
    ],
    needs: [
      {
        severity: "now",
        title: "The counters start at zero in the HTML",
        seen: "The live page shows 1058+ club shows, 2203K streams and 864% rebooked — but this repository's Counter component renders `0` first and animates up, so any render without the animation says “0+”. An earlier note of mine read the minus signs in a fetched list as negatives; that was a reading error, and the numbers themselves are fine.",
        fix: "Print the value, animate a copy — done in `src/components/SocialProof.tsx`. The test that would keep it done: render the component and assert the number is in the text before any effect runs.",
      },
      {
        severity: "next",
        title: "The photographs are inside the HTML",
        seen: "The homepage images come back as base64 data URIs — the hero, the deck, the crowd shot — so the document carries the pictures themselves and nothing is cached.",
        fix: "Serve them as files at three widths with lazy loading. Inlined images cannot be cached, cannot be indexed by image search, and cannot be resized for a phone.",
      },
      {
        severity: "later",
        title: "The booking form has no price in its answer",
        seen: "The enquiry is priced from the answers it is given, but the confirmation the visitor sees does not repeat the figure.",
        fix: "Echo the price and the deposit on the confirmation, so the email and the page agree before anyone rings the venue.",
      },
    ],
    resolved: [
      "Nineteen pages with no menu: the header now carries a Pages menu — Book, Money, The act and all seven occasions — generated from `src/pages.ts`, the same list the static pages are written from, so a page cannot be published and unlinked. Verified by `tests/pages.test.ts`; live once this deploys.",
    ],
    note: [
      "The writing here is better than most agency sites and the offer is clear in the first line: a house DJ who sings live, from £650, in the North West, with a reply in 24 hours. The photographs are strong, the prices are consistent, and the sitemap has dates on it — this is the most finished thing in the portfolio.",
      "What it was missing was a way around it: nineteen pages — prices, shows, coverage, FAQ, about, event types and one per occasion — and a header made of a logo and four social links. A promoter who wanted the wedding page had to scroll three screens and hope. The menu that fixes it is now generated from `src/pages.ts`, the same list the pages are written from, which means the fix cannot rot.",
      "Two things are left, and neither is urgent: the photographs are inside the HTML as base64, so nothing is cached or indexable, and the booking confirmation does not repeat the price it quoted.",
    ],
    again: [
      "A `pages.ts` registry that every page, every menu item and every footer link is generated from — done, and now the rule rather than the exception.",
      "A real header: Prices · Shows · Coverage · Questions · About, with the seven occasion pages in a menu. On mobile, a sheet rather than a hamburger that hides the price.",
      "Photographs as files at three widths, lazy-loaded, with alt text that names the venue. Base64 is a decision that costs you every cache.",
      "Counters that print the final number and animate a copy of it, so the no-JS page is still true.",
      "One booking flow that quotes the price back on the confirmation and in the email, from the same pricing table the page uses.",
    ],
    headline:
      "The menu is in. What is left is the pictures out of the HTML and the price on the confirmation.",
  },
  {
    id: "hearth-and-grain",
    label: "Hearth & Grain",
    url: "https://ecommerce-two-psi-13.vercel.app/",
    line: "The shop: 32 homeware products from UK warehouses, priced from the market.",
    has: [
      "32 products with real UK-market pricing and a margin per product",
      "Search, categories, basket and checkout",
      "Lanes for CN, UK, US and EU warehouses",
      "A 10% undercut position, priced openly",
    ],
    cadence: [
      {
        title: "The sourcing",
        when: "Weekly on the lanes, monthly on the suppliers",
        lines: [
          "A product whose lane goes quiet is a product that will take 25 days in December.",
          "Every price needs the warehouse it ships from next to it, or the delivery promise is a guess.",
        ],
      },
      {
        title: "The margins",
        when: "Whenever a supplier price moves, and it moves without notice",
        lines: ["The £135 consignment line decides who collects the VAT: below it the marketplace is the supplier, above it you are the importer."],
      },
    ],
    needs: [
      {
        severity: "next",
        title: "Placeholder images on the homepage",
        seen: "The hero and two category tiles read “placeholder image” in the built shop.",
        fix: "Three real photographs, or no photograph: a placeholder tile says the shop is not finished.",
      },
      {
        severity: "later",
        title: "Delivery promises per product, not per banner",
        seen: "The banner promises free delivery over £40 and UK dispatch; the product pages do not say which warehouse a given item leaves.",
        fix: "Print the warehouse and the expected days on the product, because that is the question the basket asks.",
      },
    ],
    note: [
      "The shop is the most honest build in the estate: 32 products, a warehouse named per product, prices taken from the UK market rather than invented, and a margin that is stated rather than implied. The structure is right.",
      "It is unfinished rather than wrong: three placeholder tiles on the homepage, and a delivery promise that lives in a banner instead of on the product. Both are the same kind of gap — a claim at the top of the page that the page below does not keep.",
    ],
    again: [
      "Product data as the only source: name, warehouse, lead time, cost, price, margin — and the pages generated from it, so a product cannot exist on a grid and not on a page.",
      "Warehouse and delivery days printed on every product card, because that is the question a basket asks and the thing AliExpress cannot answer.",
      "Three real photographs before any new product: a shop with placeholders reads as a template.",
    ],
    headline: "Replace the placeholder images and put a warehouse and a delivery time on every product.",
  },
  {
    id: STUDIO_PACK_ID,
    label: "The Studio",
    url: `${STUDIO_ORIGIN}/`,
    line: "This space: the shelf, the space, the pages, and the agent that drafts the next thing.",
    has: [
      "A 3D Atlas with ten districts and a reader for every page the build writes",
      `The shelf: ${TODOS.length} open todos, what has shipped, and where everything lives`,
      "Seven business templates, written out as real sites",
      "Screenshots of sixteen homepages, taken by a browser in CI",
    ],
    cadence: [
      {
        title: "The shelf",
        when: "Every session, before anything else",
        lines: ["A todo that is not on the shelf does not exist; the shelf is reviewed against the chat, not against memory."],
      },
      {
        title: "The dates",
        when: "On every build",
        lines: ["The Atlas asks git for the date rather than a person, so a page's age cannot be flattered."],
      },
    ],
    needs: [
      {
        severity: "next",
        title: "The screenshot job has a way through the login screen — when the secret exists",
        seen: "Decided: protection stays on and one job gets a bypass secret, because turning it off is a decision made once and never revisited. The code is in `src/previewProtection.ts` and the workflow passes `VERCEL_AUTOMATION_BYPASS_SECRET`; the secret itself is not in the repository yet, so until it is added the job still files nothing rather than a picture of a login screen.",
        fix: "Add `VERCEL_AUTOMATION_BYPASS_SECRET` to the repository secrets (Vercel → project → Settings → Deployment Protection → Protection Bypass for Automation), and the next weekly run photographs the previews instead of reporting a wall.",
      },
    ],
    note: [
      "This is the only thing here that is a tool rather than a site, and it is the one with the most truth in it: 549 tests, dates read from git rather than typed, an audit that quotes what it saw, and a space that can show you a page at the size you can read it. The weakness is the same one every tool has: it grows by addition, and additions accumulate.",
      "The Atlas has ten districts, twenty-four pages, four site packs and a tree, and every one of them arrived as a good idea on a Tuesday. What it has not had is a pass that asks what the shape should be if you knew then what you know now. That is the document next to this note.",
    ],
    again: [
      "Start from the registry, not the renderer: one file that enumerates every artifact with a stable id and a git date, and everything — the space, the pages, the tree, llms.txt, the screenshots — derived from it.",
      "Districts as computed rooms: a room is a query over the registry, not a hand-placed arm, so adding a page adds it to the right room and the right menu.",
      "One rendering strategy from day one: instanced meshes for the stars, DOM only for what is selected. The CSS3D layer was the right call for ten panels and the wrong one for a hundred.",
      "The list view is the product; the 3D space is the map of it. Every feature must work as text before it works as a star.",
    ],
    headline: "Make the Studio reachable: the rest of this is already in the room.",
  },
];

export const SEVERITY_LABEL: Record<SitePackSeverity, string> = {
  now: "Fix now",
  next: "Next",
  later: "Later",
};

/** The findings that are worth doing today, in the order they cost the most. */
export function needsNow(): { pack: SitePack; need: SitePackNeed }[] {
  return SITE_PACKS.flatMap((pack) =>
    pack.needs.filter((need) => need.severity === "now").map((need) => ({ pack, need }))
  );
}
