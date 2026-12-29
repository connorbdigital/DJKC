// @ts-nocheck
import {
  Globe,
  ShoppingCart,
  Smartphone,
  Bot,
  Search,
  Workflow,
  Database,
  Calendar,
  Users,
  BarChart,
  Palette,
  Code,
  Zap,
  Crown,
  Star,
} from "lucide-react";

// Website Build Packages
export const websitePackages = [
  {
    id: "starter-website",
    name: "Starter Website",
    price: 795,
    currency: "GBP",
    period: "one-time",
    stripeProduct: "starter-website",
    icon: Globe,
    description:
      "Perfect for small businesses getting started with their digital presence",
    features: [
      "Up to 5 pages",
      "Mobile responsive design",
      "Basic SEO setup",
      "Contact form integration",
      "Stock images included",
      "1 week delivery",
    ],
    category: "website",
    popular: false,
  },
  {
    id: "business-website",
    name: "Business Website",
    price: 1595,
    currency: "GBP",
    period: "one-time",
    stripeProduct: "business-website",
    icon: Globe,
    description: "Comprehensive website solution for growing businesses",
    features: [
      "Up to 10 pages",
      "Premium theme/custom layout",
      "SEO setup & keyword research",
      "Blog setup",
      "Google Analytics integration",
      "1 Month Support",
      "2-3 weeks delivery",
    ],
    category: "website",
    popular: true,
  },
  {
    id: "e-commerce-website",
    name: "E-Commerce Website",
    price: 1995,
    currency: "GBP",
    period: "one-time",
    stripeProduct: "e-commerce-website",
    icon: ShoppingCart,
    description: "Full-featured online store to start selling immediately",
    features: [
      "Shopify/WooCommerce setup",
      "Product uploads (up to 100)",
      "Payment gateway setup",
      "Shipping configuration",
      "Conversion-focused design",
      "1 Month Support",
      "3-4 weeks delivery",
    ],
    category: "website",
    popular: false,
  },
  {
    id: "custom-advanced-build",
    name: "Custom/Advanced Build",
    price: 3995,
    currency: "GBP",
    period: "starting from",
    stripeProduct: "custom-website",
    icon: Code,
    description: "Fully custom solution tailored to your specific requirements",
    features: [
      "Bespoke UX/UI design",
      "Full e-commerce store with 500+ products",
      "API integrations",
      "Subscription/membership systems",
      "Custom features on request",
      "Ongoing support included",
    ],
    category: "website",
    popular: false,
  },
];

// Development & Automation Services
export const developmentServices = [
  {
    id: "ai-chatbot-integration",
    name: "AI Chatbot Integration",
    price: 395,
    currency: "GBP",
    period: "starting from",
    stripeProduct: "ai-chatbot-integration",
    icon: Bot,
    description:
      "Custom AI chatbot for sales, support, and lead generation (trained on your data)",
    features: [
      "Custom AI training on your data",
      "Multi-platform integration",
      "Lead generation automation",
      "24/7 customer support",
      "Analytics dashboard",
    ],
    category: "development",
    popular: true,
  },
  {
    id: "custom-backend-development",
    name: "Custom Backend Development",
    price: 795,
    currency: "GBP",
    period: "starting from",
    stripeProduct: "backend-development",
    icon: Database,
    description: "Databases, APIs, automation systems, and secure server setup",
    features: [
      "Database design & setup",
      "RESTful API development",
      "Authentication systems",
      "Cloud deployment",
      "Security implementation",
    ],
    category: "development",
    popular: false,
  },
  {
    id: "frontend-development",
    name: "Frontend Development",
    price: 595,
    currency: "GBP",
    period: "starting from",
    stripeProduct: "frontend-development",
    icon: Code,
    description:
      "Pixel-perfect custom code for advanced website/app interfaces",
    features: [
      "React/Next.js development",
      "Responsive design implementation",
      "Performance optimization",
      "SEO-friendly code",
      "Cross-browser compatibility",
    ],
    category: "development",
    popular: false,
  },
  {
    id: "booking-system-integration",
    name: "Booking System Integration",
    price: 395,
    priceMax: 1195,
    currency: "GBP",
    period: "project-based",
    stripeProduct: "booking-system",
    icon: Calendar,
    description:
      "Appointment calendars, payment integration, automated reminders",
    features: [
      "Calendar integration",
      "Payment processing",
      "Automated email reminders",
      "Customer management",
      "Booking analytics",
    ],
    category: "development",
    popular: false,
  },
  {
    id: "crm-setup",
    name: "CRM Setup",
    price: 555,
    currency: "GBP",
    period: "starting from",
    stripeProduct: "crm-development",
    icon: Users,
    description:
      "Customer relationship management system setup & automation (HubSpot, Zoho, or custom)",
    features: [
      "CRM platform setup",
      "Data migration",
      "Workflow automation",
      "Team training",
      "Ongoing support",
    ],
    category: "development",
    popular: false,
  },
  {
    id: "automation-workflows",
    name: "Automation Workflows",
    price: 315,
    currency: "GBP",
    period: "starting from",
    stripeProduct: "workflow-automation",
    icon: Workflow,
    description:
      "Linking apps & platforms (Zapier, Make, or custom API integrations)",
    features: [
      "Process analysis",
      "Automation setup",
      "Third-party integrations",
      "Testing & optimization",
      "Documentation",
    ],
    category: "development",
    popular: false,
  },
  {
    id: "membership-portal-systems",
    name: "Membership/Portal Systems",
    price: 1195,
    currency: "GBP",
    period: "starting from",
    stripeProduct: "membership-system",
    icon: Users,
    description: "Gated content, subscription platforms, or e-learning systems",
    features: [
      "User authentication",
      "Content gating",
      "Subscription management",
      "Payment integration",
      "User dashboard",
    ],
    category: "development",
    popular: false,
  },
  {
    id: "mobile-app-addon",
    name: "Mobile App Add-On",
    price: 1595,
    currency: "GBP",
    period: "starting from",
    stripeProduct: "mobile-app-development",
    icon: Smartphone,
    description: "Turn your website into a mobile app (iOS & Android)",
    features: [
      "iOS & Android development",
      "App store submission",
      "Push notifications",
      "Offline functionality",
      "App analytics",
    ],
    category: "development",
    popular: false,
  },
];

