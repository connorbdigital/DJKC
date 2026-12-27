// @ts-nocheck
// ─────────────────────────────────────────────────────────────────────────────
// BUSINESS — the single source of truth for identity, contact and pricing.
// Every page, the footer, legal pages, schema, robots/sitemap/llms.txt and
// meta copy must read from here. Do not hardcode these values anywhere else.
// ─────────────────────────────────────────────────────────────────────────────

/* The numbers, from the one price list. Re-exported so a page can import
   `gbp` and `PRICING` from here and never reach for a literal of its own. */
import {
  PRICE_LIST,
  WEBSITE_FROM,
  basisWords,
  fromPrice,
  gbp,
  priceText,
} from "./priceList";

export { PRICE_LIST, gbp, priceText, fromPrice } from "./priceList";

export const BUSINESS = {
  name: "SiteBuildUp",
  legalName: "SiteBuildUp",
  /* Sole trader: the proprietor trading as SiteBuildUp. Published on /terms
     because the trading name differs from the owner's own name, which trading-
     name disclosure rules require. THE OWNER REPLACES THIS PLACEHOLDER with
     their full name before launch — it is the one fact only they can supply,
     and the same name goes in the shop's seller.json. */
  proprietor: "YOUR FULL NAME",
  tagline: "Websites, apps and AI for UK businesses",
  foundedYear: 2019,
  /* ONE canonical host. Everything that prints a URL — canonical tags, Open Graph,
     the sitemap, llms.txt, robots.txt, the schema — reads this, so there is no
     second place to forget. Apex, not www: www already redirects to it, and a site
     that names both in its own sitemap is two sites to a crawler. */
  url: "https://sitebuildup.co.uk",
  /** Names that redirect to `url`. Not canonical, never in a sitemap. */
  alternateHosts: ["https://www.sitebuildup.co.uk"],

  // ONE email, ONE phone, ONE address
  email: "hello@sitebuildup.co.uk",
  phone: "+447842630368",
  phoneDisplay: "+44 7842 630368",
  whatsapp: "447842630368",

  address: {
    line1: "71-75 Shelton Street",
    line2: "Covent Garden",
    city: "London",
    postcode: "WC2H 9JQ",
    country: "United Kingdom",
    get full() {
      return `${this.line1}, ${this.city}, ${this.postcode}, ${this.country}`;
    },
  },

  hours: "Monday–Friday, 9:00am–6:00pm (UK time)",
  hoursShort: "Mon–Fri 9–6",

  // Complaints route — one route, printed in the footer and legal pages
  complaints: {
    email: "hello@sitebuildup.co.uk",
    subject: "COMPLAINT",
    process:
      "Email hello@sitebuildup.co.uk with the subject line COMPLAINT. A director will acknowledge your complaint within 2 working days and respond in full within 14 days. If you are not satisfied with our final response, you may escalate to the ICO (ico.org.uk) for data-protection matters.",
  },

  // Response-time promise (used on /contact and /book-consultation)
  responseTime: "Within 1 working day",

  social: {
    linkedin: "https://www.linkedin.com/company/sitebuildup",
  },

  // Consultation call facts (rendered without JavaScript on /book-consultation)
  consultation: {
    what: "A free 30-minute call about your project",
    length: "30 minutes",
    cost: "Free — no obligation",
    whatHappensNext:
      "We discuss your goals, tell you honestly whether we can help, and follow up within 1 working day with a fixed-price quote if we're a good fit.",
  },

  // Guarantee — ONE guarantee, stated once, everywhere
  guarantee:
    "If we miss the delivery date agreed in your proposal for reasons within our control, you get 10% of the project fee back for every week we're late, up to 50%.",

  // Payment schedule
  paymentSchedule:
    "50% deposit to start, 50% on completion before launch. Monthly services are billed monthly in advance.",

  // Cancellation / refund policy — ONE policy
  cancellation:
    "One-off projects: cancel any time before launch and pay only for completed work. Monthly services: cancel any time with 30 days' notice; no minimum term beyond the stated initial period. Deposits are refundable pro-rata for work not yet started.",

  // Liability cap
  liabilityCap:
    "Our total liability for any claim is limited to the amount you paid us for the service giving rise to the claim.",

  governingLaw: "England & Wales",
};

// ─────────────────────────────────────────────────────────────────────────────
// PRICING — a view of the one price list.
//
// The numbers live in `priceList.ts`, which `scripts/check-prices.mjs` keeps in
// step with `masterServices.ts` (/services). This object used to hold a second set
// of prices typed by hand: it sold SEO at £1,497 and £2,997 a month, an app at
// £4,997 and AI at £1,497 — none of which appear anywhere on the site, because
// nothing renders them. Pages now read this, and this reads the list, so the only
// way to change a price is to change it once.
export const SERVICE_HREF: Record<string, string> = {
  "web-development": "/services/website-design",
  "ecommerce-development": "/services/e-commerce",
  "ai-chatbot-integration": "/services/ai-automation",
  "automation-workflows": "/services/business-automation",
  "mobile-app-development": "/services/mobile-apps",
  "seo-marketing": "/services/seo-marketing",
  "backend-development": "/services",
  "frontend-development": "/services",
  "booking-system": "/services",
  "crm-setup": "/services",
  "membership-systems": "/services",
  "design-services": "/services",
  "hosting-support": "/services",
};

export const PRICING = Object.fromEntries(
  PRICE_LIST.map((service) => [
    service.id,
    {
      id: service.id,
      name: service.name,
      category: service.category,
      href: SERVICE_HREF[service.id] ?? "/services",
      vat: "inc VAT",
      from: fromPrice(service.id),
      tiers: service.tiers.map((tier) => ({
        ...tier,
        period: basisWords(tier.basis),
        note: "inc VAT",
        text: `${priceText(tier)} inc VAT`,
      })),
    },
  ]),
);

/** The services that get their own page, in the order the home page shows them. */
export const HEADLINE_SERVICES = [
  "web-development",
  "mobile-app-development",
  "ecommerce-development",
  "seo-marketing",
  "ai-chatbot-integration",
  "automation-workflows",
];

/** The real starting price shown next to the homepage CTA — derived, not typed. */
export const STARTING_PRICE = WEBSITE_FROM;


// Metrics — ONE claim per metric across the whole site. Only metrics the
// owner can verify belong here. These render server-side as final numbers.
/* Kept in sync with priceList.ts (15 services / 37 tiers) and the 32 posts in
   app/blog. The homepage hero derives its counts from priceList.ts directly;
   this export remains for any surface that reads it. */
export const METRICS = [
  { value: "2019", label: "Founded", suffix: "" },
  { value: "15", label: "Fixed-price services", suffix: "" },
  { value: "32", label: "Free guides published", suffix: "" },
  { value: "30", label: "Min free strategy call", suffix: "" },
];

// Case studies — EMPTY until the owner supplies real clients with a live URL,
// a dated metric and how it was measured. Never invent entries.
export const CASE_STUDIES = [];

// Team — EMPTY until each member has a real photo and LinkedIn URL.
export const TEAM = [];

// Reviews — only publish a rating where it links to a live profile.
// No link, no number.
export const REVIEWS = [];
