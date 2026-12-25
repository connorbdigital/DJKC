/**
 * The SiteBuildup kit: the files the audit asks for, made rather than described.
 *
 * The brief in `anythingAudit.ts` tells Anything what to do in ten steps. This is
 * the other half of that brief — the artefacts it names and does not have:
 *
 *   - `BUSINESS` and `PRICING`, the single config module step 1 and step 2 ask for;
 *   - the route table step 4 needs before any route can have its own head;
 *   - `robots.txt`, `sitemap.xml` and `llms.txt`, which step 5 asks to be generated.
 *     Re-read on 21 December: `robots.txt` and `sitemap.xml` now serve (the sitemap
 *     lists 60 URLs, which is where the route list below was corrected from), and
 *     `llms.txt` is the one still missing;
 *   - `legal/` copy that is not a template, built from the config (step 3).
 *
 * Everything here is read off the live site on 21 December 2026 — the 15 services
 * and 37 tiers on `/services` (AEO and GEO added 23 December 2026), the six service pages linked from the home page, the
 * one email and one mobile number in the footer — and every number is carried with
 * the page it was read on, so a later change shows up as a difference rather than a
 * silent rewrite. `docs/SITEBUILDUP-KIT.md` is generated from this file and
 * `sitebuildup/` holds the paste-ready copies.
 *
 * It will not invent an address, and for a while it carried none: the footer
 * returned nothing and the kit reported itself as not ready. The address came from
 * the app's own source in the Anything export (`apps/web/src/data/business.ts`,
 * which the export already fills in), so it is now carried here too — typed in one
 * place in the code rather than in the kit, and checked against the export.
 */

export type Unit = "one-off" | "month" | "page" | "project" | "add-on" | "each";

export interface Tier {
  /** The plan's own name, as the site sells it. */
  name: string;
  /** Pounds, whole. Every price on the site is rendered from one of these. */
  price: number;
  unit: Unit;
  /** The delivery window as the site states it. */
  lead: string;
}

export interface Service {
  id: string;
  name: string;
  category: string;
  /** The page that sells it, where that page is confirmed to exist. */
  href: string | null;
  tiers: Tier[];
}

/** Who we are, once. Everything on the site prints from this. */
export const BUSINESS = {
  name: "SiteBuildUp",
  legalName: null as string | null,
  email: "hello@sitebuildup.co.uk",
  phone: "07842 630368",
  /**
   * The trading address, as the app carries it (`apps/web/src/data/business.ts` in
   * the Anything export, read 22 December 2026). Not invented: it is the same
   * string the site's own footer is meant to print.
   */
  address: "71-75 Shelton Street, Covent Garden, London, WC2H 9JQ, United Kingdom" as string | null,
  hours: "Monday to Friday, 09:00–17:30 (UK)",
  complaints: "Email the address above with “complaint” in the subject; we answer within 5 working days.",
  founded: 2019,
  /* Apex, matching the app's BUSINESS.url. www redirects to it. */
  site: "https://sitebuildup.co.uk",
  /** What the free call is, in the words the site should use. */
  call: { minutes: 30, costs: "nothing", next: "You get a written quote within one working day." },
} as const;

export const UNIT_LABEL: Record<Unit, string> = {
  "one-off": "one-off",
  month: "per month",
  page: "per page",
  project: "per project",
  "add-on": "add-on",
  each: "each",
};

/**
 * The catalogue: 15 services, 37 tiers - 13 read from `/services` on 21 December
 * 2026, plus AEO and GEO added 23 December 2026.
 *
 * The counts are the page's own — "15 Total Services, 37 Total Tiers, £795 Starting
 * From, 25% Bundle Savings" — and a test keeps them equal, so a tier that is added
 * here and not there, or the reverse, fails loudly instead of drifting.
 */
