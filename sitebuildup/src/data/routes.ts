/**
 * Every route, with the head it must serve. Generated — edit the kit, not this file.
 *
 * No two titles repeat and none is over 60 characters; every description is between
 * 120 and 160. A test in the Studio asserts both, and `kitProblems()` refuses a
 * handover that breaks them.
 */

export interface Route { path: string; name: string; group: string; title: string; description: string }

export const ROUTES: Route[] = [
  { path: "/", name: "Home", group: "The front door", title: "Websites, apps and AI for UK businesses | SiteBuildUp", description: "Fixed-price websites from £795, apps, AI automation and SEO, built in the UK. A free 30-minute call, a written quote in a working day, no hourly billing." },
  { path: "/services", name: "Services and prices", group: "The shop window", title: "All services and fixed prices | SiteBuildUp", description: "Thirteen services and thirty-three fixed-price tiers: websites, apps, AI chat, automation, booking, CRM, design, e-commerce and support. Every price in public." },
  { path: "/services/website-design", name: "Website design", group: "Services", title: "Website design from £795, fixed price | SiteBuildUp", description: "A website in one to six weeks at a fixed price: starter £795, business £1,595, custom £3,995. Mobile-first, search-ready, quoted in writing." },
  { path: "/services/mobile-apps", name: "Mobile apps", group: "Services", title: "Mobile apps for iOS and Android from £1,595 | SiteBuildUp", description: "Add an app to an existing site from £1,595, or a fully custom iOS and Android build from £6,995. Store submission, push and offline included." },
  { path: "/services/ai-automation", name: "AI chat and automation", group: "Services", title: "AI chatbots for UK businesses from £395 | SiteBuildUp", description: "A chatbot trained on your own content from £395, an advanced version with CRM integration from £995. Multi-platform, lead capture, answers out of hours." },
  { path: "/services/seo-marketing", name: "SEO and marketing", group: "Services", title: "SEO and marketing from £499 a month | SiteBuildUp", description: "Monthly SEO from £499, Google Ads management from £240 plus ad spend, and social media management from £280. Keyword work, on-page changes and a monthly report." },
  { path: "/services/e-commerce", name: "E-commerce", group: "Services", title: "Online shops from £1,995, fixed price | SiteBuildUp", description: "A working shop from £1,995 with payments, shipping and up to 100 products; £4,995 for an unlimited catalogue; £9,995 for multi-warehouse and B2B wholesale." },
  { path: "/services/business-automation", name: "Automation workflows", group: "Services", title: "Business automation from £315, fixed price | SiteBuildUp", description: "The repetitive work, wired up: basic workflows from £315, multi-app automation with conditional logic from £795, tested before handover." },
  { path: "/pricing", name: "Pricing", group: "What it costs", title: "Every price, in public, with VAT stated | SiteBuildUp", description: "The whole catalogue on one page: 13 services, 33 tiers, bundle discounts of 10, 15 and 25 per cent, and a statement of whether each price includes VAT." },
  { path: "/pricing-pdf", name: "The pricing guide", group: "What it costs", title: "Download the full pricing guide (PDF) | SiteBuildUp", description: "The complete service catalogue as a PDF: every tier, every delivery window, every bundle discount, so it can be read without a call or an email address." },
  { path: "/quote-calculator", name: "Quote calculator", group: "What it costs", title: "Work out what your project costs | SiteBuildUp", description: "Pick the services and tiers you need and see the list total, the bundle discount and the total before you speak to anyone. No email required to see a number." },
  { path: "/comparison", name: "Compare the routes", group: "What it costs", title: "DIY, freelancer or agency: what each costs | SiteBuildUp", description: "What a site really costs each way in 2026: a builder at £240–£360 a year, a freelancer at £1,000–£3,000, an agency at £3,000–£12,000, and us." },
  { path: "/bundle-builder", name: "Bundle builder", group: "What it costs", title: "Build a bundle and see the saving | SiteBuildUp", description: "Two services take 10 per cent off, three take 15, and an enterprise bundle takes 25. The list total, the discount and the total update as you choose." },
  { path: "/book-consultation", name: "Book a call", group: "Getting started", title: "Book a free 30-minute strategy call | SiteBuildUp", description: "Thirty minutes, no charge, no obligation: we ask what the business needs and you get a written quote in one working day. Or email us instead." },
  { path: "/contact", name: "Contact", group: "Getting started", title: "Contact SiteBuildUp | SiteBuildUp", description: "Email, phone and office hours, with the response time we promise. Complaints go to the same address and are answered within five working days." },
  { path: "/demo", name: "Demo", group: "Getting started", title: "See the work, running | SiteBuildUp", description: "Live examples rather than screenshots: what was built, when, for whom, and one measured result with the date it was measured." },
  { path: "/about", name: "About", group: "Who says it", title: "About SiteBuildUp: who you are dealing with | SiteBuildUp", description: "The business, when it started, how it prices, and the names and faces of the people who do the work — with a link to each person, not a set of initials." },
  { path: "/team", name: "Team", group: "Who says it", title: "The people who build your site | SiteBuildUp", description: "Every person on the team with a real photograph, a role and a LinkedIn profile, so a stranger can check who they are about to pay." },
  { path: "/blog", name: "Writing", group: "The writing", title: "Guides on websites, search and AI | SiteBuildUp", description: "Thirty-three free guides on what a website costs, how search actually works and where AI helps a small business — written by a named author, with dates." },
  { path: "/blog/seo-guide-uk-2026", name: "The SEO guide", group: "The writing", title: "SEO in the UK in 2026: a working guide | SiteBuildUp", description: "What actually moves a small business up the results in 2026: the eight pillars, the checks worth running, and the ones that are a waste of the budget." },
  { path: "/privacy", name: "Privacy", group: "The small print", title: "Privacy notice | SiteBuildUp", description: "What we collect, why, how long we keep it, who processes it, and how to ask for a copy or a deletion. Written from the config, with the lawful basis named." },
  { path: "/terms", name: "Terms", group: "The small print", title: "Terms of business | SiteBuildUp", description: "Delivery windows, the payment schedule, one cancellation policy, one guarantee, the liability cap, and that intellectual property passes on full payment." },
  { path: "/cookies", name: "Cookies", group: "The small print", title: "Cookies on this site | SiteBuildUp", description: "Each cookie by name, purpose and duration — and if none are set before you consent, that is what this page says, rather than a banner that assumes agreement." },
];

export const routeFor = (path: string): Route | undefined => ROUTES.find((route) => route.path === path);
