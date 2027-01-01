// The pages a crawler is allowed to see, in the order they matter.
//
// robots.txt, sitemap.xml and llms.txt were three static files in `public/`, each
// with its own idea of the site: the sitemap listed pages that had been deleted,
// the robots file missed nine routes that had been added, and llms.txt quoted a
// price list that no page renders. All three are generated from this file now, so
// a route is added once and every crawler file agrees.
//
// The blog is not listed here: those folders are read off the filesystem, so a new
// post is in the sitemap the moment its folder exists.

import { SERVICE_AREAS } from "./locations";

export type Changefreq = "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";

export type SiteRoute = {
  path: string;
  priority: number;
  changefreq: Changefreq;
  /** What the page is, in one line, for llms.txt. */
  line: string;
};

/** Everything public, most important first. */
export const SITE_ROUTES: SiteRoute[] = [
  { path: "/", priority: 1.0, changefreq: "weekly", line: "Home: what we build, starting prices, how to book a call" },
  { path: "/services", priority: 0.9, changefreq: "weekly", line: "Every service with its tiers and prices" },
  { path: "/enterprise", priority: 0.8, changefreq: "monthly", line: "For larger organisations: platforms, e-commerce and apps at fixed prices, written proposals and contracts" },
  { path: "/faq", priority: 0.8, changefreq: "monthly", line: "Frequently asked questions: who we are, costs, timelines, WordPress, redesigns, areas served" },
  { path: "/locations", priority: 0.9, changefreq: "monthly", line: "Areas we serve: UK cities and nations, and international countries — same fixed prices everywhere" },
  ...SERVICE_AREAS.map((area) => ({
    path: `/locations/${area.slug}`,
    priority: area.kind === "city" ? 0.8 : 0.7,
    changefreq: "monthly" as const,
    line: `Websites, apps and AI for ${area.name} businesses — fixed prices, remote delivery, how it works`,
  })),
  { path: "/services/website-design", priority: 0.9, changefreq: "monthly", line: "Website design and development" },
  { path: "/services/mobile-apps", priority: 0.9, changefreq: "monthly", line: "iOS and Android apps" },
  { path: "/services/ai-automation", priority: 0.9, changefreq: "monthly", line: "AI automation and agents" },
  { path: "/services/business-automation", priority: 0.8, changefreq: "monthly", line: "Business process automation" },
  { path: "/services/e-commerce", priority: 0.8, changefreq: "monthly", line: "E-commerce stores" },
  { path: "/services/seo-marketing", priority: 0.8, changefreq: "monthly", line: "SEO and digital marketing" },
  {
    path: "/services/generative-engine-optimisation",
    priority: 0.8,
    changefreq: "monthly",
    line: "Being quoted by AI assistants: generative engine optimisation",
  },
  {
    path: "/services/answer-engine-optimisation",
    priority: 0.8,
    changefreq: "monthly",
    line: "Being the answer: featured snippets, panels and AI Overviews (AEO)",
  },
  {
    path: "/services/backend-development",
    priority: 0.8,
    changefreq: "monthly",
    line: "Backend development: databases, APIs and integrations",
  },
  {
    path: "/services/frontend-development",
    priority: 0.8,
    changefreq: "monthly",
    line: "Frontend development: fast, accessible interfaces",
  },
  {
    path: "/services/booking-systems",
    priority: 0.8,
    changefreq: "monthly",
    line: "Booking systems: online scheduling with payments and reminders",
  },
  {
    path: "/services/crm-setup",
    priority: 0.8,
    changefreq: "monthly",
    line: "CRM setup and configuration, around how you sell",
  },
  {
    path: "/services/membership-portals",
    priority: 0.8,
    changefreq: "monthly",
    line: "Membership and portal systems with gated content",
  },
  {
    path: "/services/design-services",
    priority: 0.8,
    changefreq: "monthly",
    line: "Design services: branding, landing pages, UX/UI and content",
  },
  {
    path: "/services/hosting-support",
    priority: 0.8,
    changefreq: "monthly",
    line: "Hosting, maintenance and express delivery",
  },
  { path: "/pricing", priority: 0.9, changefreq: "monthly", line: "The whole price list on one page" },
  { path: "/pricing-pdf", priority: 0.6, changefreq: "monthly", line: "The price list as a PDF" },
  { path: "/quote-calculator", priority: 0.7, changefreq: "monthly", line: "A quote from six questions" },
  { path: "/comparison", priority: 0.7, changefreq: "monthly", line: "How we compare with other agencies" },
  { path: "/price-comparison", priority: 0.7, changefreq: "monthly", line: "What the same job costs elsewhere" },
  { path: "/bundle-builder", priority: 0.7, changefreq: "monthly", line: "Building a bundle of services" },
  { path: "/portfolio", priority: 0.9, changefreq: "weekly", line: "Work we have done, with the client's name on it" },
  { path: "/industries", priority: 0.7, changefreq: "monthly", line: "The sectors we work in" },
  { path: "/technology", priority: 0.6, changefreq: "monthly", line: "The stack we build on" },
  { path: "/about", priority: 0.7, changefreq: "monthly", line: "Who we are" },
  { path: "/team", priority: 0.6, changefreq: "monthly", line: "The people doing the work" },
  { path: "/careers", priority: 0.6, changefreq: "weekly", line: "Open roles" },
  { path: "/resources", priority: 0.7, changefreq: "weekly", line: "Guides and tools" },
  { path: "/blog", priority: 0.8, changefreq: "weekly", line: "The writing, newest first" },
  { path: "/competitor-checker", priority: 0.7, changefreq: "monthly", line: "Compare your site with a competitor's" },
  { path: "/demo", priority: 0.6, changefreq: "monthly", line: "Sample builds you can click through" },
  { path: "/book-consultation", priority: 0.8, changefreq: "monthly", line: "Book the free 30-minute call" },
  { path: "/contact", priority: 0.8, changefreq: "monthly", line: "Phone, email and the contact form" },
  { path: "/privacy", priority: 0.3, changefreq: "yearly", line: "Privacy policy" },
  { path: "/accessibility", priority: 0.3, changefreq: "yearly", line: "Accessibility statement: what we aim for, known limits, how to report a problem" },
  { path: "/terms", priority: 0.3, changefreq: "yearly", line: "Terms of service" },
  { path: "/cookies", priority: 0.3, changefreq: "yearly", line: "Cookie policy" },
];

/**
 * Paths a crawler must not index.
 *
 * These are the pages behind a sign-in or a payment, plus the API. They were
 * listed three times, differently, in the old robots.txt; there is one list now.
 */
export const PRIVATE_PATHS = [
  "/admin/",
  "/api/",
  "/account/",
  "/client-portal/",
  "/teams/",
  "/messages/",
  "/notifications/",
  "/files/",
  "/app/",
  "/analytics/",
  "/performance-dashboard/",
  "/proposals/",
  "/contracts/",
  "/payment-success/",
  "/test",
];

/** The AI crawlers, named so they are not left to guess. */
export const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-Web",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

/** A blog post's slug, from its folder name. Kept here so the sitemap and llms.txt agree. */
export type BlogSlug = string;