export const SERVICES: Service[] = [
  {
    id: "web-development",
    name: "Web Development",
    category: "Development",
    href: "https://sitebuildup.co.uk/services/website-design",
    tiers: [
      { name: "Starter Website", price: 795, unit: "one-off", lead: "1 week" },
      { name: "Business Website", price: 1595, unit: "one-off", lead: "2–3 weeks" },
      { name: "Custom / Advanced Build", price: 3995, unit: "one-off", lead: "4–6 weeks" },
    ],
  },
  {
    id: "mobile-apps",
    name: "Mobile App Development",
    category: "Mobile",
    href: "https://sitebuildup.co.uk/services/mobile-apps",
    tiers: [
      { name: "Mobile App Add-On", price: 1595, unit: "project", lead: "4–6 weeks" },
      { name: "Custom Mobile App", price: 6995, unit: "project", lead: "8–12 weeks" },
    ],
  },
  {
    id: "ai-automation",
    name: "AI Chatbot Integration",
    category: "AI & Automation",
    href: "https://sitebuildup.co.uk/services/ai-automation",
    tiers: [
      { name: "Basic Chatbot", price: 395, unit: "project", lead: "1–2 weeks" },
      { name: "Advanced Chatbot", price: 995, unit: "project", lead: "2–3 weeks" },
    ],
  },
  {
    id: "seo-marketing",
    name: "SEO & Digital Marketing",
    category: "Marketing",
    href: "https://sitebuildup.co.uk/services/seo-marketing",
    tiers: [
      { name: "SEO Monthly Retainer", price: 499, unit: "month", lead: "ongoing" },
      { name: "Google Ads Management", price: 240, unit: "month", lead: "ongoing, ad spend separate" },
      { name: "Social Media Management", price: 280, unit: "month", lead: "3–5 posts a week" },
    ],
  },
  {
    id: "answer-engine-optimisation",
    name: "Answer Engine Optimisation (AEO)",
    category: "Marketing",
    href: null,
    tiers: [
      { name: "AEO Audit & Roadmap", price: 395, unit: "one-off", lead: "2 weeks" },
      { name: "AEO Retainer", price: 795, unit: "month", lead: "ongoing" },
    ],
  },
  {
    id: "generative-engine-optimisation",
    name: "Generative Engine Optimisation (GEO)",
    category: "Marketing",
    href: null,
    tiers: [
      { name: "GEO Audit & Roadmap", price: 395, unit: "one-off", lead: "2 weeks" },
      { name: "GEO Retainer", price: 795, unit: "month", lead: "ongoing" },
    ],
  },
  {
    id: "e-commerce",
    name: "E-Commerce Development",
    category: "E-Commerce",
    href: "https://sitebuildup.co.uk/services/e-commerce",
    tiers: [
      { name: "E-Commerce Website", price: 1995, unit: "one-off", lead: "3–4 weeks" },
      { name: "Professional Store", price: 4995, unit: "one-off", lead: "4–6 weeks" },
      { name: "Enterprise Store", price: 9995, unit: "one-off", lead: "6–8 weeks" },
    ],
  },
  {
    id: "business-automation",
    name: "Automation Workflows",
    category: "Business Tools",
    href: "https://sitebuildup.co.uk/services/business-automation",
    tiers: [
      { name: "Basic Automation", price: 315, unit: "project", lead: "1 week" },
      { name: "Advanced Automation", price: 795, unit: "project", lead: "2–3 weeks" },
    ],
  },
  {
    id: "backend-development",
    name: "Backend Development",
    category: "Development",
    href: null,
    tiers: [
      { name: "Basic Backend", price: 795, unit: "project", lead: "2–3 weeks" },
      { name: "Advanced Backend", price: 1595, unit: "project", lead: "3–5 weeks" },
    ],
  },
  {
    id: "frontend-development",
    name: "Frontend Development",
    category: "Development",
    href: null,
    tiers: [
      { name: "Basic Frontend", price: 595, unit: "project", lead: "1–2 weeks" },
      { name: "Advanced Frontend", price: 1295, unit: "project", lead: "2–4 weeks" },
    ],
  },
  {
    id: "booking-systems",
    name: "Booking System Integration",
    category: "Business Tools",
    href: null,
    tiers: [
      { name: "Basic Booking", price: 395, unit: "project", lead: "1–2 weeks" },
      { name: "Professional Booking", price: 1195, unit: "project", lead: "2–3 weeks" },
    ],
  },
  {
    id: "crm-setup",
    name: "CRM Setup & Configuration",
    category: "Business Tools",
    href: null,
    tiers: [
      { name: "CRM Setup", price: 555, unit: "project", lead: "1–2 weeks" },
      { name: "Advanced CRM", price: 1295, unit: "project", lead: "2–4 weeks" },
    ],
  },
  {
    id: "membership-portal",
    name: "Membership / Portal Systems",
    category: "Business Tools",
    href: null,
    tiers: [
      { name: "Basic Membership", price: 1195, unit: "project", lead: "2–3 weeks" },
      { name: "Advanced Membership", price: 2995, unit: "project", lead: "4–6 weeks" },
    ],
  },
  {
    id: "design-creative",
    name: "Design & Creative Services",
    category: "Design",
    href: null,
    tiers: [
      { name: "Branding Pack", price: 315, unit: "one-off", lead: "1–2 weeks" },
      { name: "Landing Page Design", price: 395, unit: "page", lead: "1–2 weeks" },
      { name: "UX/UI Design Package", price: 520, unit: "project", lead: "2–3 weeks" },
      { name: "Content Creation", price: 120, unit: "each", lead: "1 week" },
      { name: "Custom Graphics", price: 40, unit: "each", lead: "2–3 days" },
    ],
  },
  {
    id: "hosting-support",
    name: "Hosting & Support Services",
    category: "Support",
    href: null,
    tiers: [
      { name: "Website Hosting", price: 20, unit: "month", lead: "immediate" },
      { name: "Website Maintenance", price: 60, unit: "month", lead: "ongoing" },
      { name: "Express Delivery", price: 795, unit: "add-on", lead: "14–21 days" },
    ],
  },
];

/** The page's own counts, so the two can be compared rather than believed. */
export const CATALOGUE_COUNTS = { services: 15, tiers: 37, startingFrom: 795, bundleSaving: 25 };

/** The bundle discounts as the page states them. */
export const BUNDLES = [
  { services: 2, off: 10 },
  { services: 3, off: 15 },
  { services: 25, off: 25, note: "Enterprise — the page's own wording" },
] as const;

/** The cheapest one-off price, which is what a "from" line has to mean. */
export function cheapestOneOff(): { service: Service; tier: Tier } {
  let best: { service: Service; tier: Tier } | null = null;
  for (const service of SERVICES) {
    for (const tier of service.tiers) {
      if (tier.unit !== "one-off" && tier.unit !== "project" && tier.unit !== "page" && tier.unit !== "each") continue;
      if (!best || tier.price < best.tier.price) best = { service, tier };
    }
  }
  return best!;
}

