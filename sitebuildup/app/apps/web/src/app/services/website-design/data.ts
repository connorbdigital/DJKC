// @ts-nocheck
export const packages = {
  starter: {
    name: "Starter Website",
    price: "£795",
    timeline: "1-2 weeks",
    description: "Perfect for small businesses getting started online",
    features: [
      "Up to 5 pages",
      "Mobile responsive design",
      "Basic SEO setup",
      "Contact form integration",
      "Stock images included",
      "SSL certificate",
      "1 month support",
    ],
    idealFor: [
      "Small businesses",
      "Freelancers",
      "Local service providers",
      "Personal brands",
    ],
  },
  business: {
    name: "Business Website",
    price: "£1,595",
    timeline: "3-4 weeks",
    description: "Professional business websites with advanced features",
    features: [
      "Up to 10 pages",
      "Premium custom design",
      "Advanced SEO optimization",
      "Blog setup & CMS",
      "Google Analytics integration",
      "Social media integration",
      "Contact forms & CRM",
      "Speed optimization",
      "3 months support",
    ],
    idealFor: [
      "Established businesses",
      "Growing companies",
      "Professional services",
      "B2B companies",
    ],
  },
  ecommerce: {
    name: "E-Commerce Website",
    price: "£1,995",
    timeline: "4-6 weeks",
    description: "Complete online store with payment processing",
    features: [
      "Shopify/WooCommerce setup",
      "Product catalog (up to 100)",
      "Payment gateway integration",
      "Inventory management",
      "Order tracking system",
      "Customer accounts",
      "Email marketing setup",
      "Sales analytics",
      "6 months support",
    ],
    idealFor: [
      "Retailers",
      "Product-based businesses",
      "Expanding to online sales",
      "Drop-shipping businesses",
    ],
  },
};

export const calculatorServices = {
  starter: {
    name: "Starter Website",
    basePrice: 795,
    features: [
      { name: "Contact Form Integration", price: 0 },
      { name: "Blog Setup", price: 200 },
      { name: "E-commerce Ready", price: 300 },
      { name: "Booking System", price: 400 },
      { name: "Multi-language Support", price: 250 },
    ],
    complexity: {
      basic: { multiplier: 1, description: "Simple brochure site" },
      intermediate: { multiplier: 1.3, description: "Advanced features" },
      advanced: { multiplier: 1.8, description: "Custom functionality" },
    },
    timeline: {
      standard: { multiplier: 1, description: "2-3 weeks delivery" },
      rush: { multiplier: 1.5, description: "1-2 weeks delivery" },
    },
    integrationCost: 150,
  },
  business: {
    name: "Business Website",
    basePrice: 1595,
    features: [
      { name: "Advanced SEO Package", price: 0 },
      { name: "CRM Integration", price: 400 },
      { name: "Analytics Dashboard", price: 300 },
      { name: "Social Media Integration", price: 200 },
      { name: "Customer Portal", price: 600 },
    ],
    complexity: {
      basic: { multiplier: 1, description: "Professional business site" },
      intermediate: { multiplier: 1.4, description: "Advanced workflows" },
      advanced: { multiplier: 2, description: "Enterprise features" },
    },
    timeline: {
      standard: { multiplier: 1, description: "3-4 weeks delivery" },
      rush: { multiplier: 1.4, description: "2-3 weeks delivery" },
    },
    integrationCost: 200,
  },
  ecommerce: {
    name: "E-Commerce Website",
    basePrice: 1995,
    features: [
      { name: "Payment Gateway Setup", price: 0 },
      { name: "Inventory Management", price: 0 },
      { name: "Advanced Analytics", price: 400 },
      { name: "Multi-vendor Support", price: 800 },
      { name: "Subscription System", price: 600 },
    ],
    complexity: {
      basic: { multiplier: 1, description: "Standard online store" },
      intermediate: { multiplier: 1.5, description: "Advanced e-commerce" },
      advanced: { multiplier: 2.2, description: "Enterprise marketplace" },
    },
    timeline: {
      standard: { multiplier: 1, description: "4-6 weeks delivery" },
      rush: { multiplier: 1.3, description: "3-4 weeks delivery" },
    },
    integrationCost: 250,
  },
};

export const technologies = [
  {
    name: "React & Next.js",
    icon: "Code",
    description: "Modern, fast, and SEO-friendly development",
    benefits: ["Lightning fast loading", "SEO optimized", "Future-proof"],
  },
  {
    name: "Responsive Design",
    icon: "Smartphone",
    description: "Perfect experience on all devices",
    benefits: [
      "Mobile-first approach",
      "Cross-browser compatible",
      "Touch-friendly",
    ],
  },
  {
    name: "Advanced SEO",
    icon: "Search",
    description: "Built for search engine visibility",
    benefits: ["Technical SEO", "Schema markup", "Core Web Vitals"],
  },
  {
    name: "Performance Optimization",
    icon: "Zap",
    description: "Blazing fast loading speeds",
    benefits: [
      "Sub-3 second load times",
      "Image optimization",
      "CDN integration",
    ],
  },
  {
    name: "Security First",
    icon: "Shield",
    description: "Enterprise-grade security measures",
    benefits: [
      "SSL certificates",
      "Regular security updates",
      "Data protection",
    ],
  },
  {
    name: "Custom Design",
    icon: "Palette",
    description: "Unique designs tailored to your brand",
    benefits: [
      "Brand consistency",
      "User experience focused",
      "Conversion optimized",
    ],
  },
];

/* Removed on 22 December 2026: this array held invented clients, quotes and
   revenue figures. The page renders components/case-studies/ProofSection instead,
   which says plainly that nothing is published yet. Real entries come from
   CASE_STUDIES in data/business.ts. */

/* Removed on 22 December 2026: this array held invented clients, quotes and
   revenue figures. The page renders components/case-studies/ProofSection instead,
   which says plainly that nothing is published yet. Real entries come from
   CASE_STUDIES in data/business.ts. */

export const process = [
  {
    step: 1,
    title: "Discovery & Strategy",
    description:
      "We analyze your business, competitors, and target audience to create the perfect strategy.",
    duration: "1-2 days",
  },
  {
    step: 2,
    title: "Design & Planning",
    description:
      "Custom designs and wireframes that align with your brand and conversion goals.",
    duration: "3-5 days",
  },
  {
    step: 3,
    title: "Development",
    description:
      "Clean, fast code that works perfectly across all devices and browsers.",
    duration: "1-3 weeks",
  },
  {
    step: 4,
    title: "Testing & Launch",
    description:
      "Thorough testing, SEO optimization, and smooth launch with ongoing support.",
    duration: "2-3 days",
  },
];

export const metadata = {
  title: "Professional Website Design & Development | SiteBuildUp",
  description:
    "Transform your business with professional website design. From £795. Mobile-responsive, SEO-optimised websites that convert visitors into customers. Every price published, every delivery window stated.",
  alternates: { canonical: "https://sitebuildup.co.uk/services/website-design" },
  keywords:
    "website design, web development, responsive design, SEO optimisation, business websites, e-commerce, UK web design",
  openGraph: {
    title: "Professional Website Design & Development Services | SiteBuildUp",
    description:
      "Professional website design and development that drives results. From concept to launch, we create stunning websites that work as hard as you do.",
    type: "website",
    images: [
      {
        url: "/og-sitebuildup.png",
        width: 1200,
        height: 630,
        alt: "SiteBuildUp — Websites, Apps & AI Automation",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Professional Website Design & Development | SiteBuildUp",
    description:
      "Transform your business with professional website design. From £795. Mobile-responsive, SEO-optimised websites that convert visitors into customers.",
  },
};
