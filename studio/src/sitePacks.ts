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
  /** The one thing to do next. */
  headline: string;
}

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
      "Static pages generated for search, and a chat widget",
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
    ],
    needs: [
      {
        severity: "now",
        title: "Nineteen pages, and no menu to reach any of them",
        seen: "The sitemap has 19 pages with lastmod dates: /book, /prices, /how-much-does-a-dj-cost, /wedding-dj, /dj-hire-manchester, /shows, /faq, /coverage, /about, /terms, /privacy, /event-types and seven occasion pages. The header on every page is a logo and four social icons — no navigation at all. The occasion pages are only reachable by scrolling to a block halfway down the homepage.",
        fix: "Put the pages in the header: Prices · Shows · Coverage · FAQ · About, and the occasion pages under a short menu. Every page that is worth writing is worth a link.",
      },
      {
        severity: "now",
        title: "The counters read as negative numbers",
        seen: "Fetched with scripts off, the proof counters read “-1058+ Club shows played”, “-2203K Streams on originals”, “-864% Promoters rebook”, “-35 Residencies & takeovers”. The minus sign is the animation's start value leaking into the text.",
        fix: "Same fix as the agency site: the number goes in the HTML, the animation moves a copy. A promoter reading “-864% rebook” is reading a broken page.",
      },
      {
        severity: "next",
        title: "The photographs are inside the HTML",
        seen: "Every image on the homepage comes back as a base64 data URI — the hero, the deck, the crowd shot — so the HTML carries the pictures themselves.",
        fix: "Serve them as files at three widths with lazy loading. Inlined images cannot be cached, cannot be indexed by image search, and cannot be resized for a phone.",
      },
      {
        severity: "later",
        title: "The booking form has no price in its answer",
        seen: "The enquiry is priced from the answers it is given, but the confirmation the visitor sees does not repeat the figure.",
        fix: "Echo the price and the deposit on the confirmation, so the email and the page agree before anyone rings the venue.",
      },
    ],
    headline:
      "Give it a menu: nineteen pages with no way in is the cheapest fix on this list and the one that pays first.",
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
    headline: "Replace the placeholder images and put a warehouse and a delivery time on every product.",
  },
  {
    id: "studio",
    label: "The Studio",
    url: "https://studio-connorbdigital.vercel.app/",
    line: "This space: the shelf, the space, the pages, and the agent that drafts the next thing.",
    has: [
      "A 3D Atlas with ten districts and a reader for every page the build writes",
      "The shelf: 34 todos, what has shipped, and where everything lives",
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
        severity: "now",
        title: "The deployment answers strangers with a login screen",
        seen: "The Studio's Vercel deployment returns Vercel's sign-in page to a headless browser, so neither the screenshot job nor anyone the link is sent to can see it.",
        fix: "Take protection off the production alias, or add a protection-bypass secret for the screenshot job. A space nobody can open is a space nobody reads.",
      },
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
