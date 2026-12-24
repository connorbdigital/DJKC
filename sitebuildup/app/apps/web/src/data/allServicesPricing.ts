// @ts-nocheck
// MASTER PRICING DATA — all services, all tiers, from starter to enterprise millions
// Used by: homepage pricing section, /pricing page, each service page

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
  { id: "enterprise", label: "Enterprise & Bespoke", emoji: "🏢" },
];

export const ALL_SERVICES = [
  // ─────────────────────────────────────────────
  // WEBSITES
  // ─────────────────────────────────────────────
  {
    id: "web",
    category: "web",
    name: "Website Design & Development",
    tagline: "Fast, beautiful websites that win customers",
    gradient: "from-[#4F46E5] to-[#06B6D4]",
    href: "/services/website-design",
    tiers: [
      {
        name: "Starter",
        price: 795,
        priceNote: "one-off",
        badge: null,
        timeline: "1 week",
        features: [
          "Up to 5 pages",
          "Mobile responsive",
          "Basic SEO setup",
          "Contact form",
          "Google Analytics",
          "SSL certificate",
          "1-week delivery",
        ],
      },
      {
        name: "Professional",
        price: 2495,
        priceNote: "one-off",
        badge: "Most Popular",
        timeline: "3–4 weeks",
        features: [
          "Up to 15 pages",
          "Custom design & animations",
          "Advanced SEO (schema, meta)",
          "Blog / news section",
          "CMS (edit content yourself)",
          "Email marketing integration",
          "Heatmaps & analytics",
          "6 months support",
        ],
      },
      {
        name: "Enterprise",
        price: 5995,
        priceNote: "one-off",
        badge: null,
        timeline: "6–8 weeks",
        features: [
          "Unlimited pages",
          "Bespoke UX/UI design",
          "Multi-language support",
          "Full SEO + content creation",
          "A/B testing setup",
          "Custom integrations",
          "12 months support",
          "Dedicated project manager",
        ],
      },
      {
        name: "Corporate Platform",
        price: 25000,
        priceNote: "from",
        badge: "Bespoke",
        timeline: "12–16 weeks",
        features: [
          "Full digital platform",
          "Custom CMS & workflows",
          "Multi-site management",
          "SSO & enterprise auth",
          "API ecosystem",
          "SLA guarantee",
          "Dedicated dev team",
          "24/7 priority support",
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────
  // MOBILE APPS
  // ─────────────────────────────────────────────
  {
    id: "mobile",
    category: "mobile",
    name: "Mobile App Development",
    tagline: "iOS & Android apps that engage 24/7",
    gradient: "from-[#9333EA] to-[#EC4899]",
    href: "/services/mobile-apps",
    tiers: [
      {
        name: "Starter App",
        price: 6995,
        priceNote: "one-off",
        badge: null,
        timeline: "6–8 weeks",
        features: [
          "iOS OR Android",
          "Up to 8 screens",
          "Push notifications",
          "Basic analytics",
          "App Store submission",
          "6 months support",
        ],
      },
      {
        name: "Professional",
        price: 14995,
        priceNote: "one-off",
        badge: "Best Value",
        timeline: "10–12 weeks",
        features: [
          "iOS AND Android",
          "Unlimited screens",
          "Push notifications + deep links",
          "In-app payments (Stripe)",
          "Offline mode",
          "User accounts & auth",
          "Analytics dashboard",
          "12 months support",
        ],
      },
      {
        name: "Enterprise",
        price: 34995,
        priceNote: "one-off",
        badge: null,
        timeline: "16–20 weeks",
        features: [
          "iOS, Android & Web (PWA)",
          "Custom backend API",
          "Real-time features",
          "Subscription billing",
          "Admin dashboard",
          "Custom analytics",
          "24 months support",
          "Dedicated senior dev",
        ],
      },
      {
        name: "Platform App",
        price: 150000,
        priceNote: "from",
        badge: "Bespoke",
        timeline: "24–40 weeks",
        features: [
          "Multi-platform ecosystem",
          "Microservices architecture",
          "Advanced AI features",
          "High-availability backend",
          "Global CDN & scalability",
          "Security pen testing",
          "Dedicated squad",
          "Ongoing SLA",
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────
  // E-COMMERCE
  // ─────────────────────────────────────────────
  {
    id: "ecommerce",
    category: "ecommerce",
    name: "E-Commerce Stores",
    tagline: "Sell online 24/7 with a complete store",
    gradient: "from-[#F59E0B] to-[#EF4444]",
    href: "/services/e-commerce",
    tiers: [
      {
        name: "Starter Store",
        price: 1995,
        priceNote: "one-off",
        badge: null,
        timeline: "4–5 weeks",
        features: [
          "Up to 50 products",
          "Stripe + PayPal payments",
          "Shopping cart & checkout",
          "Mobile-responsive",
          "Basic SEO",
          "Order management",
          "3 months support",
        ],
      },
      {
        name: "Growth Store",
        price: 4995,
        priceNote: "one-off",
        badge: "Most Popular",
        timeline: "6–8 weeks",
        features: [
          "Unlimited products",
          "All payment methods",
          "Customer accounts & wishlists",
          "Discount codes & promotions",
          "Abandoned cart emails",
          "Inventory management",
          "Sales analytics",
          "6 months support",
        ],
      },
      {
        name: "Enterprise Store",
        price: 9995,
        priceNote: "one-off",
        badge: null,
        timeline: "10–12 weeks",
        features: [
          "Multi-vendor / marketplace",
          "Subscription billing",
          "B2B pricing & accounts",
          "Advanced inventory",
          "Shipping carrier integration",
          "Loyalty programme",
          "12 months support",
        ],
      },
      {
        name: "Enterprise Marketplace",
        price: 75000,
        priceNote: "from",
        badge: "Bespoke",
        timeline: "20–28 weeks",
        features: [
          "Multi-vendor platform",
          "Seller onboarding system",
          "Commission management",
          "Escrow payments",
          "Review & dispute system",
          "Global payment gateways",
          "Dedicated platform team",
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────
  // AI & AUTOMATION
  // ─────────────────────────────────────────────
  {
    id: "ai",
    category: "ai",
    name: "AI & Business Automation",
    tagline: "Save 20+ hours a week with intelligent automation",
    gradient: "from-[#10B981] to-[#06B6D4]",
    href: "/services/ai-automation",
    tiers: [
      {
        name: "AI Starter",
        price: 2995,
        priceNote: "one-off",
        badge: "🔥 Trending",
        timeline: "3–4 weeks",
        features: [
          "AI chatbot for website",
          "FAQ automation",
          "Lead capture integration",
          "Email notifications",
          "Basic CRM connection",
          "3 months support",
        ],
      },
      {
        name: "AI Business Suite",
        price: 6995,
        priceNote: "one-off",
        badge: "Most Popular",
        timeline: "5–6 weeks",
        features: [
          "AI chatbot (website + WhatsApp)",
          "Lead qualification & scoring",
          "Appointment booking automation",
          "Email & SMS flows",
          "CRM integration",
          "Custom AI persona",
          "5 workflow automations",
          "6 months support",
        ],
      },
      {
        name: "AI Enterprise",
        price: 14995,
        priceNote: "one-off",
        badge: null,
        timeline: "8–10 weeks",
        features: [
          "Custom AI model fine-tuning",
          "Unlimited workflows",
          "Omni-channel AI",
          "Document processing AI",
          "Custom data integrations",
          "Real-time analytics",
          "Dedicated AI engineer",
          "12 months support",
        ],
      },
      {
        name: "AI Transformation Programme",
        price: 100000,
        priceNote: "from",
        badge: "Bespoke",
        timeline: "6–12 months",
        features: [
          "Full business AI strategy",
          "Custom LLM fine-tuning",
          "Department-wide automation",
          "Data lake & pipeline setup",
          "AI governance framework",
          "Staff training programme",
          "Ongoing AI optimisation",
          "Executive reporting",
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────
  // BUSINESS AUTOMATION
  // ─────────────────────────────────────────────
  {
    id: "business-automation",
    category: "ai",
    name: "Business Process Automation",
    tagline: "Eliminate repetitive tasks, scale without headcount",
    gradient: "from-[#8B5CF6] to-[#EC4899]",
    href: "/services/business-automation",
    tiers: [
      {
        name: "Basic",
        price: 895,
        priceNote: "one-off",
        badge: null,
        timeline: "2–3 weeks",
        features: [
          "1 automation workflow",
          "Email/form automation",
          "Zapier/Make integration",
          "2 app connections",
          "3 months support",
        ],
      },
      {
        name: "Advanced",
        price: 3995,
        priceNote: "one-off",
        badge: "Most Popular",
        timeline: "4–5 weeks",
        features: [
          "5 automation workflows",
          "CRM + billing automation",
          "Invoice & payment flows",
          "Staff notification systems",
          "Reporting automation",
          "6 months support",
        ],
      },
      {
        name: "Full Automation Stack",
        price: 9995,
        priceNote: "one-off",
        badge: null,
        timeline: "8–10 weeks",
        features: [
          "Unlimited workflows",
          "Custom-coded automations",
          "API-level integrations",
          "Data sync across systems",
          "Real-time monitoring",
          "12 months support",
        ],
      },
      {
        name: "Enterprise Ops Platform",
        price: 50000,
        priceNote: "from",
        badge: "Bespoke",
        timeline: "12–20 weeks",
        features: [
          "Company-wide process audit",
          "Custom automation platform",
          "ERP / SAP integration",
          "Real-time ops dashboard",
          "Compliance & audit trails",
          "Dedicated automation engineer",
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────
  // SAAS PLATFORM
  // ─────────────────────────────────────────────
  {
    id: "saas",
    category: "software",
    name: "SaaS Platform Development",
    tagline: "Build your own subscription software business",
    gradient: "from-[#4F46E5] to-[#8B5CF6]",
    href: "/services",
    tiers: [
      {
        name: "MVP",
        price: 9995,
        priceNote: "from",
        badge: "🚀 Startups",
        timeline: "5–7 weeks",
        features: [
          "Core feature set",
          "User auth & accounts",
          "Database & REST API",
          "Admin dashboard",
          "Stripe payments",
          "Investor-ready demo",
        ],
      },
      {
        name: "Full SaaS",
        price: 24995,
        priceNote: "from",
        badge: "Most Popular",
        timeline: "12–16 weeks",
        features: [
          "Multi-tenant architecture",
          "Subscription billing",
          "Role-based access",
          "Analytics dashboard",
          "API for integrations",
          "12 months support",
        ],
      },
      {
        name: "Enterprise SaaS",
        price: 74995,
        priceNote: "from",
        badge: null,
        timeline: "20–28 weeks",
        features: [
          "White-label capable",
          "Custom enterprise modules",
          "SSO & LDAP integration",
          "Compliance (SOC2/ISO27001)",
          "99.99% uptime SLA",
          "24/7 engineering support",
        ],
      },
      {
        name: "Platform at Scale",
        price: 500000,
        priceNote: "from",
        badge: "Bespoke",
        timeline: "12–24 months",
        features: [
          "Hundreds of thousands of users",
          "Global infrastructure",
          "Dedicated engineering team",
          "Custom compliance",
          "M&A-ready architecture",
          "Ongoing retainer team",
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────
  // CRM & BOOKING SYSTEMS
  // ─────────────────────────────────────────────
  {
    id: "crm",
    category: "software",
    name: "CRM & Booking Systems",
    tagline: "Manage customers, automate appointments",
    gradient: "from-[#06B6D4] to-[#4F46E5]",
    href: "/services",
    tiers: [
      {
        name: "Booking System",
        price: 2495,
        priceNote: "one-off",
        badge: null,
        timeline: "3–4 weeks",
        features: [
          "Online booking calendar",
          "SMS & email confirmations",
          "Payment at booking",
          "Automated reminders",
          "Customer database",
        ],
      },
      {
        name: "CRM + Booking",
        price: 5995,
        priceNote: "one-off",
        badge: "Most Popular",
        timeline: "5–6 weeks",
        features: [
          "Full CRM (contacts, deals)",
          "Booking system included",
          "Pipeline management",
          "Email integration",
          "Staff management",
          "Reports & analytics",
        ],
      },
      {
        name: "Custom CRM Platform",
        price: 19995,
        priceNote: "from",
        badge: null,
        timeline: "10–14 weeks",
        features: [
          "Fully bespoke CRM",
          "Complex pipeline logic",
          "Custom field types",
          "Multi-team management",
          "API integrations",
          "Advanced reporting",
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────
  // ─────────────────────────────────────────────
  // AEO & GEO — AI SEARCH VISIBILITY
  // ─────────────────────────────────────────────
  {
    id: "aeo",
    category: "marketing",
    name: "Answer Engine Optimisation (AEO)",
    tagline: "Be the answer search gives: snippets, panels and AI Overviews",
    gradient: "from-[#8B5CF6] to-[#D946EF]",
    href: "/services",
    tiers: [
      {
        name: "AEO Audit & Roadmap",
        price: 395,
        priceNote: "one-off",
        badge: "New",
        timeline: "2 weeks",
        features: [
          "Hand-checked answer visibility",
          "Featured snippet & panel gaps",
          "Competitor answer analysis",
          "Schema & entity fixes, prioritised",
          "90-day answer roadmap",
        ],
      },
      {
        name: "AEO Retainer",
        price: 795,
        priceNote: "/month",
        badge: "New",
        timeline: "Monthly",
        features: [
          "Direct-answer content",
          "FAQ & schema implementation",
          "Entity & knowledge panel upkeep",
          "AI Overviews tracking",
          "Monthly visibility report",
        ],
      },
    ],
  },
  {
    id: "geo",
    category: "marketing",
    name: "Generative Engine Optimisation (GEO)",
    tagline: "Get cited inside ChatGPT, Gemini and Perplexity answers",
    gradient: "from-[#EC4899] to-[#F43F5E]",
    href: "/services",
    tiers: [
      {
        name: "GEO Audit & Roadmap",
        price: 395,
        priceNote: "one-off",
        badge: "New",
        timeline: "2 weeks",
        features: [
          "AI visibility audit across 4 engines",
          "What AI says about you today",
          "llms.txt & AI-crawler review",
          "Citation gaps vs competitors",
          "90-day AI visibility roadmap",
        ],
      },
      {
        name: "GEO Retainer",
        price: 795,
        priceNote: "/month",
        badge: "New",
        timeline: "Monthly",
        features: [
          "Content written to be cited by AI",
          "llms.txt & structured-data upkeep",
          "Third-party citation building",
          "Monthly citation-share report",
          "Competitor visibility tracking",
        ],
      },
    ],
  },
  // SEO & MARKETING
  // ─────────────────────────────────────────────
  {
    id: "seo",
    category: "marketing",
    name: "SEO & Digital Marketing",
    tagline: "Rank on Google, drive qualified traffic",
    gradient: "from-[#10B981] to-[#06B6D4]",
    href: "/services/seo-marketing",
    isMonthly: true,
    tiers: [
      {
        name: "SEO Starter",
        price: 499,
        priceNote: "/month",
        badge: null,
        timeline: "3-month min",
        features: [
          "10 target keywords",
          "Monthly SEO report",
          "On-page optimisation",
          "Google Business setup",
          "Technical SEO audit",
          "Local SEO",
          "30-min monthly call",
        ],
      },
      {
        name: "SEO Growth",
        price: 1497,
        priceNote: "/month",
        badge: "Most Popular",
        timeline: "3-month min",
        features: [
          "30 target keywords",
          "Google Ads management",
          "4 blog posts/month",
          "Link building",
          "Weekly rankings report",
          "CRO monitoring",
          "Bi-weekly calls",
        ],
      },
      {
        name: "SEO Dominate",
        price: 2997,
        priceNote: "/month",
        badge: null,
        timeline: "6-month min",
        features: [
          "Unlimited keywords",
          "Full PPC management",
          "8 blogs + 4 landing pages",
          "Premium link building",
          "A/B testing",
          "Social media management",
          "Weekly strategy calls",
        ],
      },
      {
        name: "Enterprise Marketing",
        price: 9997,
        priceNote: "/month",
        badge: "Bespoke",
        timeline: "12-month min",
        features: [
          "Dedicated marketing team",
          "All channels (SEO, PPC, social)",
          "PR & media outreach",
          "Influencer management",
          "International SEO",
          "Custom analytics platform",
          "CMO-level strategy",
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────
  // DESIGN & BRANDING
  // ─────────────────────────────────────────────
  {
    id: "branding",
    category: "design",
    name: "Design & Brand Identity",
    tagline: "Look premium, be unforgettable",
    gradient: "from-[#EC4899] to-[#F59E0B]",
    href: "/services",
    tiers: [
      {
        name: "Logo & Brand Basics",
        price: 995,
        priceNote: "one-off",
        badge: null,
        timeline: "1–2 weeks",
        features: [
          "Logo design (3 concepts)",
          "Brand colour palette",
          "Typography selection",
          "Business card design",
          "Brand guidelines PDF",
        ],
      },
      {
        name: "Full Brand Identity",
        price: 3995,
        priceNote: "one-off",
        badge: "Most Popular",
        timeline: "3–4 weeks",
        features: [
          "Logo + icon variations",
          "Full brand guidelines",
          "Social media templates",
          "Email signature",
          "Presentation template",
          "Brand voice & tone guide",
        ],
      },
      {
        name: "Brand Strategy + Design",
        price: 9995,
        priceNote: "one-off",
        badge: null,
        timeline: "6–8 weeks",
        features: [
          "Brand strategy workshop",
          "Market positioning",
          "Full identity system",
          "Brand collateral suite",
          "Print + digital assets",
          "Trademark guidance",
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────
  // PWA
  // ─────────────────────────────────────────────
  {
    id: "pwa",
    category: "web",
    name: "Progressive Web Apps (PWAs)",
    tagline: "App-like experience without app store hassles",
    gradient: "from-[#06B6D4] to-[#9333EA]",
    href: "/services",
    tiers: [
      {
        name: "Basic PWA",
        price: 3495,
        priceNote: "one-off",
        badge: null,
        timeline: "4–5 weeks",
        features: [
          "Offline mode",
          "Install to home screen",
          "Push notifications",
          "Cross-platform",
          "3 months support",
        ],
      },
      {
        name: "Advanced PWA",
        price: 7995,
        priceNote: "one-off",
        badge: "Most Popular",
        timeline: "6–8 weeks",
        features: [
          "All Basic features",
          "Background sync",
          "Complex offline data",
          "In-app payments",
          "Analytics dashboard",
          "6 months support",
        ],
      },
      {
        name: "Enterprise PWA",
        price: 19995,
        priceNote: "from",
        badge: null,
        timeline: "10–14 weeks",
        features: [
          "All Advanced features",
          "Custom service workers",
          "Biometric auth",
          "Camera / device APIs",
          "Full offline capability",
          "12 months support",
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────
  // WORDPRESS
  // ─────────────────────────────────────────────
  {
    id: "wordpress",
    category: "web",
    name: "WordPress Development",
    tagline: "Custom WordPress sites you can manage yourself",
    gradient: "from-[#4F46E5] to-[#10B981]",
    href: "/services",
    tiers: [
      {
        name: "WordPress Starter",
        price: 1295,
        priceNote: "one-off",
        badge: null,
        timeline: "2–3 weeks",
        features: [
          "Premium theme setup",
          "Up to 8 pages",
          "SEO optimised",
          "Contact forms",
          "Mobile responsive",
          "Training included",
        ],
      },
      {
        name: "WordPress Pro",
        price: 3495,
        priceNote: "one-off",
        badge: "Most Popular",
        timeline: "4–5 weeks",
        features: [
          "Custom theme development",
          "WooCommerce integration",
          "Membership / login area",
          "Advanced SEO",
          "Speed optimisation",
          "6 months support",
        ],
      },
      {
        name: "WordPress Enterprise",
        price: 8995,
        priceNote: "from",
        badge: null,
        timeline: "8–10 weeks",
        features: [
          "Fully custom theme",
          "Multi-site network",
          "Custom plugin development",
          "Advanced security",
          "Load balancing setup",
          "12 months support",
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────
  // DATA ANALYTICS
  // ─────────────────────────────────────────────
  {
    id: "analytics",
    category: "software",
    name: "Data & Analytics Dashboards",
    tagline: "Turn your data into decisions",
    gradient: "from-[#4F46E5] to-[#F59E0B]",
    href: "/services",
    tiers: [
      {
        name: "Basic Dashboard",
        price: 2995,
        priceNote: "one-off",
        badge: null,
        timeline: "3–4 weeks",
        features: [
          "5 KPI visualisations",
          "Google Analytics integration",
          "Monthly PDF reports",
          "1 data source",
          "3 months support",
        ],
      },
      {
        name: "Business Intelligence",
        price: 7995,
        priceNote: "one-off",
        badge: "Most Popular",
        timeline: "5–7 weeks",
        features: [
          "Real-time dashboard",
          "Unlimited KPIs",
          "Multiple data sources",
          "Custom charts & graphs",
          "Email report scheduling",
          "User access control",
        ],
      },
      {
        name: "Enterprise BI Platform",
        price: 29995,
        priceNote: "from",
        badge: null,
        timeline: "10–14 weeks",
        features: [
          "Custom data warehouse",
          "Predictive analytics",
          "AI-powered insights",
          "Data pipeline setup",
          "Compliance reporting",
          "12 months support",
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────
  // WHITE LABEL
  // ─────────────────────────────────────────────
  {
    id: "white-label",
    category: "enterprise",
    name: "White Label Development",
    tagline: "We build, you brand and sell",
    gradient: "from-[#8B5CF6] to-[#4F46E5]",
    href: "/services",
    tiers: [
      {
        name: "White Label Starter",
        price: 4995,
        priceNote: "per project",
        badge: null,
        timeline: "Varies",
        features: [
          "Your branding on all work",
          "NDA included",
          "Project management support",
          "Client communication templates",
          "Priority delivery",
        ],
      },
      {
        name: "Agency Partner",
        price: 1499,
        priceNote: "/month",
        badge: "Most Popular",
        timeline: "Ongoing",
        features: [
          "Dedicated account manager",
          "5 projects/month included",
          "Priority queue",
          "Your brand throughout",
          "Partner portal access",
          "Volume discounts",
        ],
      },
      {
        name: "Enterprise Partner",
        price: 4999,
        priceNote: "/month",
        badge: null,
        timeline: "Ongoing",
        features: [
          "Unlimited projects",
          "Dedicated senior dev team",
          "Same-day turnaround",
          "Co-branding option",
          "Revenue share available",
          "Custom SLA",
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────
  // MONTHLY RETAINERS
  // ─────────────────────────────────────────────
  {
    id: "retainer",
    category: "retainer",
    name: "Development Retainer",
    tagline: "Your team of developers, on demand",
    gradient: "from-[#9333EA] to-[#06B6D4]",
    href: "/pricing",
    isMonthly: true,
    tiers: [
      {
        name: "Starter Retainer",
        price: 799,
        priceNote: "/month",
        badge: null,
        timeline: "Monthly rolling",
        features: [
          "8 hrs dev time/month",
          "Content updates",
          "Bug fixes",
          "Performance monitoring",
          "24hr response time",
          "Monthly report",
        ],
      },
      {
        name: "Growth Retainer",
        price: 1599,
        priceNote: "/month",
        badge: "Most Popular",
        timeline: "Monthly rolling",
        features: [
          "20 hrs dev time/month",
          "New feature development",
          "Speed optimisation",
          "Security updates",
          "4hr response time",
          "Bi-weekly progress call",
        ],
      },
      {
        name: "Full Team Retainer",
        price: 4999,
        priceNote: "/month",
        badge: null,
        timeline: "Monthly rolling",
        features: [
          "60 hrs dev time/month",
          "Designer + developer",
          "Full stack capability",
          "Same-day response",
          "Weekly strategy call",
          "Slack channel access",
        ],
      },
      {
        name: "Dedicated Team",
        price: 14999,
        priceNote: "/month",
        badge: "Bespoke",
        timeline: "3-month min",
        features: [
          "Full-time dedicated squad",
          "2 senior devs + designer + PM",
          "Unlimited hours",
          "1hr response SLA",
          "Daily standups",
          "Your roadmap, our delivery",
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────
  // SECURITY
  // ─────────────────────────────────────────────
  {
    id: "security",
    category: "enterprise",
    name: "Cybersecurity & Compliance",
    tagline: "Protect your business from online threats",
    gradient: "from-[#EF4444] to-[#9333EA]",
    href: "/services",
    tiers: [
      {
        name: "Security Audit",
        price: 1995,
        priceNote: "one-off",
        badge: null,
        timeline: "1–2 weeks",
        features: [
          "Full site security scan",
          "Vulnerability report",
          "Fix recommendations",
          "GDPR compliance check",
          "SSL review",
        ],
      },
      {
        name: "Security Hardening",
        price: 4995,
        priceNote: "one-off",
        badge: "Most Popular",
        timeline: "3–4 weeks",
        features: [
          "Security audit included",
          "Fix all vulnerabilities",
          "WAF setup",
          "DDoS protection",
          "Penetration test (basic)",
          "6 months monitoring",
        ],
      },
      {
        name: "Enterprise Security",
        price: 14995,
        priceNote: "from",
        badge: null,
        timeline: "6–8 weeks",
        features: [
          "Full pen testing",
          "ISO27001 gap analysis",
          "SOC2 readiness",
          "Incident response plan",
          "Security training",
          "Ongoing monitoring",
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────
  // MIGRATION
  // ─────────────────────────────────────────────
  {
    id: "migration",
    category: "web",
    name: "Platform Migration",
    tagline: "Move to better tech without losing data or rankings",
    gradient: "from-[#06B6D4] to-[#4F46E5]",
    href: "/services",
    tiers: [
      {
        name: "Simple Migration",
        price: 1995,
        priceNote: "one-off",
        badge: null,
        timeline: "2–3 weeks",
        features: [
          "Data migration",
          "SEO preservation",
          "URL redirect setup",
          "Zero downtime",
          "3 months support",
        ],
      },
      {
        name: "Full Migration",
        price: 4995,
        priceNote: "one-off",
        badge: "Most Popular",
        timeline: "4–5 weeks",
        features: [
          "Full data + media migration",
          "Custom redirect mapping",
          "SEO audit pre/post",
          "CMS training",
          "Performance comparison",
          "6 months support",
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────
  // CARE PLANS (SUPPORT)
  // ─────────────────────────────────────────────
  {
    id: "care",
    category: "retainer",
    name: "Website Care Plans",
    tagline: "Keep your site secure, fast, and updated",
    gradient: "from-[#4F46E5] to-[#9333EA]",
    href: "/pricing",
    isMonthly: true,
    tiers: [
      {
        name: "Care Basic",
        price: 149,
        priceNote: "/month",
        badge: null,
        timeline: "Monthly rolling",
        features: [
          "Security updates",
          "Daily backups",
          "Uptime monitoring",
          "2 content changes/month",
          "Monthly report",
        ],
      },
      {
        name: "Care Pro",
        price: 349,
        priceNote: "/month",
        badge: "Most Popular",
        timeline: "Monthly rolling",
        features: [
          "Everything in Basic",
          "5 content changes/month",
          "Speed optimisation",
          "Plugin updates",
          "Priority 8hr support",
          "Security scan",
        ],
      },
      {
        name: "Care Elite",
        price: 699,
        priceNote: "/month",
        badge: null,
        timeline: "Monthly rolling",
        features: [
          "Unlimited content changes",
          "10 hrs dev work/month",
          "Same-day support",
          "A/B testing",
          "Monthly performance review",
          "CRO recommendations",
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────
  // ENTERPRISE BESPOKE
  // ─────────────────────────────────────────────
  {
    id: "digital-transformation",
    category: "enterprise",
    name: "Digital Transformation",
    tagline: "End-to-end digital overhaul for large organisations",
    gradient: "from-[#9333EA] to-[#EF4444]",
    href: "/book-consultation",
    tiers: [
      {
        name: "Digital Audit & Roadmap",
        price: 9995,
        priceNote: "one-off",
        badge: null,
        timeline: "4–6 weeks",
        features: [
          "Current state assessment",
          "Technology gap analysis",
          "Digital roadmap (3-year)",
          "Vendor recommendations",
          "ROI projections",
          "Executive presentation",
        ],
      },
      {
        name: "Transformation Programme",
        price: 250000,
        priceNote: "from",
        badge: "Enterprise",
        timeline: "6–18 months",
        features: [
          "Multi-phase delivery",
          "Dedicated programme manager",
          "Legacy system replacement",
          "Staff change management",
          "Compliance & governance",
          "Ongoing optimisation",
        ],
      },
      {
        name: "Full Digital Overhaul",
        price: 1000000,
        priceNote: "from",
        badge: "Bespoke",
        timeline: "12–36 months",
        features: [
          "Complete tech stack rebuild",
          "Dedicated engineering division",
          "Global rollout capability",
          "Enterprise integrations",
          "Board-level reporting",
          "5-year support SLA",
        ],
      },
    ],
  },
];

// ─── Pre-made bundles ─────────────────────────────────────────────────────────
export const PREMADE_BUNDLES = [
  {
    id: "startup-launch",
    name: "Startup Launch Bundle",
    tagline: "Everything to get your startup off the ground",
    badge: "🚀 Best for Startups",
    gradient: "from-[#9333EA] to-[#4F46E5]",
    originalPrice: 9485,
    bundlePrice: 6995,
    saving: 2490,
    includes: [
      "Professional Website (£2,495)",
      "AI Chatbot Starter (£2,995)",
      "Logo & Brand Basics (£995)",
      "SEO Starter — 3 months (£2,391)",
      "Google Business setup",
      "Social media profile setup",
    ],
    deliveryWeeks: "6–8",
    cta: "Launch My Startup",
  },
  {
    id: "scale-up",
    name: "Scale-Up Bundle",
    tagline: "For businesses ready to grow aggressively",
    badge: "📈 Most Popular Bundle",
    gradient: "from-[#10B981] to-[#9333EA]",
    originalPrice: 22482,
    bundlePrice: 16995,
    saving: 5487,
    includes: [
      "Enterprise Website (£5,995)",
      "AI Business Suite (£6,995)",
      "SEO Growth — 6 months (£8,982)",
      "Analytics Dashboard (£2,995)",
      "Conversion Rate Audit",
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
    originalPrice: 14485,
    bundlePrice: 10995,
    saving: 3490,
    includes: [
      "Growth E-Commerce Store (£4,995)",
      "SEO Growth — 6 months (£8,982)",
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
    originalPrice: 24485,
    bundlePrice: 18995,
    saving: 5490,
    includes: [
      "Professional Website (£2,495)",
      "Professional Mobile App (£14,995)",
      "App Store optimisation (ASO)",
      "SEO Starter — 6 months (£4,782)",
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
    originalPrice: 149985,
    bundlePrice: 119995,
    saving: 29990,
    includes: [
      "Corporate Website Platform (£25,000)",
      "Enterprise Mobile App (£34,995)",
      "AI Enterprise Suite (£14,995)",
      "Enterprise Marketing (12 months £119,964)",
      "Enterprise BI Dashboard (£29,995)",
      "Security Hardening (£4,995)",
      "Dedicated project director",
    ],
    deliveryWeeks: "20–32",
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