// Marketing & Growth Services
export const marketingServices = [
  {
    id: "seo-monthly-retainer",
    name: "SEO Monthly Retainer",
    price: 160,
    currency: "GBP",
    period: "monthly",
    stripeProduct: "seo-monthly-retainer",
    icon: Search,
    description: "Keyword research, on-page SEO, backlinks, and reporting",
    features: [
      "Keyword research & analysis",
      "On-page SEO optimisation",
      "Quality backlink building",
      "Monthly performance reports",
      "Competitor analysis",
    ],
    category: "marketing",
    popular: true,
  },
  {
    id: "google-ads-management",
    name: "Google Ads Management",
    price: 240,
    currency: "GBP",
    period: "monthly",
    stripeProduct: "google-ads-management",
    icon: BarChart,
    description:
      "Full PPC setup, management & optimisation (ad spend separate)",
    features: [
      "Campaign setup & optimisation",
      "Keyword management",
      "Ad copy creation",
      "Bid management",
      "Performance reporting",
    ],
    category: "marketing",
    popular: false,
  },
  {
    id: "social-media-management",
    name: "Social Media Management",
    price: 280,
    currency: "GBP",
    period: "monthly",
    stripeProduct: "social-media-management",
    icon: Users,
    description: "3–5 posts per week across chosen platforms",
    features: [
      "Content calendar planning",
      "Post creation & scheduling",
      "Community management",
      "Analytics reporting",
      "Strategy optimisation",
    ],
    category: "marketing",
    popular: false,
  },
  {
    id: "content-creation",
    name: "Content Creation",
    price: 120,
    priceMax: 400,
    currency: "GBP",
    period: "per project",
    stripeProduct: "content-creation",
    icon: Palette,
    description: "Photography, videography, or stock-based reels",
    features: [
      "Professional photography",
      "Video production",
      "Graphic design",
      "Content strategy",
      "Brand consistency",
    ],
    category: "marketing",
    popular: false,
  },
  {
    id: "branding-pack",
    name: "Branding Pack",
    price: 315,
    currency: "GBP",
    period: "one-time",
    stripeProduct: "branding-pack",
    icon: Palette,
    description: "Logo design, brand colours, fonts, and guidelines",
    features: [
      "Logo design (3 concepts)",
      "Brand colour palette",
      "Typography selection",
      "Brand guidelines document",
      "Social media templates",
    ],
    category: "marketing",
    popular: false,
  },
];

// Design & UX/UI Services
export const designServices = [
  {
    id: "landing-page-design",
    name: "Landing Page Design",
    price: 395,
    currency: "GBP",
    period: "per page",
    stripeProduct: "landing-page-design",
    icon: Palette,
    description: "High-converting landing page, custom graphics & copy",
    features: [
      "Conversion-focused design",
      "Custom graphics",
      "Copywriting included",
      "A/B testing setup",
      "Mobile optimisation",
    ],
    category: "design",
    popular: true,
  },
  {
    id: "prototypes-ux-testing",
    name: "Prototypes & UX Testing",
    price: 520,
    currency: "GBP",
    period: "per project",
    stripeProduct: "ux-testing",
    icon: Users,
    description: "Clickable prototype & user testing feedback",
    features: [
      "Interactive prototypes",
      "User journey mapping",
      "Usability testing",
      "Feedback analysis",
      "Design recommendations",
    ],
    category: "design",
    popular: false,
  },
  {
    id: "custom-graphics",
    name: "Custom Graphics",
    price: 40,
    priceMax: 160,
    currency: "GBP",
    period: "each",
    stripeProduct: "custom-graphics",
    icon: Palette,
    description: "Infographics, social media templates, or ad creatives",
    features: [
      "Custom infographics",
      "Social media templates",
      "Ad creative design",
      "Brand-consistent styling",
      "Multiple format delivery",
    ],
    category: "design",
    popular: false,
  },
];

