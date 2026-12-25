// @ts-nocheck
// ONE PRICE LIST, derived — this file used to be a second, hand-kept
// catalogue (20 services, 65 tiers) whose prices disagreed with
// /services and the Bundle Builder (it quoted £2,495 for a website the
// services page sells at £1,595). It now derives everything from the two
// canonical files: numbers from priceList.ts (guarded against
// masterServices.ts by scripts/check-prices.mjs), features, timelines and
// icons from masterServices.ts. There is nothing to type twice, so the
// homepage, /pricing, the service pages and llms.txt cannot drift apart.

import { PRICE_LIST } from "./priceList";
import { masterServices } from "./masterServices";

const CATEGORY_SLUGS = {
  Development: "development",
  "E-Commerce": "ecommerce",
  "AI & Automation": "ai-automation",
  "Business Tools": "business-tools",
  Mobile: "mobile",
  Marketing: "marketing",
  Design: "design",
  Support: "support",
};

const CATEGORY_EMOJI = {
  development: "💻",
  ecommerce: "🛒",
  "ai-automation": "🤖",
  "business-tools": "🔧",
  mobile: "📱",
  marketing: "📈",
  design: "🎨",
  support: "🔄",
};

export const SERVICE_CATEGORIES = [
  { id: "all", label: "All Services", emoji: "✦" },
  ...[...new Set(PRICE_LIST.map((s) => s.category))].map((category) => ({
    id: CATEGORY_SLUGS[category] || category.toLowerCase(),
    label: category,
    emoji: CATEGORY_EMOJI[CATEGORY_SLUGS[category]] || "✦",
  })),
];

/** Detail page per canonical service (the seven without one get one too). */
const SERVICE_HREFS = {
  "web-development": "/services/website-design",
  "ecommerce-development": "/services/e-commerce",
  "ai-chatbot-integration": "/services/ai-automation",
  "backend-development": "/services/backend-development",
  "frontend-development": "/services/frontend-development",
  "booking-system": "/services/booking-systems",
  "crm-setup": "/services/crm-setup",
  "automation-workflows": "/services/business-automation",
  "membership-systems": "/services/membership-portals",
  "mobile-app-development": "/services/mobile-apps",
  "seo-marketing": "/services/seo-marketing",
  "answer-engine-optimisation": "/services/answer-engine-optimisation",
  "generative-engine-optimisation": "/services/generative-engine-optimisation",
  "design-services": "/services/design-services",
  "hosting-support": "/services/hosting-support",
};

/* Bundle Builder purple family only — the cyan/pink rotations that lived here
   escaped the site-wide colour unification because they sat in this adapter. */
const SERVICE_GRADIENTS = {
  "web-development": "from-[#9333EA] to-[#4F46E5]",
  "ecommerce-development": "from-[#7C3AED] to-[#9333EA]",
  "ai-chatbot-integration": "from-[#4F46E5] to-[#9333EA]",
  "backend-development": "from-[#9333EA] to-[#7C3AED]",
  "frontend-development": "from-[#A855F7] to-[#9333EA]",
  "booking-system": "from-[#7C3AED] to-[#4F46E5]",
  "crm-setup": "from-[#9333EA] to-[#A855F7]",
  "automation-workflows": "from-[#4F46E5] to-[#7C3AED]",
  "membership-systems": "from-[#A855F7] to-[#7C3AED]",
  "mobile-app-development": "from-[#9333EA] to-[#4F46E5]",
  "seo-marketing": "from-[#7C3AED] to-[#9333EA]",
  "answer-engine-optimisation": "from-[#4F46E5] to-[#9333EA]",
  "generative-engine-optimisation": "from-[#9333EA] to-[#7C3AED]",
  "design-services": "from-[#A855F7] to-[#9333EA]",
  "hosting-support": "from-[#7C3AED] to-[#9333EA]",
};

const BASIS_NOTES = {
  "one-time": "one-off",
  monthly: "/month",
  "starting from": "from",
  "project-based": "per project",
  "per page": "per page",
  "per project": "per project",
  each: "each",
  "add-on": "add-on",
};

export const ALL_SERVICES = PRICE_LIST.map((service) => {
  const master = masterServices.find((s) => s.id === service.id);
  return {
    id: service.id,
    category: CATEGORY_SLUGS[service.category] || service.category.toLowerCase(),
    name: service.name,
    tagline: master?.description || service.summary,
    gradient: SERVICE_GRADIENTS[service.id] || "from-[#9333EA] to-[#4F46E5]",
    href: SERVICE_HREFS[service.id] || "/services",
    tiers: service.tiers.map((tier, index) => {
      const masterTier = master?.tiers?.[index];
      return {
        name: tier.name,
        price: tier.price,
        priceNote: BASIS_NOTES[tier.basis] || tier.basis,
        badge: masterTier?.popular ? "Most Popular" : null,
        timeline: masterTier?.timeline || null,
        features: masterTier?.features || [],
      };
    }),
  };
});