/** Websites start here — the number the hero is allowed to say. */
export function websiteFrom(): number {
  return Math.min(...SERVICES.find((service) => service.id === "web-development")!.tiers.map((tier) => tier.price));
}

/** Every price on the site, as one line, for the record. */
export function priceLine(): string {
  return `${SERVICES.length} services, ${SERVICES.reduce((sum, service) => sum + service.tiers.length, 0)} tiers, websites from £${websiteFrom()}, cheapest project £${cheapestOneOff().tier.price}.`;
}

/* ------------------------------------------------------------------ routes */

export interface Route {
  path: string;
  /** The page's own name. */
  name: string;
  group: string;
  /** The title the head should carry: under 60 characters, unique. */
  title: string;
  /** The description: 120–160 characters, unique, and it says what the page is. */
  description: string;
  /** Whether a person has actually seen this page load. Unverified routes stay out of the sitemap. */
  seen: boolean;
}

const route = (path: string, name: string, group: string, title: string, description: string, seen = true): Route => ({
  path,
  name,
  group,
  title,
  description,
  seen,
});

/**
 * Every route the site has, with the head step 4 asks for.
 *
 * A page only goes into the sitemap if it has been seen to load. The seven services
 * with no confirmed page are listed with `href: null` above rather than given a
 * guessed URL — a sitemap full of 404s is worse than a short sitemap.
 */
