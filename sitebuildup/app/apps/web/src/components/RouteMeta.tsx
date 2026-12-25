// @ts-nocheck
"use client";
import { useEffect } from "react";

// Per-route <title> and meta description. The root layout ships a strong
// default; this overrides it per route so every page has a unique,
// keyword-targeted head (audit finding: every route shipped the same title).
const ROUTE_META = {
  "/": {
    title:
      "SiteBuildUp | Website Design, Mobile Apps & AI Automation for UK Businesses — From £795",
    description:
      "UK digital agency building conversion-focused custom websites from £795, mobile apps from £4,997 and AI automation from £1,497. Fixed prices, no hourly billing.",
  },
  "/services": {
    title: "Digital Services: Websites, Apps, AI & SEO | SiteBuildUp",
    description:
      "Explore 30+ productised services — website design, mobile apps, AI automation, e-commerce and SEO. Fixed prices, no hourly billing.",
  },
  "/services/website-design": {
    title: "Website Design Services UK — From £795 | SiteBuildUp",
    description:
      "Professional website design from £795. Mobile-responsive, SEO-optimised sites that convert. Fixed-price quotes, 1-week delivery available.",
  },
  "/services/mobile-apps": {
    title: "Mobile App Development UK — From £4,997 | SiteBuildUp",
    description:
      "iOS and Android apps from £4,997 using React Native. MVP to enterprise, App Store submission included. 8–10 week delivery.",
  },
  "/services/ai-automation": {
    title: "AI Automation for Business — From £1,497 | SiteBuildUp",
    description:
      "AI workflow automation, chatbots and lead capture from £1,497. Typical payback 6–10 weeks. Free workflow assessment.",
  },
  "/services/seo-marketing": {
    title: "SEO Services UK — Monthly Packages From £499 | SiteBuildUp",
    description:
      "Technical SEO, content strategy and local SEO from £499/month. Realistic timelines, honest reporting, no lock-in contracts.",
  },
  "/services/generative-engine-optimisation": {
    title: "Generative Engine Optimisation UK — Get Cited by AI | SiteBuildUp",
    description:
      "GEO services from £499/month. Get your business cited by ChatGPT, Perplexity and Google AI Overviews. Prompt tracking, content rewrites and citation monitoring.",
  },
  "/services/e-commerce": {
    title: "E-commerce Website Development UK — From £1,995 | SiteBuildUp",
    description:
      "Online stores from £1,995 on Shopify, WooCommerce or custom builds. Checkout optimisation and abandoned cart recovery included.",
  },
  "/pricing": {
    title: "Pricing — Websites £795+, Apps £4,997+, SEO £499/mo | SiteBuildUp",
    description:
      "Transparent pricing for every service. Fixed-price projects and monthly packages. No hidden costs, 30-day money-back guarantee.",
  },
  "/price-comparison": {
    title: "Our Prices vs UK Market Rates — Save 29–70% | SiteBuildUp",
    description:
      "Compare our prices against UK agency and freelancer market rates. Websites, apps, AI automation and SEO — published openly.",
  },
  "/about": {
    title: "About SiteBuildUp | UK Digital Agency",
    description:
      "Who we are: a UK-based digital practice founded in 2019. Fixed prices, honest advice, and you always talk to the person doing the work.",
  },
  "/contact": {
    title: "Contact SiteBuildUp | Free Strategy Call",
    description:
      "Get in touch: hello@sitebuildup.co.uk or 07842 630368. Free 30-minute strategy call, no obligation.",
  },
  "/blog": {
    title: "Blog — Web Design, SEO, AI & E-commerce Guides | SiteBuildUp",
    description:
      "30+ in-depth guides: how to build a website, complete SEO playbook, page speed, AI automation and pricing guides for UK businesses.",
  },
  "/portfolio": {
    title: "Portfolio & Case Studies | SiteBuildUp",
    description:
      "Real projects and measurable results — websites, apps and AI automation for UK businesses.",
  },
  "/book-consultation": {
    title: "Book a Free Strategy Call | SiteBuildUp",
    description:
      "Free 30-minute consultation: get a digital roadmap and fixed-price quote. No obligation, no sales pressure.",
  },
  "/competitor-checker": {
    title: "Free Website Audit Tool — Check Any Site Instantly | SiteBuildUp",
    description:
      "Run a free 17-point audit on any website — SEO, technical health, AI visibility and social sharing. Instant results.",
  },
  "/bundle-builder": {
    title: "Bundle Builder — Combine Services & Save Up to 25% | SiteBuildUp",
    description:
      "Build your own package: combine websites, apps, AI automation and SEO. Bundle discounts applied automatically.",
  },
  "/quote-calculator": {
    title: "Instant Quote Calculator | SiteBuildUp",
    description:
      "Get an instant estimate for your website, app or automation project. Fixed-price quote within 24 hours.",
  },
  "/privacy": {
    title: "Privacy Policy | SiteBuildUp",
    description: "How SiteBuildUp collects, uses and protects your data.",
  },
  "/terms": {
    title: "Terms & Conditions | SiteBuildUp",
    description: "Terms of service for SiteBuildUp projects and subscriptions.",
  },
  "/cookies": {
    title: "Cookie Policy | SiteBuildUp",
    description: "How SiteBuildUp uses cookies and your choices.",
  },
};

export default function RouteMeta() {
  useEffect(() => {
    const update = () => {
      const pathname = window.location.pathname;
      const exact = ROUTE_META[pathname];
      let meta = exact;
      if (!meta) {
        const match = Object.keys(ROUTE_META)
          .filter((r) => r !== "/" && pathname.startsWith(r))
          .sort((a, b) => b.length - a.length)[0];
        meta = match ? ROUTE_META[match] : null;
      }
      if (meta) {
        document.title = meta.title;
        const desc = document.querySelector('meta[name="description"]');
        if (desc) desc.setAttribute("content", meta.description);
      }
    };

    update();
    // Re-run on client-side navigations
    const originalPushState = window.history.pushState;
    window.history.pushState = function (...args) {
      originalPushState.apply(this, args);
      update();
    };
    window.addEventListener("popstate", update);
    return () => {
      window.history.pushState = originalPushState;
      window.removeEventListener("popstate", update);
    };
  }, []);

  return null;
}