/**
 * Flat package cards for the /pricing grid: one card per canonical tier,
 * with the icon and features /services itself publishes.
 */
export const PRICING_PACKAGES = ALL_SERVICES.flatMap((service) => {
  const master = masterServices.find((s) => s.id === service.id);
  return service.tiers.map((tier, index) => ({
    id: `${service.id}-${index}`,
    category: service.category,
    name: tier.name,
    tagline: service.tagline,
    icon: master?.icon || null,
    gradient: service.gradient,
    price: tier.price,
    priceNote: tier.priceNote,
    timeline: tier.timeline,
    popular: tier.badge === "Most Popular",
    badge: tier.badge,
    features: tier.features,
    notIncluded: [],
    results: null,
    commitment: null,
  }));
});

/**
 * Premade bundles, priced from the canonical tiers they include
 * (originalPrice is the honest sum; bundlePrice is the discounted total).
 */
export const PREMADE_BUNDLES = [
  {
    id: "startup-launch",
    name: "Startup Launch Bundle",
    tagline: "Everything to get your startup off the ground",
    badge: "🚀 Best for Startups",
    gradient: "from-[#9333EA] to-[#4F46E5]",
    originalPrice: 2905,
    bundlePrice: 2495,
    saving: 410,
    includes: [
      "Business Website (£1,595)",
      "Advanced Chatbot (£995)",
      "Branding Pack (£315)",
      "Google Business setup",
      "Social media profile setup",
    ],
    deliveryWeeks: "4–6",
    cta: "Launch My Startup",
  },
  {
    id: "scale-up",
    name: "Scale-Up Bundle",
    tagline: "For businesses ready to grow aggressively",
    badge: "📈 Most Popular Bundle",
    gradient: "from-[#10B981] to-[#9333EA]",
    originalPrice: 7984,
    bundlePrice: 6995,
    saving: 989,
    includes: [
      "Custom/Advanced Build (£3,995)",
      "Advanced Chatbot (£995)",
      "SEO Monthly Retainer — 6 months (£2,994)",
      "Analytics setup",
      "12 months priority support",
    ],
    deliveryWeeks: "8–12",
    cta: "Scale My Business",
  },
  {
    id: "ecommerce-domination",
    name: "E-Commerce Domination Bundle",
    tagline: "Build and market your online store end-to-end",
    badge: "🛒 E-Commerce Special",
    gradient: "from-[#F59E0B] to-[#EF4444]",
    originalPrice: 7989,
    bundlePrice: 6995,
    saving: 994,
    includes: [
      "Professional Store (£4,995)",
      "SEO Monthly Retainer — 6 months (£2,994)",
      "Email Marketing setup (included)",
      "Social media integration",
      "Abandoned cart automation",
      "6 months priority support",
    ],
    deliveryWeeks: "8–10",
    cta: "Build My Store",
  },
  {
    id: "mobile-first",
    name: "Mobile-First Bundle",
    tagline: "Website + App + Marketing working together",
    badge: "📱 Mobile Special",
    gradient: "from-[#4F46E5] to-[#EC4899]",
    originalPrice: 10087,
    bundlePrice: 7495,
    saving: 2592,
    includes: [
      "Business Website (£1,595)",
      "Custom Mobile App (£6,995)",
      "App Store optimisation (ASO)",
      "SEO Monthly Retainer — 3 months (£1,497)",
      "Push notification strategy",
      "12 months support",
    ],
    deliveryWeeks: "12–16",
    cta: "Go Mobile-First",
  },
  {
    id: "enterprise-digital",
    name: "Enterprise Digital Presence",
    tagline: "Complete enterprise-grade digital ecosystem",
    badge: "🏢 Enterprise",
    gradient: "from-[#9333EA] to-[#EF4444]",
    originalPrice: 26530,
    bundlePrice: 22995,
    saving: 3535,
    includes: [
      "Enterprise Store (£9,995)",
      "Custom Mobile App (£6,995)",
      "GEO Retainer — 12 months (£9,540)",
      "Dedicated project director",
    ],
    deliveryWeeks: "16–24",
    cta: "Build Enterprise Package",
  },
];

// Helper: format price
export const formatPrice = (price, note) => {
  if (price >= 1000000)
    return `£${(price / 1000000).toFixed(1)}M${note ? ` ${note}` : ""}`;
  if (price >= 1000)
    return `£${(price / 1000).toFixed(price % 1000 === 0 ? 0 : 1)}k${note ? ` ${note}` : ""}`;
  return `£${price.toLocaleString()}${note ? ` ${note}` : ""}`;
};

// Helper: get services by category
export const getServicesByCategory = (categoryId) => {
  if (categoryId === "all") return ALL_SERVICES;
  return ALL_SERVICES.filter((s) => s.category === categoryId);
};
