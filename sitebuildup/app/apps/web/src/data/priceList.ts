// THE PRICE LIST — the only place a number lives.
//
// `masterServices.ts` is what `/services` renders: 13 services, 33 tiers, read off
// the live page on 21 December 2026, plus AEO and GEO added 23 December 2026 —
// 15 services, 37 tiers. It carries icons, features and long copy, so
// it cannot be imported by a build step that has no React. This file is the same
// numbers with nothing else attached: a script (`scripts/check-prices.mjs`) fails
// the build when the two disagree, so the site can quote a price and be wrong, or
// quote one of these, but not both.
//
// Every page, the footer, llms.txt and the ad copy read from here.

export type PriceBasis =
  | "one-time"
  | "starting from"
  | "project-based"
  | "per page"
  | "per project"
  | "each"
  | "add-on"
  | "monthly";

export type PriceTier = {
  name: string;
  price: number;
  basis: PriceBasis;
  /** As `/services` prints it: "£1,595". */
  display: string;
};

export type PriceService = {
  id: string;
  name: string;
  category: string;
  /** One honest sentence for llms.txt and structured data. */
  summary: string;
  tiers: PriceTier[];
};

/** The 15 services and 37 tiers, in the order `/services` lists them. */
export const PRICE_LIST: PriceService[] = [
  {
    id: "web-development",
    name: "Web Development",
    category: "Development",
    summary: "Custom websites from a £795 starter site to advanced builds — mobile-responsive, SEO set up, fixed-price.",
    tiers: [
      { name: "Starter Website", price: 795, basis: "one-time", display: "£795" },
      { name: "Business Website", price: 1595, basis: "one-time", display: "£1,595" },
      { name: "Custom/Advanced Build", price: 3995, basis: "starting from", display: "£3,995" },
    ],
  },
  {
    id: "ecommerce-development",
    name: "E-Commerce Development",
    category: "E-Commerce",
    summary: "Online stores from £1,995 with checkout, payments and stock management set up for you.",
    tiers: [
      { name: "E-Commerce Website", price: 1995, basis: "one-time", display: "£1,995" },
      { name: "Professional Store", price: 4995, basis: "one-time", display: "£4,995" },
      { name: "Enterprise Store", price: 9995, basis: "one-time", display: "£9,995" },
    ],
  },
  {
    id: "ai-chatbot-integration",
    name: "AI Chatbot Integration",
    category: "AI & Automation",
    summary: "Chatbots for your website that answer customer questions and capture leads, from £395.",
    tiers: [
      { name: "Basic Chatbot", price: 395, basis: "starting from", display: "£395" },
      { name: "Advanced Chatbot", price: 995, basis: "starting from", display: "£995" },
    ],
  },
  {
    id: "backend-development",
    name: "Backend Development",
    category: "Development",
    summary: "Server-side systems: databases, APIs, accounts and integrations for your application.",
    tiers: [
      { name: "Basic Backend", price: 795, basis: "starting from", display: "£795" },
      { name: "Advanced Backend", price: 1595, basis: "starting from", display: "£1,595" },
    ],
  },
  {
    id: "frontend-development",
    name: "Frontend Development",
    category: "Development",
    summary: "The user-facing side of your product — fast, accessible interfaces built in modern frameworks.",
    tiers: [
      { name: "Basic Frontend", price: 595, basis: "starting from", display: "£595" },
      { name: "Advanced Frontend", price: 1295, basis: "starting from", display: "£1,295" },
    ],
  },
  {
    id: "booking-system",
    name: "Booking System Integration",
    category: "Business Tools",
    summary: "Online booking and scheduling for appointments, classes and services, integrated with your site.",
    tiers: [
      { name: "Basic Booking", price: 395, basis: "project-based", display: "£395" },
      { name: "Professional Booking", price: 1195, basis: "project-based", display: "£1,195" },
    ],
  },
  {
    id: "crm-setup",
    name: "CRM Setup & Configuration",
    category: "Business Tools",
    summary: "CRM configured around how you sell: pipelines, automation and reporting your team will use.",
    tiers: [
      { name: "CRM Setup", price: 555, basis: "starting from", display: "£555" },
      { name: "Advanced CRM", price: 1295, basis: "starting from", display: "£1,295" },
    ],
  },
  {
    id: "automation-workflows",
    name: "Automation Workflows",
    category: "Business Tools",
    summary: "Repetitive admin automated: workflows that move data between your tools and do the busywork.",
    tiers: [
      { name: "Basic Automation", price: 315, basis: "starting from", display: "£315" },
      { name: "Advanced Automation", price: 795, basis: "starting from", display: "£795" },
    ],
  },
  {
    id: "membership-systems",
    name: "Membership/Portal Systems",
    category: "Business Tools",
    summary: "Members-only areas and portals with accounts, permissions and gated content.",
    tiers: [
      { name: "Basic Membership", price: 1195, basis: "starting from", display: "£1,195" },
      { name: "Advanced Membership", price: 2995, basis: "starting from", display: "£2,995" },
    ],
  },
  {
    id: "mobile-app-development",
    name: "Mobile App Development",
    category: "Mobile",
    summary: "iOS and Android apps, from a £1,595 add-on to a custom build with backend and dashboard.",
    tiers: [
      { name: "Mobile App Add-On", price: 1595, basis: "starting from", display: "£1,595" },
      { name: "Custom Mobile App", price: 6995, basis: "starting from", display: "£6,995" },
    ],
  },
  {
    id: "seo-marketing",
    name: "SEO & Digital Marketing",
    category: "Marketing",
    summary: "SEO retainers, Google Ads and social media management that compound, measured monthly.",
    tiers: [
      { name: "SEO Monthly Retainer", price: 499, basis: "monthly", display: "£499" },
      { name: "Google Ads Management", price: 240, basis: "monthly", display: "£240" },
      { name: "Social Media Management", price: 280, basis: "monthly", display: "£280" },
    ],
  },
  {
    id: "answer-engine-optimisation",
    name: "Answer Engine Optimisation (AEO)",
    category: "Marketing",
    summary: "Win the answer box: featured snippets, knowledge panels and direct answers in Google and AI Overviews.",
    tiers: [
      { name: "AEO Audit & Roadmap", price: 395, basis: "starting from", display: "£395" },
      { name: "AEO Retainer", price: 795, basis: "monthly", display: "£795" },
    ],
  },
  {
    id: "generative-engine-optimisation",
    name: "Generative Engine Optimisation (GEO)",
    category: "Marketing",
    summary: "Get cited and recommended inside AI answers — ChatGPT, Gemini, Perplexity and Google AI Overviews.",
    tiers: [
      { name: "GEO Audit & Roadmap", price: 395, basis: "starting from", display: "£395" },
      { name: "GEO Retainer", price: 795, basis: "monthly", display: "£795" },
    ],
  },
  {
    id: "design-services",
    name: "Design & Creative Services",
    category: "Design",
    summary: "Branding, landing pages, UX/UI and content that make your offer look as good as it is.",
    tiers: [
      { name: "Branding Pack", price: 315, basis: "one-time", display: "£315" },
      { name: "Landing Page Design", price: 395, basis: "per page", display: "£395" },
      { name: "UX/UI Design Package", price: 520, basis: "per project", display: "£520" },
      { name: "Content Creation", price: 120, basis: "per project", display: "£120" },
      { name: "Custom Graphics", price: 40, basis: "each", display: "£40" },
    ],
  },
  {
    id: "hosting-support",
    name: "Hosting & Support Services",
    category: "Support",
    summary: "Hosting, maintenance and express delivery add-ons that keep your site fast and safe.",
    tiers: [
      { name: "Website Hosting", price: 20, basis: "monthly", display: "£20" },
      { name: "Website Maintenance", price: 60, basis: "monthly", display: "£60" },
      { name: "Express Delivery", price: 795, basis: "add-on", display: "£795" },
    ],
  },
];

