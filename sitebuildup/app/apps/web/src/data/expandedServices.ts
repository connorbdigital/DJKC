// @ts-nocheck
// EXPANDED SERVICE CATALOG - 20+ Services
export const expandedServices = [
  // ============ EXISTING CORE SERVICES (Enhanced) ============
  {
    id: "custom-websites",
    name: "Custom Website Development",
    category: "Web Development",
    tagline: "Professional websites that convert visitors into customers",
    description:
      "Fully custom-built websites optimized for your business goals. Mobile-responsive, SEO-optimized, and designed to convert.",
    icon: "Globe",
    startingPrice: 995,
    tier: "starter",
    popular: true,
    features: [
      "Mobile-responsive design",
      "SEO optimization",
      "Fast loading (<2s)",
      "Content management system",
      "Contact forms & lead capture",
      "Google Analytics integration",
      "6 months support included",
    ],
    tiers: {
      starter: { price: 995, timeline: "2-3 weeks" },
      professional: { price: 2495, timeline: "3-4 weeks" },
      enterprise: { price: 5995, timeline: "6-8 weeks" },
    },
  },

  {
    id: "mobile-apps",
    name: "Mobile App Development",
    category: "Mobile Development",
    tagline: "iOS & Android apps that engage your customers 24/7",
    description:
      "Native mobile apps with offline functionality, push notifications, and seamless user experiences.",
    icon: "Smartphone",
    startingPrice: 6995,
    tier: "professional",
    popular: true,
    features: [
      "iOS App Store & Google Play",
      "Push notifications",
      "Offline functionality",
      "Camera, GPS, device features",
      "In-app payments",
      "Real-time data sync",
      "12 months support",
    ],
    tiers: {
      starter: { price: 6995, timeline: "6-8 weeks" },
      professional: { price: 14995, timeline: "10-12 weeks" },
      enterprise: { price: 29995, timeline: "16-20 weeks" },
    },
  },

  {
    id: "ai-automation",
    name: "AI & Business Automation",
    category: "AI & Automation",
    tagline: "Save hours daily with intelligent automation",
    description:
      "Custom AI chatbots, workflow automation, and intelligent systems that eliminate manual work.",
    icon: "Bot",
    startingPrice: 2995,
    tier: "professional",
    trending: true,
    features: [
      "24/7 AI customer support chatbot",
      "Automated email & SMS campaigns",
      "Data entry automation",
      "Appointment scheduling",
      "Invoice & payment reminders",
      "Custom workflow automation",
      "Ongoing optimization",
    ],
    tiers: {
      starter: { price: 2995, timeline: "3-4 weeks" },
      professional: { price: 6995, timeline: "5-6 weeks" },
      enterprise: { price: 14995, timeline: "8-10 weeks" },
    },
  },

  {
    id: "ecommerce",
    name: "E-Commerce Stores",
    category: "E-Commerce",
    tagline: "Sell online 24/7 with a complete online store",
    description:
      "Full-featured online stores with payment processing, inventory management, and shipping integration.",
    icon: "ShoppingCart",
    startingPrice: 1995,
    tier: "professional",
    features: [
      "Stripe & PayPal payments",
      "Product catalog management",
      "Shopping cart & checkout",
      "Order management dashboard",
      "Customer accounts",
      "Discount codes & promotions",
      "Shipping integration",
    ],
    tiers: {
      starter: { price: 1995, timeline: "4-5 weeks" },
      professional: { price: 4995, timeline: "6-8 weeks" },
      enterprise: { price: 9995, timeline: "10-12 weeks" },
    },
  },

  {
    id: "seo-marketing",
    name: "SEO & Digital Marketing",
    category: "Marketing",
    tagline: "Rank on Google, drive qualified traffic",
    description:
      "SEO optimization, Google Ads, and social media management that brings customers to your door.",
    icon: "TrendingUp",
    startingPrice: 795,
    tier: "starter",
    recurring: true,
    features: [
      "Google SEO (page 1 rankings)",
      "Google Ads management",
      "Facebook & Instagram ads",
      "Social media content",
      "Email marketing campaigns",
      "Monthly performance reports",
    ],
    tiers: {
      starter: { price: 795, timeline: "Monthly" },
      professional: { price: 1795, timeline: "Monthly" },
      enterprise: { price: 3995, timeline: "Monthly" },
    },
  },

  // ============ NEW SERVICES ============

  {
    id: "progressive-web-apps",
    name: "Progressive Web Apps (PWAs)",
    category: "Web Development",
    tagline: "App-like experience without app store hassles",
    description:
      "Web apps that work offline, send push notifications, and install like native apps - but cheaper and easier to maintain.",
    icon: "Zap",
    startingPrice: 3995,
    tier: "professional",
    new: true,
    features: [
      "Offline functionality",
      "Push notifications",
      "Home screen installation",
      "Fast app-like performance",
      "Cross-platform compatibility",
      "No app store approval needed",
      "Lower development cost vs native",
    ],
    tiers: {
      starter: { price: 3995, timeline: "4-5 weeks" },
      professional: { price: 7995, timeline: "6-8 weeks" },
      enterprise: { price: 14995, timeline: "10-12 weeks" },
    },
  },

  {
    id: "saas-platforms",
    name: "SaaS Platform Development",
    category: "Software Development",
    tagline: "Build your own subscription software business",
    description:
      "Complete SaaS platforms with user management, subscriptions, billing, and analytics.",
    icon: "Layers",
    startingPrice: 14995,
    tier: "enterprise",
    features: [
      "User authentication & roles",
      "Subscription billing (Stripe)",
      "Multi-tenant architecture",
      "Admin dashboard",
      "API integrations",
      "Analytics & reporting",
      "Scalable infrastructure",
    ],
    tiers: {
      starter: { price: 14995, timeline: "10-12 weeks" },
      professional: { price: 29995, timeline: "14-16 weeks" },
      enterprise: { price: 59995, timeline: "20-24 weeks" },
    },
  },

  {
    id: "crm-systems",
    name: "Custom CRM Systems",
    category: "Business Software",
    tagline: "Manage customers, sales, and relationships effortlessly",
    description:
      "Tailored CRM systems that fit your exact business process - no bloated features you don't need.",
    icon: "Users",
    startingPrice: 7995,
    tier: "professional",
    features: [
      "Contact & lead management",
      "Sales pipeline tracking",
      "Task & activity logging",
      "Email integration",
      "Reporting & analytics",
      "Mobile access",
      "Integration with existing tools",
    ],
    tiers: {
      starter: { price: 7995, timeline: "6-8 weeks" },
      professional: { price: 14995, timeline: "10-12 weeks" },
      enterprise: { price: 29995, timeline: "14-16 weeks" },
    },
  },

  {
    id: "marketplace-platforms",
    name: "Marketplace Platforms",
    category: "E-Commerce",
    tagline: "Build the next Airbnb, Uber, or Etsy",
    description:
      "Multi-vendor platforms connecting buyers and sellers with payment processing and commission management.",
    icon: "Store",
    startingPrice: 19995,
    tier: "enterprise",
    features: [
      "Vendor registration & profiles",
      "Product/service listings",
      "Payment processing & splits",
      "Review & rating system",
      "Admin commission management",
      "Dispute resolution tools",
      "Analytics for vendors & admins",
    ],
    tiers: {
      starter: { price: 19995, timeline: "12-14 weeks" },
      professional: { price: 39995, timeline: "16-20 weeks" },
      enterprise: { price: 79995, timeline: "24-28 weeks" },
    },
  },

  {
    id: "booking-systems",
    name: "Booking & Scheduling Systems",
    category: "Business Software",
    tagline: "Automate appointments, reservations, and scheduling",
    description:
      "Custom booking systems for salons, restaurants, medical practices, consultants, and service businesses.",
    icon: "Calendar",
    startingPrice: 4995,
    tier: "professional",
    features: [
      "Online booking calendar",
      "Automated email/SMS reminders",
      "Payment integration",
      "Calendar sync (Google, Outlook)",
      "Resource management",
      "Customer database",
      "Reporting & analytics",
    ],
    tiers: {
      starter: { price: 4995, timeline: "5-6 weeks" },
      professional: { price: 9995, timeline: "8-10 weeks" },
      enterprise: { price: 19995, timeline: "12-14 weeks" },
    },
  },

  {
    id: "api-integrations",
    name: "API Development & Integration",
    category: "Technical Services",
    tagline: "Connect your systems seamlessly",
    description:
      "Build custom APIs or integrate third-party services (CRMs, payment gateways, shipping providers, etc.)",
    icon: "Link",
    startingPrice: 2495,
    tier: "professional",
    features: [
      "RESTful API development",
      "Third-party API integration",
      "Webhook setup",
      "Data synchronization",
      "Authentication & security",
      "Documentation",
      "Ongoing support",
    ],
    tiers: {
      starter: { price: 2495, timeline: "2-3 weeks" },
      professional: { price: 5995, timeline: "4-5 weeks" },
      enterprise: { price: 11995, timeline: "6-8 weeks" },
    },
  },

  {
    id: "chatbot-development",
    name: "AI Chatbot Development",
    category: "AI & Automation",
    tagline: "24/7 customer support that never sleeps",
    description:
      "Intelligent chatbots powered by AI that handle customer inquiries, qualify leads, and book appointments.",
    icon: "MessageSquare",
    startingPrice: 3995,
    tier: "professional",
    trending: true,
    features: [
      "Natural language understanding",
      "Multi-channel (website, WhatsApp, Facebook)",
      "Lead qualification",
      "Appointment booking",
      "FAQ automation",
      "CRM integration",
      "Performance analytics",
    ],
    tiers: {
      starter: { price: 3995, timeline: "3-4 weeks" },
      professional: { price: 7995, timeline: "5-6 weeks" },
      enterprise: { price: 14995, timeline: "8-10 weeks" },
    },
  },

  {
    id: "data-analytics",
    name: "Data Analytics Dashboards",
    category: "Analytics",
    tagline: "Turn data into actionable insights",
    description:
      "Custom dashboards that visualize your business metrics in real-time with charts, graphs, and reports.",
    icon: "BarChart",
    startingPrice: 5995,
    tier: "professional",
    features: [
      "Real-time data visualization",
      "Custom metrics & KPIs",
      "Interactive charts & graphs",
      "Export to PDF/Excel",
      "Email report scheduling",
      "Multi-user access",
      "Data source integration",
    ],
    tiers: {
      starter: { price: 5995, timeline: "4-5 weeks" },
      professional: { price: 11995, timeline: "6-8 weeks" },
      enterprise: { price: 24995, timeline: "10-12 weeks" },
    },
  },

  {
    id: "white-label-solutions",
    name: "White Label Solutions",
    category: "Agency Services",
    tagline: "Resell our services under your brand",
    description:
      "Perfect for agencies: we build, you sell under your brand. Complete white label development services.",
    icon: "Package",
    startingPrice: 4995,
    tier: "professional",
    features: [
      "Your branding throughout",
      "Client communication support",
      "Project management assistance",
      "Flexible pricing models",
      "Priority development queue",
      "Dedicated account manager",
      "Partner dashboard",
    ],
    tiers: {
      starter: { price: 4995, timeline: "Varies" },
      professional: { price: 9995, timeline: "Varies" },
      enterprise: { price: 19995, timeline: "Varies" },
    },
  },

  {
    id: "mvp-development",
    name: "MVP Development (Startups)",
    category: "Startup Services",
    tagline: "Launch your startup idea fast and lean",
    description:
      "Minimum Viable Product development to test your idea quickly without breaking the bank.",
    icon: "Rocket",
    startingPrice: 7995,
    tier: "professional",
    features: [
      "Core feature development only",
      "Fast delivery (4-6 weeks)",
      "User feedback integration",
      "Scalable architecture",
      "Post-launch iterations",
      "Investor-ready demos",
      "Fundraising support materials",
    ],
    tiers: {
      starter: { price: 7995, timeline: "4-6 weeks" },
      professional: { price: 14995, timeline: "6-8 weeks" },
      enterprise: { price: 29995, timeline: "10-12 weeks" },
    },
  },

  {
    id: "maintenance-support",
    name: "Website Maintenance & Support",
    category: "Support Services",
    tagline: "Keep your site secure, fast, and updated",
    description:
      "Ongoing maintenance, security updates, backups, and technical support for your existing website.",
    icon: "Shield",
    startingPrice: 295,
    tier: "starter",
    recurring: true,
    features: [
      "Security updates & patches",
      "Daily backups",
      "Performance monitoring",
      "Content updates (5 hrs/month)",
      "Uptime monitoring",
      "Priority support",
      "Monthly reports",
    ],
    tiers: {
      starter: { price: 295, timeline: "Monthly" },
      professional: { price: 595, timeline: "Monthly" },
      enterprise: { price: 1195, timeline: "Monthly" },
    },
  },

  {
    id: "migration-services",
    name: "Platform Migration Services",
    category: "Technical Services",
    tagline: "Move to better technology without losing data",
    description:
      "Migrate from WordPress, Wix, Shopify, or custom platforms to modern, scalable solutions.",
    icon: "RefreshCw",
    startingPrice: 3995,
    tier: "professional",
    features: [
      "Complete data migration",
      "Zero downtime transition",
      "SEO preservation",
      "URL redirect setup",
      "Testing & QA",
      "Training & documentation",
      "Post-migration support",
    ],
    tiers: {
      starter: { price: 3995, timeline: "3-4 weeks" },
      professional: { price: 7995, timeline: "5-6 weeks" },
      enterprise: { price: 14995, timeline: "8-10 weeks" },
    },
  },

  {
    id: "wordpress-development",
    name: "WordPress Development",
    category: "Web Development",
    tagline: "Custom WordPress sites you can manage yourself",
    description:
      "Tailored WordPress solutions with custom themes, plugins, and easy content management.",
    icon: "Layout",
    startingPrice: 1495,
    tier: "starter",
    features: [
      "Custom theme development",
      "Plugin customization",
      "WooCommerce integration",
      "Page builder setup",
      "SEO optimization",
      "Security hardening",
      "Training included",
    ],
    tiers: {
      starter: { price: 1495, timeline: "3-4 weeks" },
      professional: { price: 3995, timeline: "5-6 weeks" },
      enterprise: { price: 7995, timeline: "8-10 weeks" },
    },
  },

  {
    id: "conversion-optimization",
    name: "Conversion Rate Optimization",
    category: "Marketing",
    tagline: "Turn more visitors into paying customers",
    description:
      "A/B testing, UX improvements, and data-driven optimizations to boost your conversion rates.",
    icon: "Target",
    startingPrice: 2995,
    tier: "professional",
    features: [
      "Conversion audit",
      "A/B testing setup",
      "Heatmap analysis",
      "User journey optimization",
      "Form optimization",
      "Landing page improvements",
      "Monthly optimization reports",
    ],
    tiers: {
      starter: { price: 2995, timeline: "4-5 weeks" },
      professional: { price: 5995, timeline: "6-8 weeks" },
      enterprise: { price: 11995, timeline: "10-12 weeks" },
    },
  },

  {
    id: "training-consulting",
    name: "Technical Training & Consulting",
    category: "Consulting",
    tagline: "Expert guidance for your digital transformation",
    description:
      "Strategic consulting, technical training, and hands-on workshops for your team.",
    icon: "GraduationCap",
    startingPrice: 495,
    tier: "starter",
    recurring: true,
    features: [
      "1-on-1 consulting sessions",
      "Team workshops",
      "Technology roadmapping",
      "Code reviews",
      "Best practices training",
      "Architecture planning",
      "Ongoing support",
    ],
    tiers: {
      starter: { price: 495, timeline: "Per session" },
      professional: { price: 1995, timeline: "Per day" },
      enterprise: { price: 4995, timeline: "Per week" },
    },
  },
];

// Service categories for filtering
export const serviceCategories = [
  "All Services",
  "Web Development",
  "Mobile Development",
  "E-Commerce",
  "AI & Automation",
  "Marketing",
  "Business Software",
  "Software Development",
  "Technical Services",
  "Support Services",
  "Agency Services",
  "Startup Services",
  "Consulting",
  "Analytics",
];

// Quick service finder helpers
export const getServiceByCategory = (category) => {
  if (category === "All Services") return expandedServices;
  return expandedServices.filter((s) => s.category === category);
};

export const getPopularServices = () => {
  return expandedServices.filter((s) => s.popular);
};

export const getTrendingServices = () => {
  return expandedServices.filter((s) => s.trending);
};

export const getNewServices = () => {
  return expandedServices.filter((s) => s.new);
};

export const getServiceById = (id) => {
  return expandedServices.find((s) => s.id === id);
};