// Support & Maintenance Services
export const supportServices = [
  {
    id: "website-hosting",
    name: "Website Hosting",
    price: 20,
    currency: "GBP",
    period: "monthly",
    stripeProduct: "website-hosting",
    icon: Globe,
    description: "Secure & fast managed hosting",
    features: [
      "99.9% uptime guarantee",
      "SSL certificate included",
      "Daily backups",
      "CDN integration",
      "24/7 monitoring",
    ],
    category: "support",
    popular: true,
  },
  {
    id: "website-maintenance",
    name: "Website Maintenance",
    price: 60,
    currency: "GBP",
    period: "monthly",
    stripeProduct: "website-maintenance",
    icon: Workflow,
    description: "Updates, backups, bug fixes, priority support",
    features: [
      "Regular updates",
      "Security monitoring",
      "Bug fixes",
      "Performance optimisation",
      "Priority support",
    ],
    category: "support",
    popular: false,
  },
  {
    id: "express-delivery",
    name: "Express Delivery",
    price: 795,
    currency: "GBP",
    period: "add-on",
    stripeProduct: "express-delivery",
    icon: Zap,
    description: "Priority build in 14–21 days",
    features: [
      "Priority queue placement",
      "Dedicated project manager",
      "Daily progress updates",
      "14-21 day delivery",
      "Rush delivery guarantee",
    ],
    category: "support",
    popular: false,
  },
];

// Subscription Plans
export const subscriptionPlans = [
  {
    id: "starter-plan",
    name: "Starter",
    price: 799,
    currency: "GBP",
    period: "monthly",
    stripeProduct: "starter-plan",
    icon: Zap,
    description: "Perfect for small businesses getting started",
    features: [
      "Basic digital presence setup",
      "Standard website design",
      "Social media integration",
      "Monthly performance report",
      "Email support",
    ],
    category: "subscription",
    popular: false,
    badge: null,
  },
  {
    id: "professional-plan",
    name: "Professional",
    price: 1999,
    currency: "GBP",
    period: "monthly",
    stripeProduct: "professional-plan",
    icon: Crown,
    description: "Most popular choice for growing businesses",
    features: [
      "Advanced website development",
      "SEO optimisation",
      "Content marketing strategy",
      "Weekly performance reports",
      "Priority support",
      "Social media management",
    ],
    category: "subscription",
    popular: true,
    badge: "Most Popular",
  },
  {
    id: "enterprise-plan",
    name: "Enterprise",
    price: 3999,
    currency: "GBP",
    period: "monthly",
    stripeProduct: "enterprise-plan",
    icon: Star,
    description: "Complete solution for large organisations",
    features: [
      "Custom software development",
      "Advanced analytics dashboard",
      "Dedicated account manager",
      "24/7 premium support",
      "Full digital strategy",
      "Unlimited revisions",
    ],
    category: "subscription",
    popular: false,
    badge: null,
  },
];

// All services combined for easy access
export const allServices = [
  ...websitePackages,
  ...developmentServices,
  ...marketingServices,
  ...designServices,
  ...supportServices,
];

// Service categories for filtering
export const serviceCategories = {
  "website-packages": {
    name: "Website Packages",
    services: websitePackages,
    description: "Complete website solutions",
  },
  development: {
    name: "Development & Automation",
    services: developmentServices,
    description: "Custom development services",
  },
  marketing: {
    name: "Marketing & Growth",
    services: marketingServices,
    description: "Digital marketing solutions",
  },
  design: {
    name: "Design & UX/UI",
    services: designServices,
    description: "Design and user experience",
  },
  support: {
    name: "Support & Maintenance",
    services: supportServices,
    description: "Ongoing support services",
  },
};

// Helper functions
export const getServiceById = (id) => {
  return allServices.find((service) => service.id === id);
};

export const getServicesByCategory = (category) => {
  return allServices.filter((service) => service.category === category);
};

export const getPopularServices = () => {
  return allServices.filter((service) => service.popular);
};

export const formatServicePrice = (service) => {
  if (service.priceMax) {
    return `£${service.price} – £${service.priceMax}`;
  }

  if (service.period === "monthly") {
    return `£${service.price}/mo`;
  }

  if (service.period === "one-time") {
    return `£${service.price}`;
  }

  if (service.period === "starting from") {
    return `From £${service.price}`;
  }

  return `£${service.price}`;
};

// Currency conversion helper (updated for GBP base)
export const convertPrice = (
  price,
  fromCurrency = "GBP",
  toCurrency = "GBP",
) => {
  // Basic conversion - you can integrate with a real currency API
  const rates = {
    GBP: 1,
    USD: 1.27,
    EUR: 1.18,
    CAD: 1.58,
    AUD: 1.71,
  };

  const gbpPrice = price / rates[fromCurrency];
  return Math.round(gbpPrice * rates[toCurrency]);
};

export default {
  websitePackages,
  developmentServices,
  marketingServices,
  designServices,
  supportServices,
  subscriptionPlans,
  allServices,
  serviceCategories,
  getServiceById,
  getServicesByCategory,
  getPopularServices,
  formatServicePrice,
  convertPrice,
};