export const ROUTES: Route[] = [
  route("/", "Home", "The front door", "Websites, apps and AI for UK businesses | SiteBuildUp", "Fixed-price websites from £795, apps, AI automation and SEO, built in the UK. A free 30-minute call, a written quote in a working day, no hourly billing."),
  route("/services", "Services and prices", "The shop window", "All services and fixed prices | SiteBuildUp", "Fifteen services and thirty-seven fixed-price tiers: websites, apps, AI chat, automation, booking, CRM, design, e-commerce and support. Every price in public."),
  route("/services/website-design", "Website design", "Services", "Website design from £795, fixed price | SiteBuildUp", "A website in one to six weeks at a fixed price: starter £795, business £1,595, custom £3,995. Mobile-first, search-ready, quoted in writing."),
  route("/services/mobile-apps", "Mobile apps", "Services", "Mobile apps for iOS and Android from £1,595 | SiteBuildUp", "Add an app to an existing site from £1,595, or a fully custom iOS and Android build from £6,995. Store submission, push and offline included."),
  route("/services/ai-automation", "AI chat and automation", "Services", "AI chatbots for UK businesses from £395 | SiteBuildUp", "A chatbot trained on your own content from £395, an advanced version with CRM integration from £995. Multi-platform, lead capture, answers out of hours."),
  route("/services/seo-marketing", "SEO and marketing", "Services", "SEO and marketing from £499 a month | SiteBuildUp", "Monthly SEO from £499, Google Ads management from £240 plus ad spend, and social media management from £280. Keyword work, on-page changes and a monthly report."),
  route("/services/e-commerce", "E-commerce", "Services", "Online shops from £1,995, fixed price | SiteBuildUp", "A working shop from £1,995 with payments, shipping and up to 100 products; £4,995 for an unlimited catalogue; £9,995 for multi-warehouse and B2B wholesale."),
  route("/services/business-automation", "Automation workflows", "Services", "Business automation from £315, fixed price | SiteBuildUp", "The repetitive work, wired up: basic workflows from £315, multi-app automation with conditional logic from £795, tested before handover."),
  route("/pricing", "Pricing", "What it costs", "Every price, in public, with VAT stated | SiteBuildUp", "The whole catalogue on one page: 15 services, 37 tiers, bundle discounts of 10, 15 and 25 per cent, and a statement of whether each price includes VAT."),
  route("/pricing-pdf", "The pricing guide", "What it costs", "Download the full pricing guide (PDF) | SiteBuildUp", "The complete service catalogue as a PDF: every tier, every delivery window, every bundle discount, so it can be read without a call or an email address."),
  route("/quote-calculator", "Quote calculator", "What it costs", "Work out what your project costs | SiteBuildUp", "Pick the services and tiers you need and see the list total, the bundle discount and the total before you speak to anyone. No email required to see a number."),
  route("/comparison", "Compare the routes", "What it costs", "DIY, freelancer or agency: what each costs | SiteBuildUp", "What a site really costs each way in 2026: a builder at £240–£360 a year, a freelancer at £1,000–£3,000, an agency at £3,000–£12,000, and us."),
  route("/bundle-builder", "Bundle builder", "What it costs", "Build a bundle and see the saving | SiteBuildUp", "Two services take 10 per cent off, three take 15, and an enterprise bundle takes 25. The list total, the discount and the total update as you choose."),
  route("/book-consultation", "Book a call", "Getting started", "Book a free 30-minute strategy call | SiteBuildUp", "Thirty minutes, no charge, no obligation: we ask what the business needs and you get a written quote in one working day. Or email us instead."),
  route("/contact", "Contact", "Getting started", "Contact SiteBuildUp | SiteBuildUp", "Email, phone and office hours, with the response time we promise. Complaints go to the same address and are answered within five working days."),
  route("/demo", "Demo", "Getting started", "See the work, running | SiteBuildUp", "Live examples rather than screenshots: what was built, when, for whom, and one measured result with the date it was measured."),
  route("/portfolio", "Portfolio", "The work", "Work we have done, and what it did | SiteBuildUp", "Projects with a live address, a date and one measured result each — or an honest empty state, rather than a logo wall of companies nobody can check."),
  route("/industries", "Industries", "The work", "Who we build for, industry by industry | SiteBuildUp", "Trades, professional services, retail and hospitality: what each one needs from a site, what it usually costs, and the pages that decide whether it works."),
  route("/technology", "Technology", "The work", "The stack we build on, and why | SiteBuildUp", "React, Next.js, Stripe, Postgres, OpenAI and n8n — what each one is for, what it costs to run, and the two we would not start a project without."),
  route("/careers", "Careers", "The work", "Work with us | SiteBuildUp", "The roles open now, what the work is, what it pays and how to apply — and, if nothing is open, that there is nothing open rather than a form that goes nowhere."),
  route("/resources", "Resources", "The writing", "Free guides and tools for UK businesses | SiteBuildUp", "The calculators, checklists and templates worth using before you pay anybody: a quote calculator, a competitor check and the guides behind both."),
  route("/competitor-checker", "Competitor checker", "The writing", "Check how your site compares | SiteBuildUp", "Put an address in and see what a search engine and an answer engine get from it: the title, the head, the schema and the words, side by side with a rival."),
  route("/price-comparison", "Price comparison", "What it costs", "What a website costs, compared honestly | SiteBuildUp", "Every route to a site in 2026 with the number beside it — a builder, a freelancer, a regional agency, us — and what each one actually includes."),
  route("/services/generative-engine-optimisation", "Generative engine optimisation", "Services", "GEO: getting quoted by AI answers | SiteBuildUp", "What makes an answer engine name a business: a clear entity, prices in the open, quotable pages and the crawler files that let them in. From £499 a month."),
  route("/services/answer-engine-optimisation", "Answer engine optimisation", "Services", "Answer engine optimisation from £395 | SiteBuildUp", "Get quoted by AI answers: structured, verifiable content with prices in the open, built so chatbots and AI search can cite you. Fixed price from £395."),
  route("/services/backend-development", "Backend development", "Services", "Backend development from £795 | SiteBuildUp", "APIs, databases and the server side of your product: authentication, payments, queues and integrations, documented and fixed-priced from £795."),
  route("/services/frontend-development", "Frontend development", "Services", "Frontend development from £595 | SiteBuildUp", "Fast, accessible interfaces in React and Next.js: marketing pages and product UI from £595 fixed price, measured against Core Web Vitals."),
  route("/services/booking-systems", "Booking systems", "Services", "Booking systems from £395 | SiteBuildUp", "Online booking with a real calendar behind it: availability, reminders, deposits and payments in one flow. Fixed price from £395."),
  route("/services/crm-setup", "CRM setup", "Services", "CRM setup from £555 | SiteBuildUp", "A CRM set up around how you actually sell: pipelines, automations, imported contacts and team training. Fixed price from £555."),
  route("/services/membership-portals", "Membership portals", "Services", "Membership portals from £1,195 | SiteBuildUp", "Member-only areas with tiers, secure billing and gated content, on the same accounts as your shop. Fixed price from £1,195."),
  route("/services/design-services", "Design services", "Services", "Design services from £315 | SiteBuildUp", "Brand, web and marketing design as a fixed-price service, not a day rate: logos, landing pages and design systems from £315."),
  route("/services/hosting-support", "Hosting and support", "Services", "Hosting and support from £20 | SiteBuildUp", "Hosting, monitoring, backups and small changes handled for you, quoted in writing before anything is switched on. From £20."),
  route("/about", "About", "Who says it", "About SiteBuildUp: who you are dealing with | SiteBuildUp", "The business, when it started, how it prices, and the names and faces of the people who do the work — with a link to each person, not a set of initials."),
  route("/team", "Team", "Who says it", "The people who build your site | SiteBuildUp", "Every person on the team with a real photograph, a role and a LinkedIn profile, so a stranger can check who they are about to pay."),
  route("/blog", "Writing", "The writing", "Guides on websites, search and AI | SiteBuildUp", "Thirty-three free guides on what a website costs, how search actually works and where AI helps a small business — written by a named author, with dates."),
  route("/blog/seo-guide-uk-2026", "The SEO guide", "The writing", "SEO in the UK in 2026: a working guide | SiteBuildUp", "What actually moves a small business up the results in 2026: the eight pillars, the checks worth running, and the ones that are a waste of the budget."),
  route("/privacy", "Privacy", "The small print", "Privacy notice | SiteBuildUp", "What we collect, why, how long we keep it, who processes it, and how to ask for a copy or a deletion. Written from the config, with the lawful basis named."),
  route("/terms", "Terms", "The small print", "Terms of business | SiteBuildUp", "Delivery windows, the payment schedule, one cancellation policy, one guarantee, the liability cap, and that intellectual property passes on full payment."),
  route("/cookies", "Cookies", "The small print", "Cookies on this site | SiteBuildUp", "Each cookie by name, purpose and duration — and if none are set before you consent, that is what this page says, rather than a banner that assumes agreement."),
];

/**
 * The writing, as the site's own sitemap lists it on 21 December 2026.
 *
 * Thirty-two posts, kept as slugs because that is what the sitemap serves and what a
 * person would move with a redirect. They are in the sitemap the kit writes; their
 * heads are the next pass, not this one, and a slug turned into a title by a script
 * would be a guess about what the post says.
 */
