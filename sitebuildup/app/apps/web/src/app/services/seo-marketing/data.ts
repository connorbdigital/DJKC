// @ts-nocheck
import {
  Search,
  BarChart3,
  Target,
  Zap,
  Users,
  MousePointer,
} from "lucide-react";

// Pricing Calculator Data
export const calculatorServices = {
  seo: {
    name: "SEO Optimization",
    basePrice: 895,
    features: [
      { name: "Technical SEO Audit", price: 0 },
      { name: "Local SEO Setup", price: 300 },
      { name: "E-commerce SEO", price: 500 },
      { name: "Content Strategy", price: 400 },
      { name: "Link Building Campaign", price: 600 },
      { name: "Competitor Analysis", price: 250 },
      { name: "Monthly Reporting", price: 200 },
    ],
    complexity: {
      basic: { multiplier: 1, description: "Local business SEO" },
      intermediate: { multiplier: 1.5, description: "National SEO campaign" },
      advanced: { multiplier: 2.2, description: "Enterprise SEO strategy" },
    },
    timeline: {
      standard: { multiplier: 1, description: "3-6 months to see results" },
      aggressive: {
        multiplier: 1.3,
        description: "Accelerated 2-4 month timeline",
      },
    },
    integrationCost: 150,
  },
  ppc: {
    name: "Pay-Per-Click Advertising",
    basePrice: 1495,
    features: [
      { name: "Google Ads Setup", price: 0 },
      { name: "Facebook Ads Management", price: 400 },
      { name: "LinkedIn Ads Campaign", price: 600 },
      { name: "Remarketing Setup", price: 300 },
      { name: "A/B Testing", price: 250 },
      { name: "Conversion Tracking", price: 200 },
      { name: "Landing Page Optimization", price: 800 },
    ],
    complexity: {
      basic: { multiplier: 1, description: "Single platform campaign" },
      intermediate: {
        multiplier: 1.4,
        description: "Multi-platform advertising",
      },
      advanced: { multiplier: 1.9, description: "Advanced automation & AI" },
    },
    timeline: {
      standard: { multiplier: 1, description: "2-4 weeks setup + ongoing" },
      rush: { multiplier: 1.2, description: "1-2 weeks setup + ongoing" },
    },
    integrationCost: 200,
  },
  social: {
    name: "Social Media Marketing",
    basePrice: 795,
    features: [
      { name: "Content Creation", price: 0 },
      { name: "Influencer Partnerships", price: 500 },
      { name: "Social Media Advertising", price: 400 },
      { name: "Community Management", price: 300 },
      { name: "Social Commerce Setup", price: 600 },
      { name: "Analytics & Reporting", price: 200 },
      { name: "Brand Monitoring", price: 250 },
    ],
    complexity: {
      basic: { multiplier: 1, description: "2-3 platforms management" },
      intermediate: {
        multiplier: 1.3,
        description: "Full social media strategy",
      },
      advanced: {
        multiplier: 1.7,
        description: "Enterprise social marketing",
      },
    },
    timeline: {
      standard: { multiplier: 1, description: "Ongoing monthly management" },
      intensive: {
        multiplier: 1.4,
        description: "Daily posting + engagement",
      },
    },
    integrationCost: 100,
  },
};

// Digital Marketing Technologies
export const marketingTech = [
  {
    name: "Google Analytics 4",
    icon: BarChart3,
    description: "Advanced analytics and conversion tracking",
    benefits: ["Real-time data", "Audience insights", "Goal tracking"],
  },
  {
    name: "Search Console",
    icon: Search,
    description: "Monitor and optimize search performance",
    benefits: ["Keyword rankings", "Click-through rates", "Technical issues"],
  },
  {
    name: "SEMrush & Ahrefs",
    icon: Target,
    description: "Professional SEO and competitor analysis tools",
    benefits: ["Keyword research", "Backlink analysis", "Competitor tracking"],
  },
  {
    name: "Google Ads",
    icon: MousePointer,
    description: "Pay-per-click advertising platform",
    benefits: ["Targeted advertising", "Budget control", "Instant results"],
  },
  {
    name: "Facebook Business",
    icon: Users,
    description: "Social media advertising and management",
    benefits: ["Audience targeting", "Creative testing", "Social commerce"],
  },
  {
    name: "Marketing Automation",
    icon: Zap,
    description: "Automated email and lead nurturing campaigns",
    benefits: ["Lead scoring", "Email sequences", "Behavior tracking"],
  },
];

