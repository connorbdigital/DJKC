// @ts-nocheck
// All service amounts and included features derive from pricingData.ts.
// Groups are presentation categories; each displayed tier is a real catalogue item,
// not a fabricated bundle or discounted package.
import { getServiceById } from "./pricingData";

const groups = [
  { id: "web-development", title: "Web Development", category: "Development", color: "from-blue-500 to-cyan-500", description: "Website packages and custom builds.", ids: ["starter-website", "business-website", "custom-advanced-build"] },
  { id: "ecommerce-development", title: "E-Commerce Development", category: "E-Commerce", color: "from-orange-500 to-red-500", description: "Online store setup from the current catalogue.", ids: ["e-commerce-website"] },
  { id: "ai-chatbot-integration", title: "AI & Automation", category: "AI & Automation", color: "from-purple-500 to-pink-500", description: "AI, automation and workflow services.", ids: ["ai-chatbot-integration", "automation-workflows"] },
  { id: "backend-development", title: "Backend Development", category: "Development", color: "from-blue-500 to-indigo-500", description: "Backend and API development.", ids: ["custom-backend-development"] },
  { id: "frontend-development", title: "Frontend Development", category: "Development", color: "from-cyan-500 to-blue-500", description: "Frontend interface development.", ids: ["frontend-development"] },
  { id: "booking-system", title: "Booking System Integration", category: "Business Tools", color: "from-indigo-500 to-blue-500", description: "Booking and scheduling setup.", ids: ["booking-system-integration"] },
  { id: "crm-setup", title: "CRM Setup", category: "Business Tools", color: "from-blue-500 to-violet-500", description: "CRM configuration and setup.", ids: ["crm-setup"] },
  { id: "membership-systems", title: "Membership & Portal Systems", category: "Business Tools", color: "from-violet-500 to-purple-500", description: "Membership and portal development.", ids: ["membership-portal-systems"] },
  { id: "mobile-app-development", title: "Mobile App Services", category: "Mobile", color: "from-purple-500 to-pink-500", description: "Mobile app add-on from the current catalogue.", ids: ["mobile-app-addon"] },
  { id: "seo-marketing", title: "SEO & Marketing", category: "Marketing", color: "from-green-500 to-cyan-500", description: "Monthly marketing services from the catalogue.", ids: ["seo-monthly-retainer", "google-ads-management", "social-media-management"] },
  { id: "design-services", title: "Design & Creative Services", category: "Design", color: "from-pink-500 to-purple-500", description: "Design and content services, priced individually.", ids: ["branding-pack", "landing-page-design", "prototypes-ux-testing", "content-creation", "custom-graphics"] },
  { id: "hosting-support", title: "Hosting & Support", category: "Support", color: "from-sky-500 to-indigo-500", description: "Hosting, maintenance and listed add-ons.", ids: ["website-hosting", "website-maintenance", "express-delivery"] },
  { id: "digital-plans", title: "Monthly Digital Plans", category: "Monthly Plans", color: "from-amber-500 to-orange-500", description: "Monthly plans and their listed inclusions.", ids: ["starter-plan", "professional-plan", "enterprise-plan"] },
];

function displayPrice(service) {
  const amount = `£${Number(service.price).toLocaleString("en-GB")}`;
  if (service.priceMax) return `${amount}–£${Number(service.priceMax).toLocaleString("en-GB")}`;
  if (service.period === "monthly") return `${amount}/month`;
  if (service.period === "starting from") return `From ${amount}`;
  if (service.period === "one-time") return `${amount} one-off`;
  return amount;
}

export const masterServices = groups.map((group) => ({
  id: group.id,
  title: group.title,
  category: group.category,
  icon: group.ids.map(getServiceById).find(Boolean)?.icon,
  color: group.color,
  description: group.description,
  detailedDescription: group.description,
  tiers: group.ids.map(getServiceById).filter(Boolean).map((service) => ({
    id: service.id,
    name: service.name,
    priceDisplay: displayPrice(service),
    price: service.price,
    priceMax: service.priceMax ?? null,
    period: service.period,
    popular: Boolean(service.popular),
    discount: 0,
    timeline: "Confirmed in the written proposal",
    description: service.description,
    features: service.features ?? [],
    idealFor: [],
    stripeProduct: service.stripeProduct,
  })),
}));

export const categories = ["All", ...new Set(groups.map((group) => group.category))];