export type PricedTier = PriceTier & { service: string; serviceId: string };

/** Every tier on the site, flattened, for filtering and sorting. */
export const ALL_TIERS: PricedTier[] = PRICE_LIST.flatMap((service) =>
  service.tiers.map((tier) => ({ ...tier, service: service.name, serviceId: service.id })),
);

export const SERVICE_COUNT = PRICE_LIST.length;
export const TIER_COUNT = ALL_TIERS.length;

export const gbp = (n: number): string => `£${n.toLocaleString("en-GB")}`;

/** "£1,595 one-off" — the basis in words a person reads, not the CMS's word. */
const BASIS_WORDS: Record<PriceBasis, string> = {
  "one-time": "one-off",
  "starting from": "from",
  "project-based": "per project",
  "per page": "per page",
  "per project": "per project",
  each: "each",
  "add-on": "add-on",
  monthly: "per month",
};

export const basisWords = (basis: PriceBasis): string => BASIS_WORDS[basis] ?? basis;

export const priceText = (tier: PriceTier): string =>
  `${gbp(tier.price)} ${basisWords(tier.basis)}`.replace(/\s+/g, " ").trim();

export const isRecurring = (tier: PriceTier): boolean => tier.basis === "monthly";

export const findService = (id: string): PriceService | undefined =>
  PRICE_LIST.find((service) => service.id === id);

/** The cheapest tier of a service: what "from £795" is allowed to mean. */
export function fromPrice(id: string): number {
  const service = findService(id);
  if (!service || service.tiers.length === 0) throw new Error(`no service called ${id}`);
  return Math.min(...service.tiers.map((tier) => tier.price));
}

/** "From £795", or "From £240/month" when the cheapest tier is a retainer. */
export function fromLabel(id: string): string {
  const service = findService(id);
  if (!service || service.tiers.length === 0) throw new Error(`no service called ${id}`);
  const cheapest = service.tiers.reduce((lowest, tier) => (tier.price < lowest.price ? tier : lowest));
  return `From ${gbp(cheapest.price)}${cheapest.basis === "monthly" ? "/month" : ""}`;
}

export const SERVICE_FROM: Record<string, number> = Object.fromEntries(
  PRICE_LIST.map((service) => [service.id, fromPrice(service.id)]),
);

/** The hero's "websites from £795" — derived, never typed. */
export const WEBSITE_FROM = fromPrice("web-development");

/** The cheapest thing sold at all, which is why the hero may not say "from £795" alone. */
export const CHEAPEST_ONE_OFF: PricedTier = ALL_TIERS.filter((tier) => !isRecurring(tier)).reduce(
  (cheapest, tier) => (tier.price < cheapest.price ? tier : cheapest),
);