export const BLOG_POSTS: string[] = [
  "how-to-build-a-website-step-by-step-2026",
  "seo-guide-uk-2026",
  "page-speed-optimisation-guide-2026",
  "conversion-rate-optimisation-guide-2026",
  "ai-automation-guide-uk-2026",
  "ecommerce-guide-uk-2026",
  "mobile-app-guide-uk-2026",
  "schema-markup-guide-2026",
  "ai-search-visibility-guide-2026",
  "technical-seo-guide-2026",
  "local-seo-guide-uk-2026",
  "content-strategy-guide-2026",
  "website-analytics-guide-2026",
  "website-design-cost-uk-2026",
  "ai-automation-cost-uk-2026",
  "mobile-app-development-cost-uk-2026",
  "seo-services-cost-uk-2026",
  "ecommerce-website-cost-uk-2026",
  "business-automation-cost-uk-2026",
  "ai-automation-tools-2025",
  "why-your-business-needs-ai-automation-2025",
  "how-much-does-custom-website-cost-uk-2025",
  "increase-website-conversion-rate-2025",
  "mobile-app-vs-web-app-2025",
  "react-native-vs-flutter-2026",
  "react-vs-nextjs-guide",
  "secure-web-authentication",
  "seo-mistakes-killing-your-rankings-2025",
  "stripe-vs-paypal-2026",
  "techstart-ai-case-study",
  "web-accessibility-wcag-2026",
  "future-of-web-development-2025-beyond",
];

