// @ts-nocheck
// Pricing view models are derived from pricingData.ts. Keep all public amounts
// in that file so the homepage and /pricing cannot drift independently.
import { allServices, subscriptionPlans } from "./pricingData";

const canonicalCatalog = [...allServices, ...subscriptionPlans];

export const SERVICE_CATEGORIES = [
  { id: "all", label: "All Services", emoji: "✦" },
  { id: "web", label: "Websites", emoji: "🌐" },
  { id: "mobile", label: "Mobile Apps", emoji: "📱" },
  { id: "ecommerce", label: "E-Commerce", emoji: "🛒" },
  { id: "ai", label: "AI & Automation", emoji: "🤖" },
  { id: "software", label: "Custom Software", emoji: "💻" },
  { id: "marketing", label: "SEO & Marketing", emoji: "📈" },
  { id: "design", label: "Design & Branding", emoji: "🎨" },
  { id: "retainer", label: "Monthly Retainers", emoji: "🔄" },
  { id: "support", label: "Support & Maintenance", emoji: "🛠️" },
];

const byId = new Map(canonicalCatalog.map((service) => [service.id, service]));
const gradients = {
  web: "from-[#4F46E5] to-[#06B6D4]",
  mobile: "from-[#9333EA] to-[#EC4899]",
  ai: "from-[#06B6D4] to-[#10B981]",
  seo: "from-[#10B981] to-[#06B6D4]",
  ecommerce: "from-[#F59E0B] to-[#EF4444]",
  software: "from-[#8B5CF6] to-[#EC4899]",
  marketing: "from-[#10B981] to-[#06B6D4]",
  design: "from-[#EC4899] to-[#9333EA]",
  retainer: "from-[#F59E0B] to-[#EF4444]",
  support: "from-[#06B6D4] to-[#4F46E5]",
};

function tierFrom(service) {
  return {
    name: service.name,
    price: service.price,
    priceMax: service.priceMax ?? null,
    priceNote:
      service.priceMax
        ? "project range"
        : service.period === "monthly"
        ? "/month"
        : service.period === "starting from"
          ? "from"
          : service.period === "one-time"
            ? "one-off"
            : service.period,
    badge: service.popular ? "Most Popular" : service.badge ?? null,
    timeline: "Timing confirmed in the written proposal",
    features: service.features ?? [],
  };
}

function group(id, category, title, tagline, href, ids) {
  const source = ids.map((serviceId) => byId.get(serviceId)).filter(Boolean);
  if (!source.length) return null;
  return {
    id,
    category,
    name: title,
    tagline,
    gradient: gradients[category] ?? gradients.software,
    href,
    isMonthly: source.every((service) => service.period === "monthly"),
    tiers: source.map(tierFrom),
  };
}

const homepageGroups = [
  group("web", "web", "Website Design", "Website packages and custom builds.", "/services/website-design", ["starter-website", "business-website", "custom-advanced-build"]),
  group("mobile", "mobile", "Mobile Apps", "Mobile app add-ons and development.", "/services/mobile-apps", ["mobile-app-addon"]),
  group("ai", "ai", "AI & Automation", "Automation and AI services.", "/services/ai-automation", ["ai-chatbot-integration", "automation-workflows"]),
  group("seo", "marketing", "SEO & Marketing", "Monthly SEO and growth services.", "/services/seo-marketing", ["seo-monthly-retainer"]),
  group("ecommerce", "ecommerce", "E-Commerce", "Online store setup.", "/services/e-commerce", ["e-commerce-website"]),
].filter(Boolean);

function categoryFor(service) {
  if (service.id === "e-commerce-website") return "ecommerce";
  if (service.id === "mobile-app-addon") return "mobile";
  if (["ai-chatbot-integration", "automation-workflows"].includes(service.id)) return "ai";
  if (service.id === "seo-monthly-retainer") return "seo";
  if (service.category === "website") return "web";
  if (service.category === "development") return "software";
  if (service.category === "marketing") return "marketing";
  if (service.category === "design") return "design";
  if (service.category === "support") return service.period === "monthly" ? "support" : "support";
  if (service.category === "subscription") return "retainer";
  return "software";
}

const extraGroups = canonicalCatalog
  .filter((service) => !homepageGroups.some((item) => item.tiers.some((tier) => tier.name === service.name)))
  .map((service) => ({
    id: service.id,
    category: categoryFor(service),
    name: service.name,
    tagline: service.description,
    gradient: gradients[categoryFor(service)] ?? gradients.software,
    href: "/services",
    isMonthly: service.period === "monthly",
    tiers: [tierFrom(service)],
  }));

export const ALL_SERVICES = [...homepageGroups, ...extraGroups];

// The old hand-entered bundle totals did not match the canonical service data.
// Keep bundles unavailable until their discount totals are derived and tested.
export const PREMADE_BUNDLES = [];

export const formatPrice = (price, note) => {
  const amount = `£${Number(price).toLocaleString("en-GB")}`;
  return note ? `${amount} ${note}` : amount;
};

export const getServicesByCategory = (categoryId) => {
  if (categoryId === "all") return ALL_SERVICES;
  return ALL_SERVICES.filter((service) => service.category === categoryId);
};
