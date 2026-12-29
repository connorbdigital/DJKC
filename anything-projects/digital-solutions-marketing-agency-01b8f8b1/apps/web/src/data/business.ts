// @ts-nocheck
// ─────────────────────────────────────────────────────────────────────────────
// BUSINESS — the single source of truth for identity, contact and pricing.
// Every page, the footer, legal pages, schema, robots/sitemap/llms.txt and
// meta copy must read from here. Do not hardcode these values anywhere else.
// ─────────────────────────────────────────────────────────────────────────────

export const BUSINESS = {
  name: "SiteBuildUp",
  legalName: "SiteBuildUp Ltd",
  tagline: "Websites, apps and AI for UK businesses",
  foundedYear: 2019,
  url: "https://sitebuildup.co.uk",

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
// PRICING — the single price list. Every price on the site renders from here.
// All prices INCLUDE VAT. If a price is ever ex-VAT it must say "ex VAT".
// ─────────────────────────────────────────────────────────────────────────────
export const PRICING = {
  seo: {
    name: "SEO & Digital Marketing",
    href: "/services/seo-marketing",
    vat: "inc VAT",
    tiers: [
      {
        id: "seo-starter",
        name: "SEO Starter",
        price: 499,
        period: "/month",
        note: "inc VAT",
        differentiator: "For local businesses that need to be found on Google.",
        popular: false,
      },
      {
        id: "seo-growth",
        name: "SEO Growth",
        price: 1497,
        period: "/month",
        note: "inc VAT",
        differentiator:
          "For growing businesses that want content and Google Ads managed together.",
        popular: true,
      },
      {
        id: "seo-dominate",
        name: "SEO Dominate",
        price: 2997,
        period: "/month",
        note: "inc VAT",
        differentiator:
          "For national brands competing on the most valuable keywords.",
        popular: false,
      },
    ],
  },
  websites: {
    name: "Website Design",
    href: "/services/website-design",
    vat: "inc VAT",
    tiers: [
      {
        id: "web-starter",
        name: "Starter Website",
        price: 795,
        period: "one-off",
        note: "inc VAT",
        differentiator:
          "A clean 5-page site that gets you online properly, in weeks not months.",
        popular: false,
      },
      {
        id: "web-professional",
        name: "Business Website",
        price: 1595,
        period: "one-off",
        note: "inc VAT",
        differentiator:
          "Custom design, blog and CMS — the site you can grow with.",
        popular: true,
      },
      {
        id: "web-enterprise",
        name: "Enterprise Website",
        price: 3995,
        period: "one-off",
        note: "inc VAT",
        differentiator:
          "Unlimited pages, integrations and a dedicated project manager.",
        popular: false,
      },
    ],
  },
  apps: {
    name: "Mobile Apps",
    href: "/services/mobile-apps",
    vat: "inc VAT",
    tiers: [
      {
        id: "app-starter",
        name: "App MVP",
        price: 4997,
        period: "one-off",
        note: "inc VAT",
        differentiator:
          "One platform, up to 8 screens, App Store submission included.",
        popular: true,
      },
    ],
  },
  ai: {
    name: "AI Automation",
    href: "/services/ai-automation",
    vat: "inc VAT",
    tiers: [
      {
        id: "ai-starter",
        name: "AI Starter",
        price: 1497,
        period: "one-off",
        note: "inc VAT",
        differentiator:
          "Your first automation workflow plus an AI agent trained on your business.",
        popular: true,
      },
    ],
  },
  ecommerce: {
    name: "E-Commerce",
    href: "/services/e-commerce",
    vat: "inc VAT",
    tiers: [
      {
        id: "ecom-starter",
        name: "E-Commerce Starter",
        price: 1995,
        period: "one-off",
        note: "inc VAT",
        differentiator: "A Shopify or WooCommerce store, ready to take orders.",
        popular: true,
      },
    ],
  },
};

// The real starting price shown next to the homepage CTA
export const STARTING_PRICE = 795;

// ─── Helpers ─────────────────────────────────────────────────────────────────
export const gbp = (n) => `£${n.toLocaleString("en-GB")}`;

export const priceLine = (tier) =>
  `${gbp(tier.price)}${tier.period === "one-off" ? "" : tier.period} ${tier.note}`;

// Metrics — ONE claim per metric across the whole site. Only metrics the
// owner can verify belong here. These render server-side as final numbers.
export const METRICS = [
  { value: "2019", label: "Founded", suffix: "" },
  { value: "6", label: "Core services", suffix: "" },
  { value: "33", label: "Free guides published", suffix: "" },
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