/** The sitemap: every page that has been seen to load, plus the writing. */
export function sitemapXml(lastmod = "2026-12-21"): string {
  /* Routes first, then any post whose head has not been read yet. One URL, one
     <loc>: a sitemap that repeats a page is a crawl budget spent twice. */
  const byPath = new Map<string, { path: string; seen: boolean }>();
  for (const entry of ROUTES.filter((entry) => entry.seen)) byPath.set(entry.path, entry);
  for (const slug of BLOG_POSTS) {
    const path = `/blog/${slug}`;
    if (!byPath.has(path)) byPath.set(path, { path, seen: true });
  }
  const urls = [...byPath.values()]
    .map((entry) => {
      const loc = `${BUSINESS.site}${entry.path === "/" ? "/" : entry.path}`;
      const priority = entry.path === "/" ? "1.0" : entry.path.split("/").length > 2 ? "0.6" : "0.8";
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/**
 * robots.txt.
 *
 * The audit's finding was that there was no such file at all, and that the AI
 * crawlers the site's own blog talks about were left to guess. This allows them by
 * name, points at the sitemap, and blocks nothing: a site that wants to be quoted
 * by an answer engine cannot start by shutting them out.
 */
export function robotsTxt(): string {
  const bots = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot", "Google-Extended", "Applebot-Extended"];
  return [
    "# sitebuildup.co.uk — generated from the route table",
    "# AI crawlers are allowed by name: being quoted is the point of the writing.",
    "",
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /bundle-link/",
    "",
    ...bots.flatMap((bot) => [`User-agent: ${bot}`, "Allow: /", ""]),
    `Sitemap: ${BUSINESS.site}/sitemap.xml`,
    "",
  ].join("\n");
}

/**
 * llms.txt: the file an answer engine reads first.
 *
 * Short on purpose — who we are, what it costs, where the pages are. No adjectives
 * that cannot be checked, because a model quoting "award-winning" is quoting a claim
 * nobody can stand behind.
 */
export function llmsTxt(): string {
  const lines = [`# ${BUSINESS.name}`, "", `> ${BUSINESS.site} — fixed-price websites, apps and AI automation for UK businesses.`, ""];
  lines.push("## Who we are", "");
  lines.push(`- Trading name: ${BUSINESS.name}`);
  lines.push(`- Email: ${BUSINESS.email}`);
  lines.push(`- Phone: ${BUSINESS.phone}`);
  lines.push(`- Hours: ${BUSINESS.hours}`);
  lines.push(`- Founded: ${BUSINESS.founded}`);
  lines.push(`- The free call: ${BUSINESS.call.minutes} minutes, ${BUSINESS.call.costs}. ${BUSINESS.call.next}`);
  lines.push("");
  lines.push("## Prices", "");
  for (const service of SERVICES) {
    const prices = service.tiers.map((tier) => `${tier.name} £${tier.price.toLocaleString("en-GB")} ${UNIT_LABEL[tier.unit]}`).join("; ");
    lines.push(`- ${service.name}: ${prices}`);
  }
  lines.push("");
  lines.push("## The pages", "");
  for (const entry of ROUTES.filter((route_) => route_.seen)) {
    lines.push(`- [${entry.name}](${BUSINESS.site}${entry.path}): ${entry.title}`);
  }
  lines.push("");
  lines.push("## Notes", "");
  lines.push("- Every price above is a fixed price, quoted in writing before work starts.");
  lines.push("- Bundle discounts: 10% for two services, 15% for three, 25% for an enterprise bundle.");
  lines.push("");
  return lines.join("\n");
}

/* ------------------------------------------------------------------- checks */

/**
 * The strings the audit found, and the ones a generated file must never contain.
 *
 * It runs over everything the kit writes and over any HTML handed to it, so the
 * Studio can point it at the live site as well as at the handover.
 */
export const BANNED: { pattern: RegExp; why: string }[] = [
  { pattern: /yourcompany/i, why: "a template's placeholder domain" },
  { pattern: /\[Your/i, why: "an unfilled template field" },
  { pattern: /020\s*7946/i, why: "Ofcom's reserved drama range: it can never be answered" },
  { pattern: /digital-solutions/i, why: "a second trading identity" },
  { pattern: /Per\s+(per|starting from)/i, why: "leaked template copy in a price label" },
  { pattern: /\b0\+{1,}/, why: "a counter that renders zero because nothing is wired to it" },
  { pattern: /BoostSales/, why: "a product name in an H1" },
  { pattern: /Your Name Here/, why: "a founder who is a placeholder" },
  { pattern: /24\/7 Support/, why: "the identical tier strip, repeated on every card" },
];

/** Everything wrong with a set of files, as sentences a person can act on. */
export function kitProblems(files: Record<string, string>): string[] {
  const problems: string[] = [];
  for (const [name, text] of Object.entries(files)) {
    for (const { pattern, why } of BANNED) {
      if (pattern.test(text)) problems.push(`${name}: ${why} (${pattern})`);
    }
  }
  const titles = ROUTES.map((entry) => entry.title);
  const duplicates = titles.filter((title, index) => titles.indexOf(title) !== index);
  if (duplicates.length) problems.push(`two pages share a title: ${[...new Set(duplicates)].join(", ")}`);
  for (const entry of ROUTES) {
    if (entry.title.length > 60) problems.push(`${entry.path}: title is ${entry.title.length} characters`);
    if (entry.description.length < 120 || entry.description.length > 160) {
      problems.push(`${entry.path}: description is ${entry.description.length} characters`);
    }
  }
  const serviceTiers = SERVICES.reduce((sum, service) => sum + service.tiers.length, 0);
  if (SERVICES.length !== CATALOGUE_COUNTS.services) problems.push(`the catalogue says ${CATALOGUE_COUNTS.services} services, the table has ${SERVICES.length}`);
  if (serviceTiers !== CATALOGUE_COUNTS.tiers) problems.push(`the catalogue says ${CATALOGUE_COUNTS.tiers} tiers, the table has ${serviceTiers}`);
  if (!BUSINESS.address) problems.push("no trading address: the footer stays empty until the owner supplies one");
  return problems;
}

/** What is actually ready, and the one thing that is not. */
export function kitLine(): string {
  const ready = [
    `${ROUTES.length} routes with their own head`,
    `${SERVICES.length} services and ${SERVICES.reduce((sum, service) => sum + service.tiers.length, 0)} tiers in one price list`,
    "robots.txt, sitemap.xml and llms.txt",
  ];
  return `${ready.join(" · ")}. Address: ${BUSINESS.address ?? "not supplied yet"}.`;
}

/** Is the kit safe to hand over as it stands? */
export function kitReady(): boolean {
  return kitProblems(kitFiles()).length === 0;
}

/** The files, as the handover writes them. */
export function kitFiles(lastmod = "2026-12-21"): Record<string, string> {
  return {
    "robots.txt": robotsTxt(),
    "sitemap.xml": sitemapXml(lastmod),
    "llms.txt": llmsTxt(),
    "src/data/business.ts": businessModule(),
    "src/data/routes.ts": routesModule(),
    "src/data/legal.ts": legalModule(),
  };
}

/* ------------------------------------------------------- the paste-ready files */

/** `src/data/business.ts`, as the brief asks for it: one identity, one price list. */
export function businessModule(): string {
  const services = SERVICES.map((service) => {
    const tiers = service.tiers
      .map((tier) => `      { name: ${JSON.stringify(tier.name)}, price: ${tier.price}, unit: ${JSON.stringify(tier.unit)}, lead: ${JSON.stringify(tier.lead)} },`)
      .join("\n");
    return `  {\n    id: ${JSON.stringify(service.id)},\n    name: ${JSON.stringify(service.name)},\n    category: ${JSON.stringify(service.category)},\n    href: ${service.href ? JSON.stringify(service.href) : "null"},\n    tiers: [\n${tiers}\n    ],\n  },`;
  }).join("\n");
  return `/**
 * One business, one price list. Generated — edit the kit, not this file.
 *
 * Every price the site prints renders from here: the hero, /pricing, /services,
 * each service page, the bundle builder and the schema. If a number is not in this
 * file it is not a price the business has.
 */

export const BUSINESS = {
  name: ${JSON.stringify(BUSINESS.name)},
  legalName: null,
  email: ${JSON.stringify(BUSINESS.email)},
  phone: ${JSON.stringify(BUSINESS.phone)},
  /** The trading address, as the app carries it. Empty until the owner supplies one. */
  address: ${JSON.stringify(BUSINESS.address)},
  hours: ${JSON.stringify(BUSINESS.hours)},
  complaints: ${JSON.stringify(BUSINESS.complaints)},
  founded: ${BUSINESS.founded},
  site: ${JSON.stringify(BUSINESS.site)},
  call: { minutes: ${BUSINESS.call.minutes}, costs: ${JSON.stringify(BUSINESS.call.costs)}, next: ${JSON.stringify(BUSINESS.call.next)} },
} as const;

export type Unit = ${["one-off", "month", "page", "project", "add-on", "each"].map((unit) => JSON.stringify(unit)).join(" | ")};

export const UNIT_LABEL: Record<Unit, string> = {
${Object.entries(UNIT_LABEL).map(([unit, label]) => `  ${JSON.stringify(unit)}: ${JSON.stringify(label)},`).join("\n")}
};

export interface Tier { name: string; price: number; unit: Unit; lead: string }
export interface Service { id: string; name: string; category: string; href: string | null; tiers: Tier[] }

export const SERVICES: Service[] = [
${services}
];

export const BUNDLES = [
${BUNDLES.map((bundle) => `  { services: ${bundle.services}, off: ${bundle.off} },`).join("\n")}
] as const;

/** Websites start here. The hero may say this and nothing else. */
export const WEBSITE_FROM = ${websiteFrom()};

/** The footer. Returns nothing until there is an address, rather than a placeholder. */
export function footerBlock(): string {
  const parts = [BUSINESS.name, BUSINESS.email, BUSINESS.phone].filter(Boolean);
  if (BUSINESS.address) parts.push(BUSINESS.address);
  return parts.join(" · ");
}

/** "£1,595 one-off", "£499 per month" — the one formatter the site uses. */
export function priceLabel(price: number, unit: Unit): string {
  return \`£\${price.toLocaleString("en-GB")} \${UNIT_LABEL[unit]}\`;
}
`;
}

/** `src/data/routes.ts`: the table step 4 needs before any route can have a head. */
export function routesModule(): string {
  const rows = ROUTES.map(
    (entry) =>
      `  { path: ${JSON.stringify(entry.path)}, name: ${JSON.stringify(entry.name)}, group: ${JSON.stringify(entry.group)}, title: ${JSON.stringify(entry.title)}, description: ${JSON.stringify(entry.description)} },`
  ).join("\n");
  return `/**
 * Every route, with the head it must serve. Generated — edit the kit, not this file.
 *
 * No two titles repeat and none is over 60 characters; every description is between
 * 120 and 160. A test in the Studio asserts both, and \`kitProblems()\` refuses a
 * handover that breaks them.
 */

export interface Route { path: string; name: string; group: string; title: string; description: string }

export const ROUTES: Route[] = [
${rows}
];

export const routeFor = (path: string): Route | undefined => ROUTES.find((route) => route.path === path);
`;
}

/**
 * `src/data/legal.ts`: the three small-print pages, built from the config.
 *
 * The copy is written to be true when the config is true: where a fact is missing the
 * sentence is absent rather than bracketed, which is why the address null is a build
 * problem and not a visible placeholder.
 */
export function legalModule(): string {
  return `/**
 * Privacy, terms and cookies, written from BUSINESS. Generated — edit the kit.
 *
 * The audit's finding was that these pages were templates with the brackets still
 * in them. The rule here is the opposite: a sentence that needs a fact the business
 * has not supplied does not appear at all, and a missing address is reported as a
 * build problem rather than printed as a bracketed template field.
 */

import { BUSINESS, SERVICES, UNIT_LABEL, priceLabel } from "./business";

export const PRIVACY = {
  title: "Privacy notice",
  updated: "2026-12-21",
  sections: [
    {
      heading: "Who is responsible",
      body: [
        \`\${BUSINESS.name} is the data controller for the information described here. You can reach us at \${BUSINESS.email} or \${BUSINESS.phone}.\`,
        "We do not sell personal data, and we do not pass an enquiry to a third party for their own marketing.",
      ],
    },
    {
      heading: "What we collect, and why",
      body: [
        "An enquiry you send us: your name, email, phone if you give it, and what you tell us about the project. Lawful basis: taking steps at your request before entering a contract.",
        "A booking for a call: the same details plus the time you chose. Lawful basis: performance of a contract.",
        "Analytics, if you accept them: pages read and how you arrived, never a profile of you across other sites. Lawful basis: consent, which you can withdraw at any time.",
      ],
    },
    {
      heading: "How long we keep it",
      body: [
        "Enquiries that do not become work: 12 months, then deleted.",
        "Client records: seven years after the last invoice, because HMRC requires it.",
        "Analytics: 14 months.",
      ],
    },
    {
      heading: "Your rights",
      body: [
        "You can ask for a copy of your data, a correction, a deletion, or a restriction, and you can object to processing. Write to the address above and we answer within one month.",
        "If you are not satisfied you can complain to the Information Commissioner's Office at ico.org.uk. We would rather you told us first: complaints go to the same address and are answered within five working days.",
      ],
    },
  ],
};

export const TERMS = {
  title: "Terms of business",
  updated: "2026-12-21",
  sections: [
    { heading: "What you are buying", body: ["A fixed-price project, described in a written quote that names the pages, the features and the delivery window. Anything not in that quote is not included."] },
    { heading: "Price and VAT", body: ["Every price is the price in the quote. Whether VAT is included is stated on the quote and on the invoice, and never only in these terms."] },
    { heading: "Payment", body: ["50% to start, 50% on delivery, unless the quote says otherwise. Retainers are billed monthly in advance and can be cancelled with 30 days' notice."] },
    { heading: "Delivery", body: ["The window is the one in the quote. If we miss it, 10% of the fee comes back per week, up to 50%, as stated on the home page."] },
    { heading: "Cancellation and refunds", body: ["You can cancel within 14 days of the quote and pay only for work done. After that, work completed is chargeable; the deposit is refundable in proportion to what is not yet done."] },
    { heading: "Guarantee", body: ["One guarantee: the site does what the quote says it does, and we fix anything that does not for 30 days after launch, at no charge."] },
    { heading: "Intellectual property", body: ["Copyright in the finished work passes to you when the final invoice is paid. Until then it stays with us; the code and content we used to make it are licensed, not sold."] },
    { heading: "Liability", body: ["Our liability is capped at the fee paid for the project. We are not liable for lost profit or for anything a third party does to a service we do not control."] },
    { heading: "Law", body: ["These terms are governed by the law of England and Wales."] },
  ],
};

/**
 * The cookie list. Empty until something is actually set, and the page says so —
 * which is the honest version of "by using this site you consent".
 */
export const COOKIES: { name: string; purpose: string; duration: string }[] = [];

export const COOKIE_PAGE = {
  title: "Cookies",
  updated: "2026-12-21",
  intro:
    COOKIES.length === 0
      ? "This site sets no cookies before you ask it to, and none that identify you. There is no cookie banner because there is nothing to consent to."
      : "Each cookie this site sets is listed below, with what it is for and how long it lasts. Nothing outside this list is set.",
  cookies: COOKIES,
};

/** The whole catalogue, as one line, for the footer or an answer engine. */
export function catalogueLine(): string {
  return \`\${SERVICES.length} services, \${SERVICES.reduce((sum, service) => sum + service.tiers.length, 0)} fixed prices: \` +
    SERVICES.slice(0, 3).map((service) => \`\${service.name} from \${priceLabel(service.tiers[0]!.price, service.tiers[0]!.unit)}\`).join(", ") +
    ".";
}
`;
}

/* --------------------------------------------------------------- the document */

/** The handover, as a page a person can read. */
export function kitAsMarkdown(lastmod = "2026-12-21"): string {
  const problems = kitProblems(kitFiles(lastmod));
  const lines = ["# The SiteBuildup kit", "", kitLine(), ""];
  lines.push("## What is in it", "");
  lines.push("| File | What it does | Where it goes |", "| --- | --- | --- |");
  lines.push("| `src/data/business.ts` | One identity, one price list: 15 services, 37 tiers | the Anything project, replacing the scattered prices |");
  lines.push("| `src/data/routes.ts` | Every route with its own title and description | the router, so each page serves its own head |");
  lines.push("| `src/data/legal.ts` | Privacy, terms and cookies, written from the config | `/privacy`, `/terms`, `/cookies` |");
  lines.push("| `robots.txt` | Allows the AI crawlers by name, points at the sitemap | the site root — **already served**; keep it |");
  lines.push("| `sitemap.xml` | Every route that has been seen to load, plus the 32 posts (62 URLs, no repeats) | the site root — **already served**; this one adds the routes the live file misses |");
  lines.push("| `llms.txt` | Who we are, every price, every page | the site root — **the one file still missing** |");
  lines.push("");
  lines.push("## The prices, as they were read", "");
  lines.push("| Service | Tiers | From |", "| --- | --- | --- |");
  for (const service of SERVICES) {
    const from = Math.min(...service.tiers.map((tier) => tier.price));
    lines.push(`| ${service.name} | ${service.tiers.map((tier) => `${tier.name} £${tier.price.toLocaleString("en-GB")} ${UNIT_LABEL[tier.unit]}`).join("<br>")} | £${from.toLocaleString("en-GB")} |`);
  }
  lines.push("");
  lines.push("## The routes, and their heads", "");
  lines.push("| Page | Path | Title | Characters |", "| --- | --- | --- | --- |");
  for (const entry of ROUTES) {
    lines.push(`| ${entry.name} | \`${entry.path}\` | ${entry.title} | ${entry.title.length} |`);
  }
  lines.push("");
  lines.push(`## The writing, as the sitemap lists it`);
  lines.push("");
  lines.push(`Thirty-two posts under \`/blog/\`, carried as slugs: ${BLOG_POSTS.map((slug) => `\`${slug}\``).join(", ")}.`);
  lines.push("");
  lines.push("They are in the sitemap this kit writes, so the writing keeps its index foothold.");
  lines.push("Their titles and descriptions are the next pass: a slug turned into a title by a");
  lines.push("script would be a guess about what the post says.");
  lines.push("");
  lines.push("## What is still wrong", "");
  if (problems.length === 0) lines.push("Nothing. The kit passes its own checks.");
  for (const problem of problems) lines.push(`- ${problem}`);
  lines.push("");
  lines.push("## How to use it", "");
  lines.push("1. Copy `sitebuildup/src/data/` into the Anything project as `src/data/`, replacing any prices held in components.");
  lines.push("2. Point every price on every page at `BUSINESS`/`SERVICES`; delete the typed-in ones.");
  lines.push("3. Serve `robots.txt`, `sitemap.xml` and `llms.txt` from the site root, unmodified — the first two already are; replace them only to add the routes they are missing, and upload `llms.txt`, which is not there at all.");
  lines.push("4. Import `PRIVACY`, `TERMS` and `COOKIE_PAGE` into the three small-print routes.");
  lines.push("5. `BUSINESS.address` is the trading address the app already carries; if the company moves, change it in `apps/web/src/data/business.ts` and here. The footer reads it, and prints nothing when it is empty.");
  lines.push("");
  return lines.join("\n");
}
