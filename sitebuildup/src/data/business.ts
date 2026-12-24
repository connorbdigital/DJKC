/**
 * One business, one price list. Generated — edit the kit, not this file.
 *
 * Every price the site prints renders from here: the hero, /pricing, /services,
 * each service page, the bundle builder and the schema. If a number is not in this
 * file it is not a price the business has.
 */

export const BUSINESS = {
  name: "SiteBuildUp",
  legalName: null,
  email: "hello@sitebuildup.co.uk",
  phone: "07842 630368",
  /** The trading address, as the app carries it. Empty until the owner supplies one. */
  address: "71-75 Shelton Street, Covent Garden, London, WC2H 9JQ, United Kingdom",
  hours: "Monday to Friday, 09:00–17:30 (UK)",
  complaints: "Email the address above with “complaint” in the subject; we answer within 5 working days.",
  founded: 2019,
  site: "https://sitebuildup.co.uk",
  call: { minutes: 30, costs: "nothing", next: "You get a written quote within one working day." },
} as const;

export type Unit = "one-off" | "month" | "page" | "project" | "add-on" | "each";

export const UNIT_LABEL: Record<Unit, string> = {
  "one-off": "one-off",
  "month": "per month",
  "page": "per page",
  "project": "per project",
  "add-on": "add-on",
  "each": "each",
};

export interface Tier { name: string; price: number; unit: Unit; lead: string }
export interface Service { id: string; name: string; category: string; href: string | null; tiers: Tier[] }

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

export const BUNDLES = [
  { services: 2, off: 10 },
  { services: 3, off: 15 },
  { services: 25, off: 25 },
] as const;

/** Websites start here. The hero may say this and nothing else. */
export const WEBSITE_FROM = 795;

/** The footer. Returns nothing until there is an address, rather than a placeholder. */
export function footerBlock(): string {
  const parts = [BUSINESS.name, BUSINESS.email, BUSINESS.phone].filter(Boolean);
  if (BUSINESS.address) parts.push(BUSINESS.address);
  return parts.join(" · ");
}

/** "£1,595 one-off", "£499 per month" — the one formatter the site uses. */
export function priceLabel(price: number, unit: Unit): string {
  return `£${price.toLocaleString("en-GB")} ${UNIT_LABEL[unit]}`;
}
