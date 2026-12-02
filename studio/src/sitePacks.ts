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
        title: "The homepage has no title and no HTML",
        seen: "Fetching https://www.sitebuildup.co.uk/ with scripts off returns an empty body and the title “Homepage”. Every other page fetched fine: /pricing, /about and /services/website-design all came back with real content and real titles.",
        fix: "Server-render the homepage like the inner pages, and give it a title such as “Website design from £995 | SiteBuildUp”. This is the page that matters most and the only one that answers a crawler with nothing.",
      },
      {
        severity: "now",
        title: "The same website is £795, £995, £1,995 and £2,495",
        seen: "On /services/website-design alone: the package tabs say Starter £795 and Business £1,995; the “Website Design Pricing” table below says £795 / £2.5k / £6.0k; the calculator says “From £995”; /pricing says £995 / £2,495 / £5,995. The page title says “From £795”.",
        fix: "Pick one ladder and put it in one file. A visitor who reads two blocks on one page sees two prices, and a price that changes when you look away is the fastest way to lose a £2,495 sale.",
      },
      {
        severity: "now",
        title: "The counters disagree with each other",
        seen: "/about says 200+ projects completed, 5+ years and 98% satisfaction. /services/website-design says 500+ websites built, 14 days average delivery, 340% average ROI. The founder's own bio says 15+ years.",
        fix: "One set of numbers, three of them at most, used everywhere. 200 projects and 500 websites cannot both be true.",
      },
      {
        severity: "next",
        title: "Case studies that read as invented",
        seen: "Three case studies on /services/website-design — TechStart Solutions, Green Garden Centre, Elite Personal Training — with Unsplash stock photographs, named quotes and figures such as £2.3M additional revenue.",
        fix: "Either use real clients with their permission, or label them plainly as illustrative examples. Under the DMCC Act 2024 a fake review or testimonial is a banned practice, not a marketing style, and an agency selling trust cannot afford one.",
      },
      {
        severity: "next",
        title: "AI crawlers are welcomed to a site they cannot read",
        seen: "robots.txt names GPTBot, ClaudeBot, PerplexityBot, Google-Extended and Applebot-Extended and allows them all. There is no /llms.txt (it 404s), and the homepage renders nothing without JavaScript.",
        fix: "Publish /llms.txt and /llms-full.txt from the same data as the sitemap, and serve the pages as HTML. Welcoming a crawler and then handing it an empty page is worse than not welcoming it: it spends the crawler's budget to learn nothing.",
      },
      {
        severity: "next",
        title: "The sitemap has no lastmod and points at the wrong host",
        seen: "sitemap.xml lists URL, changefreq and priority only — no <lastmod> on any of the 25 pages or 32 posts. robots.txt advertises https://sitebuildup.co.uk/sitemap.xml while every page canonicalises to https://www.sitebuildup.co.uk.",
        fix: "Emit <lastmod> from the same dates the Studio already reads out of git, and use the www host in robots.txt so the sitemap and the canonical agree.",
      },
      {
        severity: "later",
        title: "/about and /team are the same page twice",
        seen: "Both are in the sitemap, and the team — James, Sarah, David, Emily — is already on /about.",
        fix: "Keep one. Two pages for one team split the link equity and give a visitor two versions of the same claim to compare.",
      },
    ],
    headline:
      "Server-render the homepage and settle the price ladder: the rest of the audit is tidying around those two.",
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
        severity: "next",
        title: "No picture of the room it plays to",
        seen: "The site is selling a night out and shows the artist, not the night. There is no gallery of a set, and no room capacity or setup note.",
        fix: "Six photographs from six real nights, with the venue named, would sell the booking better than another paragraph.",
      },
      {
        severity: "later",
        title: "The chat widget answers before the page is read",
        seen: "The chat opens with “Chat to book your date — from £650” over the hero, where the hero is already the offer.",
        fix: "Hold the prompt until the visitor has scrolled past the price, or start it as a quiet button.",
      },
    ],
    headline: "Keep the diary and the price in step, and add six photographs of real nights.",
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