// SEO Process
export const seoProcess = [
  {
    step: 1,
    title: "SEO Audit & Analysis",
    description: "Comprehensive analysis of your current search performance",
    duration: "Week 1-2",
    deliverables: [
      "Technical audit report",
      "Competitor analysis",
      "Keyword research",
    ],
  },
  {
    step: 2,
    title: "Strategy Development",
    description: "Create a custom SEO strategy based on audit findings",
    duration: "Week 2-3",
    deliverables: ["SEO strategy document", "Content plan", "Timeline roadmap"],
  },
  {
    step: 3,
    title: "On-Page Optimization",
    description: "Optimize website structure, content, and technical elements",
    duration: "Week 3-6",
    deliverables: ["Page optimizations", "Content updates", "Technical fixes"],
  },
  {
    step: 4,
    title: "Content & Link Building",
    description: "Create quality content and build authoritative backlinks",
    duration: "Week 6-12",
    deliverables: ["New content", "Link building campaign", "Local citations"],
  },
  {
    step: 5,
    title: "Monitor & Optimize",
    description: "Continuous monitoring and optimization based on performance",
    duration: "Ongoing",
    deliverables: [
      "Monthly reports",
      "Performance updates",
      "Strategy adjustments",
    ],
  },
];

// Marketing Results Data
export const marketingResults = [
  {
    client: "TechStart Solutions",
    industry: "B2B SaaS",
    challenge: "Low online visibility in competitive market",
    solution: "Comprehensive SEO and content marketing strategy",
    results: [
      "275% increase in organic traffic",
      "340% more qualified leads",
      "65% improvement in conversion rate",
      "£2.3M additional revenue in 12 months",
    ],
    metrics: {
      traffic: "+275%",
      leads: "+340%",
      conversions: "+65%",
      revenue: "£2.3M",
    },
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop&q=80",
    // Testimonial removed — invented quote (DMCCA risk). Re-add with a real,
    // permission-cleared client quote.
  },
  {
    client: "Local Home Services",
    industry: "Home Services",
    challenge: "Competing with large franchise companies for local customers",
    solution: "Local SEO optimization and Google Ads campaigns",
    results: [
      "450% increase in local search visibility",
      "180% more phone call inquiries",
      "90% of leads now come from digital",
      "300% ROI on advertising spend",
    ],
    metrics: {
      visibility: "+450%",
      calls: "+180%",
      digital: "90%",
      roi: "300%",
    },
    image:
      "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&h=600&fit=crop&q=80",
    // Testimonial removed — invented quote (DMCCA risk). Re-add with a real,
    // permission-cleared client quote.
  },
  {
    client: "E-commerce Fashion",
    industry: "E-commerce",
    challenge: "High advertising costs and low organic visibility",
    solution: "SEO optimization, PPC management, and social media marketing",
    results: [
      "320% increase in organic sales",
      "55% reduction in cost per acquisition",
      "150% growth in social media following",
      "£1.8M additional annual revenue",
    ],
    metrics: {
      sales: "+320%",
      cpa: "-55%",
      followers: "+150%",
      revenue: "£1.8M",
    },
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80",
    // Testimonial removed — invented quote (DMCCA risk). Re-add with a real,
    // permission-cleared client quote.
  },
];

// Service Categories
export const serviceCategories = {
  seo: {
    name: "Search Engine Optimization",
    icon: Search,
    description: "Improve organic search rankings and drive qualified traffic",
    features: [
      "Keyword research",
      "On-page optimization",
      "Technical SEO",
      "Link building",
    ],
  },
  ppc: {
    name: "Pay-Per-Click Advertising",
    icon: MousePointer,
    description: "Immediate results with targeted advertising campaigns",
    features: [
      "Google Ads",
      "Facebook Ads",
      "Campaign optimization",
      "A/B testing",
    ],
  },
  social: {
    name: "Social Media Marketing",
    icon: Users,
    description: "Build brand awareness and engage with your audience",
    features: [
      "Content creation",
      "Community management",
      "Social advertising",
      "Influencer marketing",
    ],
  },
  content: {
    name: "Content Marketing",
    icon: Target,
    description: "Attract and convert customers with valuable content",
    features: [
      "Blog writing",
      "Video content",
      "Email marketing",
      "Lead magnets",
    ],
  },
};
