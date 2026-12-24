// @ts-nocheck
"use client";
import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { formatMoneyShort } from "@/lib/currency";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  Globe,
  Smartphone,
  Bot,
  ShoppingCart,
  TrendingUp,
  Settings,
  CheckCircle,
  ArrowRight,
  Star,
  Shield,
  Clock,
  Package,
  ChevronDown,
  ChevronUp,
  Zap,
  X,
  FileText,
  Users,
  Award,
  Repeat,
  CreditCard,
  Calendar,
  Code,
  Rocket,
  BarChart,
  Layout,
  Database,
  Lock,
  RefreshCw,
  Wrench,
  GraduationCap,
  Sparkles,
  Building2,
  Target,
  Plus,
  Minus,
  Info,
} from "lucide-react";
import {
  ALL_SERVICES,
  PREMADE_BUNDLES,
  SERVICE_CATEGORIES,
} from "@/data/allServicesPricing";

// ─── PRICING DATA ─────────────────────────────────────────────────────────────

const CATEGORIES = [
  { id: "all", label: "All Services" },
  { id: "web", label: "Websites" },
  { id: "mobile", label: "Mobile Apps" },
  { id: "ai", label: "AI & Automation" },
  { id: "ecommerce", label: "E-Commerce" },
  { id: "marketing", label: "SEO & Marketing" },
  { id: "software", label: "Custom Software" },
  { id: "retainer", label: "Monthly Retainers" },
  { id: "support", label: "Support & Maintenance" },
];

const ONE_OFF_PACKAGES = [
  // ── WEBSITES ──
  {
    id: "web-starter",
    category: "web",
    name: "Starter Website",
    tagline: "Perfect for new businesses",
    icon: Globe,
    gradient: "from-[#4F46E5] to-[#06B6D4]",
    price: 995,
    priceNote: "one-off",
    timeline: "2–3 weeks",
    popular: false,
    features: [
      "5-page custom website",
      "Mobile responsive design",
      "Basic SEO setup",
      "Contact form",
      "Google Analytics",
      "3 months free support",
      "Free domain connection",
    ],
    notIncluded: ["Blog system", "E-commerce", "CMS training"],
    results: "Get online fast",
    badge: null,
  },
  {
    id: "web-pro",
    category: "web",
    name: "Professional Website",
    tagline: "For growing businesses",
    icon: Globe,
    gradient: "from-[#9333EA] to-[#4F46E5]",
    price: 2495,
    priceNote: "one-off",
    timeline: "3–4 weeks",
    popular: true,
    features: [
      "Up to 15 pages",
      "Custom design & animations",
      "Advanced SEO (meta, schema)",
      "Blog / news section",
      "Email marketing integration",
      "Google Analytics + heatmaps",
      "CMS so you can edit content",
      "6 months free support",
      "Speed optimised (<2s load)",
    ],
    notIncluded: ["E-commerce", "Booking system"],
    results: "Avg 150% more leads",
    badge: "Most Popular",
  },
  {
    id: "web-enterprise",
    category: "web",
    name: "Enterprise Website",
    tagline: "For established brands",
    icon: Globe,
    gradient: "from-[#4F46E5] to-[#9333EA]",
    price: 5995,
    priceNote: "one-off",
    timeline: "6–8 weeks",
    popular: false,
    features: [
      "Unlimited pages",
      "Premium custom design",
      "Full SEO suite + content",
      "Blog + multi-author CMS",
      "Advanced analytics dashboard",
      "Multi-language support",
      "A/B testing setup",
      "12 months free support",
      "Dedicated project manager",
      "Priority same-day support",
    ],
    notIncluded: [],
    results: "Enterprise-grade digital presence",
    badge: null,
  },
  // ── MOBILE APPS ──
  {
    id: "app-starter",
    category: "mobile",
    name: "App — Starter",
    tagline: "iOS or Android, core features",
    icon: Smartphone,
    gradient: "from-[#9333EA] to-[#EC4899]",
    price: 6995,
    priceNote: "one-off",
    timeline: "6–8 weeks",
    popular: false,
    features: [
      "iOS OR Android (one platform)",
      "Up to 8 screens",
      "Push notifications",
      "Basic analytics",
      "App Store / Play Store submission",
      "6 months support",
    ],
    notIncluded: ["Both platforms", "In-app payments", "Offline mode"],
    results: "Live in 8 weeks",
    badge: null,
  },
  {
    id: "app-pro",
    category: "mobile",
    name: "App — Professional",
    tagline: "iOS & Android, full featured",
    icon: Smartphone,
    gradient: "from-[#8B5CF6] to-[#4F46E5]",
    price: 14995,
    priceNote: "one-off",
    timeline: "10–12 weeks",
    popular: true,
    features: [
      "iOS AND Android",
      "Unlimited screens",
      "Push notifications + deep links",
      "In-app payments (Stripe)",
      "Offline functionality",
      "User accounts & auth",
      "Analytics dashboard",
      "App Store + Play Store",
      "12 months support",
    ],
    notIncluded: [],
    results: "Avg 10k+ downloads in 3 months",
    badge: "Best Value",
  },
  {
    id: "app-enterprise",
    category: "mobile",
    name: "App — Enterprise",
    tagline: "Complex apps at scale",
    icon: Smartphone,
    gradient: "from-[#4F46E5] to-[#06B6D4]",
    price: 29995,
    priceNote: "one-off",
    timeline: "16–20 weeks",
    popular: false,
    features: [
      "iOS, Android & Web (PWA)",
      "Custom backend API",
      "Advanced push + segmentation",
      "Subscription billing",
      "Real-time features (sockets)",
      "Admin dashboard",
      "Custom analytics",
      "24 months support",
      "Dedicated senior developer",
    ],
    notIncluded: [],
    results: "Enterprise-grade mobile solution",
    badge: null,
  },
  // ── AI & AUTOMATION ──
  {
    id: "ai-starter",
    category: "ai",
    name: "AI Starter Package",
    tagline: "One AI integration to start",
    icon: Bot,
    gradient: "from-[#06B6D4] to-[#9333EA]",
    price: 2995,
    priceNote: "one-off",
    timeline: "3–4 weeks",
    popular: false,
    features: [
      "AI chatbot for your website",
      "Answers FAQs automatically",
      "Lead capture integration",
      "Email notification on new leads",
      "Basic CRM connection",
      "3 months support",
    ],
    notIncluded: [
      "WhatsApp / multi-channel",
      "Custom AI training",
      "Workflow automation",
    ],
    results: "Save 10+ hrs/week",
    badge: "🔥 Trending",
  },
  {
    id: "ai-pro",
    category: "ai",
    name: "AI Business Suite",
    tagline: "Full automation stack",
    icon: Bot,
    gradient: "from-[#10B981] to-[#06B6D4]",
    price: 6995,
    priceNote: "one-off",
    timeline: "5–6 weeks",
    popular: true,
    features: [
      "AI chatbot (website + WhatsApp)",
      "Lead qualification & scoring",
      "Appointment booking automation",
      "Email & SMS automation flows",
      "CRM integration (HubSpot / custom)",
      "Custom AI persona & training",
      "5 workflow automations",
      "Analytics dashboard",
      "6 months support",
    ],
    notIncluded: [],
    results: "Avg 30 hrs/week saved",
    badge: "Most Popular",
  },
  {
    id: "ai-enterprise",
    category: "ai",
    name: "AI Enterprise",
    tagline: "Fully custom AI infrastructure",
    icon: Bot,
    gradient: "from-[#9333EA] to-[#4F46E5]",
    price: 14995,
    priceNote: "one-off",
    timeline: "8–10 weeks",
    popular: false,
    features: [
      "Custom AI model fine-tuning",
      "Unlimited automation workflows",
      "Omni-channel AI (website, WhatsApp, email, phone)",
      "Document processing AI",
      "Custom data integrations",
      "Real-time AI analytics",
      "Dedicated AI engineer",
      "12 months support",
    ],
    notIncluded: [],
    results: "Full business transformation",
    badge: null,
  },
  // ── E-COMMERCE ──
  {
    id: "ecom-starter",
    category: "ecommerce",
    name: "E-Commerce Starter",
    tagline: "Start selling online fast",
    icon: ShoppingCart,
    gradient: "from-[#F59E0B] to-[#EF4444]",
    price: 1995,
    priceNote: "one-off",
    timeline: "4–5 weeks",
    popular: false,
    features: [
      "Up to 50 products",
      "Stripe + PayPal payments",
      "Mobile-responsive storefront",
      "Shopping cart & checkout",
      "Basic SEO setup",
      "Order management",
      "3 months support",
    ],
    notIncluded: [
      "Inventory automation",
      "Subscriptions",
      "Marketplace integration",
    ],
    results: "Live store in 5 weeks",
    badge: null,
  },
  {
    id: "ecom-pro",
    category: "ecommerce",
    name: "E-Commerce Pro",
    tagline: "Scale your online business",
    icon: ShoppingCart,
    gradient: "from-[#EF4444] to-[#9333EA]",
    price: 4995,
    priceNote: "one-off",
    timeline: "6–8 weeks",
    popular: true,
    features: [
      "Unlimited products",
      "All payment methods",
      "Customer accounts & wishlists",
      "Discount codes & promotions",
      "Abandoned cart emails",
      "Inventory management",
      "Analytics & sales reports",
      "Email marketing integration",
      "6 months support",
    ],
    notIncluded: [],
    results: "Avg £250k annual sales",
    badge: "Best Value",
  },
  {
    id: "ecom-enterprise",
    category: "ecommerce",
    name: "E-Commerce Enterprise",
    tagline: "High-volume & multi-vendor",
    icon: ShoppingCart,
    gradient: "from-[#9333EA] to-[#F59E0B]",
    price: 9995,
    priceNote: "one-off",
    timeline: "10–12 weeks",
    popular: false,
    features: [
      "Marketplace / multi-vendor",
      "Subscription billing",
      "B2B pricing & accounts",
      "Advanced inventory system",
      "Shipping carrier integration",
      "Custom checkout flows",
      "Loyalty programme",
      "12 months support",
    ],
    notIncluded: [],
    results: "Enterprise e-commerce at scale",
    badge: null,
  },
  // ── CUSTOM SOFTWARE ──
  {
    id: "mvp",
    category: "software",
    name: "MVP Development",
    tagline: "Launch your startup in 6 weeks",
    icon: Rocket,
    gradient: "from-[#8B5CF6] to-[#EC4899]",
    price: 9995,
    priceNote: "from",
    timeline: "5–7 weeks",
    popular: false,
    features: [
      "Core feature development",
      "User authentication",
      "Database & API",
      "Admin dashboard",
      "Investor-ready demo",
      "Deployment & launch",
      "3 months post-launch support",
    ],
    notIncluded: [],
    results: "Get funded faster",
    badge: "🚀 Startups",
  },
  {
    id: "saas",
    category: "software",
    name: "SaaS Platform",
    tagline: "Your own subscription software",
    icon: Database,
    gradient: "from-[#4F46E5] to-[#8B5CF6]",
    price: 19995,
    priceNote: "from",
    timeline: "12–16 weeks",
    popular: false,
    features: [
      "Multi-tenant architecture",
      "User management & roles",
      "Stripe subscription billing",
      "Usage-based pricing support",
      "Admin dashboard",
      "API for integrations",
      "Analytics & reporting",
      "12 months support",
    ],
    notIncluded: [],
    results: "Build recurring revenue",
    badge: null,
  },
  {
    id: "booking-system",
    category: "software",
    name: "Booking & Scheduling System",
    tagline: "Automate appointments 24/7",
    icon: Calendar,
    gradient: "from-[#06B6D4] to-[#4F46E5]",
    price: 4995,
    priceNote: "one-off",
    timeline: "5–6 weeks",
    popular: false,
    features: [
      "Online booking calendar",
      "SMS & email confirmations",
      "Payment at booking",
      "Staff management",
      "Google Calendar sync",
      "Automated reminders",
      "Customer database",
    ],
    notIncluded: [],
    results: "-90% no-shows",
    badge: null,
  },
];

const MONTHLY_RETAINERS = [
  {
    id: "seo-starter",
    category: "marketing",
    name: "SEO Starter",
    tagline: "Get found on Google",
    icon: TrendingUp,
    gradient: "from-[#10B981] to-[#06B6D4]",
    price: 499,
    priceNote: "/month",
    commitment: "3-month minimum",
    popular: false,
    features: [
      "10 target keywords",
      "Monthly SEO report",
      "On-page optimisation",
      "Google Search Console",
      "Technical SEO audit",
      "Local SEO included",
      "30-min monthly strategy call",
    ],
    results: "Avg +40% traffic in 3 months",
    badge: null,
  },
  {
    id: "seo-growth",
    category: "marketing",
    name: "SEO Growth",
    tagline: "Dominate your competitors",
    icon: TrendingUp,
    gradient: "from-[#9333EA] to-[#10B981]",
    price: 1497,
    priceNote: "/month",
    commitment: "3-month minimum",
    popular: true,
    features: [
      "30 target keywords",
      "Google Ads management (£2k spend)",
      "4 blog posts/month",
      "Link building campaign",
      "Weekly ranking reports",
      "Conversion rate monitoring",
      "Bi-weekly strategy calls",
      "Schema markup",
    ],
    results: "Avg +180% traffic in 6 months",
    badge: "Most Popular",
  },
  {
    id: "seo-dominate",
    category: "marketing",
    name: "SEO Dominate",
    tagline: "Full-service digital marketing",
    icon: TrendingUp,
    gradient: "from-[#4F46E5] to-[#9333EA]",
    price: 2997,
    priceNote: "/month",
    commitment: "6-month minimum",
    popular: false,
    features: [
      "Unlimited keywords",
      "Full PPC management",
      "8 blogs + 4 landing pages/month",
      "Premium link building (DR50+)",
      "CRO & A/B testing",
      "Social media management",
      "Weekly calls",
      "Competitor monitoring",
    ],
    results: "Full-funnel growth retainer",
    badge: "Max Growth",
  },
  {
    id: "retainer-support",
    category: "retainer",
    name: "Dev Retainer — Starter",
    tagline: "Ongoing development support",
    icon: Wrench,
    gradient: "from-[#06B6D4] to-[#4F46E5]",
    price: 799,
    priceNote: "/month",
    commitment: "Monthly rolling",
    popular: false,
    features: [
      "8 hours dev time/month",
      "Content updates",
      "Bug fixes",
      "Performance monitoring",
      "Priority support (24hr response)",
      "Monthly report",
    ],
    results: "Peace of mind",
    badge: null,
  },
  {
    id: "retainer-growth",
    category: "retainer",
    name: "Dev Retainer — Growth",
    tagline: "Regular new features & improvements",
    icon: Wrench,
    gradient: "from-[#9333EA] to-[#06B6D4]",
    price: 1599,
    priceNote: "/month",
    commitment: "Monthly rolling",
    popular: true,
    features: [
      "20 hours dev time/month",
      "New feature development",
      "Performance optimisation",
      "Security updates",
      "Priority support (4hr response)",
      "Monthly strategy call",
      "Bi-weekly progress report",
    ],
    results: "Continuous improvement",
    badge: "Best Value",
  },
];

const SUPPORT_PLANS = [
  {
    id: "care-basic",
    category: "support",
    name: "Care Plan — Basic",
    icon: Shield,
    price: 149,
    priceNote: "/month",
    features: [
      "Security updates",
      "Daily backups",
      "Uptime monitoring",
      "2 content changes/month",
      "Monthly report",
    ],
    gradient: "from-[#4F46E5] to-[#06B6D4]",
  },
  {
    id: "care-pro",
    category: "support",
    name: "Care Plan — Pro",
    icon: Shield,
    price: 349,
    priceNote: "/month",
    popular: true,
    features: [
      "Everything in Basic",
      "5 content changes/month",
      "Speed optimisation",
      "Plugin/package updates",
      "Priority 8hr support",
      "Bi-monthly security scan",
    ],
    gradient: "from-[#9333EA] to-[#4F46E5]",
  },
  {
    id: "care-elite",
    category: "support",
    name: "Care Plan — Elite",
    icon: Shield,
    price: 699,
    priceNote: "/month",
    features: [
      "Everything in Pro",
      "Unlimited content changes",
      "10 hrs dev work/month",
      "Same-day support",
      "Monthly performance review",
      "A/B testing ongoing",
    ],
    gradient: "from-[#4F46E5] to-[#9333EA]",
  },
];

const ADD_ONS = [
  { name: "Extra page design", price: 195 },
  { name: "Logo & brand identity", price: 995 },
  { name: "Copywriting (per page)", price: 149 },
  { name: "Stock photo licence set", price: 195 },
  { name: "Video background / hero video", price: 395 },
  { name: "AI chatbot add-on", price: 1495 },
  { name: "Booking system add-on", price: 1995 },
  { name: "Multi-language (per language)", price: 595 },
  { name: "Rush delivery (50% faster)", price: "25% uplift" },
  { name: "Dedicated project manager", price: 495 },
];

// ─── CARD COMPONENT ───────────────────────────────────────────────────────────

function PriceCard({ pkg, onSelect }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = pkg.icon;
  return (
    <div
      className={`relative flex flex-col rounded-2xl border transition-all duration-300 hover:-translate-y-1 ${
        pkg.popular
          ? "border-[#9333EA] bg-linear-to-b from-[#9333EA]/15 to-[#4F46E5]/5 shadow-2xl shadow-[#9333EA]/20"
          : "border-white/10 bg-white/5 hover:border-white/20"
      }`}
    >
      {pkg.badge && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
          <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white text-xs font-bold px-4 py-1.5 rounded-full whitespace-nowrap shadow-lg">
            {pkg.badge}
          </span>
        </div>
      )}

      <div className="p-6 flex-1">
        {/* Header */}
        <div className="flex items-start gap-3 mb-4">
          <div
            className={`w-10 h-10 rounded-xl bg-linear-to-br ${pkg.gradient} flex items-center justify-center shrink-0`}
          >
            <Icon size={20} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-white font-black text-lg leading-tight">
              {pkg.name}
            </h3>
            <p className="text-white/50 text-xs mt-0.5">{pkg.tagline}</p>
          </div>
        </div>

        {/* Price */}
        <div className="mb-5">
          <div className="flex items-baseline gap-1">
            <span className="text-white/50 text-sm">£</span>
            <span className="text-4xl font-black text-white">
              {pkg.price.toLocaleString()}
            </span>
            <span className="text-white/50 text-sm">{pkg.priceNote}</span>
          </div>
          {pkg.timeline && (
            <p className="text-white/40 text-xs mt-1">
              ⏱ Delivery: {pkg.timeline}
            </p>
          )}
          {pkg.commitment && (
            <p className="text-white/40 text-xs mt-1">📅 {pkg.commitment}</p>
          )}
          {pkg.results && (
            <div className="mt-2 inline-flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 text-green-400 text-xs px-2.5 py-1 rounded-full font-medium">
              <Star size={11} />
              {pkg.results}
            </div>
          )}
        </div>

        {/* Features */}
        <div className="space-y-2 mb-4">
          {(expanded ? pkg.features : pkg.features.slice(0, 5)).map((f) => (
            <div
              key={f}
              className="flex items-start gap-2 text-sm text-white/80"
            >
              <CheckCircle
                size={14}
                className="text-green-400 shrink-0 mt-0.5"
              />
              <span>{f}</span>
            </div>
          ))}
          {pkg.notIncluded?.length > 0 &&
            expanded &&
            pkg.notIncluded.map((f) => (
              <div
                key={f}
                className="flex items-start gap-2 text-sm text-white/30"
              >
                <X size={14} className="shrink-0 mt-0.5" />
                <span>{f}</span>
              </div>
            ))}
        </div>

        {pkg.features.length > 5 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-[#9333EA] text-xs font-semibold mb-4 hover:text-[#a855f7] transition-colors"
          >
            {expanded ? (
              <>
                <ChevronUp size={14} /> Show less
              </>
            ) : (
              <>
                <ChevronDown size={14} /> +{pkg.features.length - 5} more
                features
              </>
            )}
          </button>
        )}
      </div>

      {/* CTA */}
      <div className="px-6 pb-6">
        <a
          href="/book-consultation"
          className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all ${
            pkg.popular
              ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white hover:opacity-90 shadow-lg"
              : "bg-white/10 text-white hover:bg-white/15"
          }`}
        >
          Get Started <ArrowRight size={16} />
        </a>
      </div>
    </div>
  );
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────

export default function PricingPage() {
  const { formatPrice, currencyCode } = useLocale();
  const [activeCategory, setActiveCategory] = useState("all");
  const [billingType, setBillingType] = useState("all");
  const [showBundles, setShowBundles] = useState(false);

  const allPackages = [...ONE_OFF_PACKAGES, ...MONTHLY_RETAINERS];

  const filtered = allPackages.filter((pkg) => {
    const catMatch =
      activeCategory === "all" || pkg.category === activeCategory;
    const billMatch =
      billingType === "all" ||
      (billingType === "onetime" &&
        (pkg.priceNote === "one-off" || pkg.priceNote === "from")) ||
      (billingType === "monthly" && pkg.priceNote?.includes("/month"));
    return catMatch && billMatch;
  });

  const showSupport =
    (activeCategory === "all" || activeCategory === "support") && !showBundles;
  const showAddOns = activeCategory === "all" && !showBundles;

  return (
    <div className="min-h-screen bg-[#050510]">
      <Header />

      <main className="pt-24 pb-32">
        {/* Hero */}
        <section className="py-16 px-4 text-center relative">
          <div className="absolute inset-0 bg-linear-to-b from-[#9333EA]/10 to-transparent pointer-events-none" />
          <div className="max-w-4xl mx-auto relative">
            <div className="inline-flex items-center gap-2 bg-[#9333EA]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
              <Sparkles size={16} className="text-[#9333EA]" />
              <span className="text-white/80 text-sm font-medium">
                Transparent pricing — no surprises
              </span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-white mb-5 leading-tight">
              Every budget.
              <br />
              <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent">
                Every business.
              </span>
            </h1>
            <p className="text-white/60 text-xl max-w-2xl mx-auto mb-8">
              Clear, fixed pricing across all our services. No hidden fees, no
              surprises.
            </p>
            <div className="flex flex-wrap justify-center gap-6 text-white/70 text-sm">
              {[
                "✓ No setup fees",
                "✓ Free consultation",
                "✓ Fixed-price projects",
                "✓ 100% satisfaction guarantee",
              ].map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>
        </section>

        {/* Filters */}
        <div className="sticky top-16 z-30 bg-[#050510]/95 backdrop-blur-sm border-y border-white/5 py-4 px-4 mb-12">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap gap-2 justify-center">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setShowBundles(false);
                  }}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                    activeCategory === cat.id && !showBundles
                      ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white shadow-lg"
                      : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white border border-white/10"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
              <button
                onClick={() => {
                  setShowBundles(true);
                  setActiveCategory("all");
                }}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  showBundles
                    ? "bg-linear-to-r from-[#F59E0B] to-[#EF4444] text-white shadow-lg"
                    : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white border border-white/10"
                }`}
              >
                🎁 Pre-Made Bundles
              </button>
            </div>
            <div className="flex justify-center gap-3 mt-3">
              {[
                { id: "all", label: "All" },
                { id: "onetime", label: "One-off Projects" },
                { id: "monthly", label: "Monthly Plans" },
              ].map((b) => (
                <button
                  key={b.id}
                  onClick={() => setBillingType(b.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    billingType === b.id
                      ? "bg-white/20 text-white"
                      : "text-white/40 hover:text-white"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 space-y-20">
          {/* BUNDLES VIEW */}
          {showBundles && (
            <div>
              <div className="text-center mb-10">
                <h2 className="text-3xl font-black text-white mb-3">
                  Pre-Made Bundles
                </h2>
                <p className="text-white/60">
                  Bundle multiple services and save up to 25% vs buying
                  separately.
                </p>
              </div>
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                {PREMADE_BUNDLES.map((bundle) => (
                  <div
                    key={bundle.id}
                    className="relative bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-[#9333EA]/40 hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="absolute -top-3 left-5">
                      <span
                        className={`bg-linear-to-r from-[#F59E0B] to-[#EF4444] text-white text-xs font-bold px-3 py-1 rounded-full`}
                      >
                        {bundle.badge}
                      </span>
                    </div>
                    <h3 className="text-white font-black text-xl mt-2 mb-1">
                      {bundle.name}
                    </h3>
                    <p className="text-white/50 text-sm mb-4">
                      {bundle.tagline}
                    </p>
                    <div className="flex items-end gap-3 mb-1">
                      <div className="text-4xl font-black text-white">
                        {formatPrice(bundle.bundlePrice)}
                      </div>
                      <div className="text-white/30 text-xs line-through mb-1">
                        {formatPrice(bundle.originalPrice)}
                      </div>
                    </div>
                    <div className="inline-flex items-center gap-1 bg-green-500/15 border border-green-500/25 text-green-400 text-xs px-2.5 py-1 rounded-full font-semibold mb-5">
                      Save {formatPrice(bundle.saving)}
                    </div>
                    <ul className="space-y-2 mb-4">
                      {bundle.includes.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-sm text-white/70"
                        >
                          <CheckCircle
                            size={13}
                            className="text-green-400 shrink-0 mt-0.5"
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                    <p className="text-white/30 text-xs mb-4">
                      ⏱ {bundle.deliveryWeeks} weeks delivery
                    </p>
                    <a
                      href="/book-consultation"
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white hover:opacity-90 transition-opacity"
                    >
                      {bundle.cta} <ArrowRight size={16} />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Main packages grid */}
          {!showBundles && filtered.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((pkg) => (
                <PriceCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          )}

          {/* Support plans */}
          {showSupport && (
            <div>
              <div className="text-center mb-10">
                <h2 className="text-3xl font-black text-white mb-3">
                  Website Care Plans
                </h2>
                <p className="text-white/60">
                  Keep your site secure, fast, and updated — every month.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {SUPPORT_PLANS.map((plan) => {
                  const Icon = plan.icon;
                  return (
                    <div
                      key={plan.id}
                      className={`rounded-2xl border p-6 flex flex-col transition-all hover:-translate-y-1 ${
                        plan.popular
                          ? "border-[#9333EA] bg-[#9333EA]/10"
                          : "border-white/10 bg-white/5"
                      }`}
                    >
                      {plan.popular && (
                        <div className="text-center mb-4">
                          <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white text-xs font-bold px-4 py-1.5 rounded-full">
                            Most Popular
                          </span>
                        </div>
                      )}
                      <div
                        className={`w-10 h-10 rounded-xl bg-linear-to-br ${plan.gradient} flex items-center justify-center mb-4`}
                      >
                        <Icon size={20} className="text-white" />
                      </div>
                      <h3 className="text-white font-black text-xl mb-1">
                        {plan.name}
                      </h3>
                      <div className="flex items-baseline gap-1 mb-5">
                        <span className="text-white/50 text-sm">£</span>
                        <span className="text-3xl font-black text-white">
                          {plan.price}
                        </span>
                        <span className="text-white/50 text-sm">/month</span>
                      </div>
                      <div className="space-y-2 flex-1 mb-5">
                        {plan.features.map((f) => (
                          <div
                            key={f}
                            className="flex items-start gap-2 text-sm text-white/80"
                          >
                            <CheckCircle
                              size={14}
                              className="text-green-400 shrink-0 mt-0.5"
                            />
                            {f}
                          </div>
                        ))}
                      </div>
                      <a
                        href="/book-consultation"
                        className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all ${
                          plan.popular
                            ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white hover:opacity-90"
                            : "bg-white/10 text-white hover:bg-white/15"
                        }`}
                      >
                        Get Started <ArrowRight size={16} />
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Add-ons */}
          {showAddOns && (
            <div>
              <div className="text-center mb-10">
                <h2 className="text-3xl font-black text-white mb-3">
                  Add-Ons & Extras
                </h2>
                <p className="text-white/60">
                  Bolt these onto any project for an enhanced result.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {ADD_ONS.map((addon) => (
                  <div
                    key={addon.name}
                    className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-white/20 transition-colors"
                  >
                    <p className="text-white/80 text-sm font-medium mb-2">
                      {addon.name}
                    </p>
                    <p className="text-[#9333EA] font-black">
                      {typeof addon.price === "number"
                        ? formatPrice(addon.price)
                        : addon.price}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Enterprise & Million-Pound Projects */}
          {(activeCategory === "all" || activeCategory === "enterprise") &&
            !showBundles && (
              <div>
                <div className="text-center mb-10">
                  <div className="inline-flex items-center gap-2 bg-linear-to-r from-[#F59E0B]/20 to-[#EF4444]/20 border border-[#F59E0B]/30 rounded-full px-4 py-2 mb-4">
                    <Building2 size={16} className="text-[#F59E0B]" />
                    <span className="text-white/80 text-sm font-medium">
                      Enterprise & Large-Scale Projects
                    </span>
                  </div>
                  <h2 className="text-3xl font-black text-white mb-3">
                    {formatMoneyShort(50000, currencyCode)} – {formatMoneyShort(1000000, currencyCode)}+ Bespoke Projects
                  </h2>
                  <p className="text-white/60 max-w-2xl mx-auto">
                    Full digital transformations, platform-scale apps, and
                    enterprise ecosystems. Fixed scopes or ongoing team
                    retainers — we handle projects of any size.
                  </p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {ALL_SERVICES.filter((s) =>
                    s.tiers.some((t) => t.price >= 50000),
                  ).map((service) => {
                    const enterpriseTiers = service.tiers.filter(
                      (t) => t.price >= 50000,
                    );
                    return enterpriseTiers.map((tier) => {
                      const displayPrice = formatMoneyShort(tier.price, currencyCode);
                      return (
                        <div
                          key={`${service.id}-${tier.name}`}
                          className="relative bg-linear-to-br from-[#F59E0B]/10 to-[#EF4444]/10 border border-[#F59E0B]/20 rounded-2xl p-6 hover:border-[#F59E0B]/40 hover:-translate-y-1 transition-all duration-300"
                        >
                          <div className="absolute -top-3 left-5">
                            <span className="bg-linear-to-r from-[#F59E0B] to-[#EF4444] text-white text-xs font-bold px-3 py-1 rounded-full">
                              {tier.badge || "Enterprise"}
                            </span>
                          </div>
                          <h3 className="text-white font-black text-lg mt-2 mb-1">
                            {service.name}
                          </h3>
                          <p className="text-white/50 text-sm mb-3">
                            {tier.name}
                          </p>
                          <div className="flex items-baseline gap-1 mb-3">
                            <span className="text-4xl font-black text-white">
                              {displayPrice}
                            </span>
                            <span className="text-white/40 text-sm">
                              {tier.priceNote}
                            </span>
                          </div>
                          {tier.timeline && (
                            <p className="text-white/40 text-xs mb-3">
                              ⏱ {tier.timeline}
                            </p>
                          )}
                          <ul className="space-y-2 mb-5">
                            {tier.features.map((f) => (
                              <li
                                key={f}
                                className="flex items-start gap-2 text-sm text-white/70"
                              >
                                <CheckCircle
                                  size={13}
                                  className="text-yellow-400 shrink-0 mt-0.5"
                                />
                                {f}
                              </li>
                            ))}
                          </ul>
                          <a
                            href="/book-consultation"
                            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm bg-linear-to-r from-[#F59E0B] to-[#EF4444] text-white hover:opacity-90 transition-opacity"
                          >
                            Get Custom Quote <ArrowRight size={15} />
                          </a>
                        </div>
                      );
                    });
                  })}
                </div>
                <div className="mt-8 bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
                  <p className="text-white/70 text-sm mb-3">
                    Enterprise projects are always scoped individually. We
                    provide a detailed proposal with fixed milestones, payment
                    schedule, and guaranteed delivery.
                  </p>
                  <a
                    href="/book-consultation"
                    className="inline-flex items-center gap-2 text-[#F59E0B] font-semibold text-sm hover:text-[#FCD34D] transition-colors"
                  >
                    Book an Enterprise Discovery Call <ArrowRight size={14} />
                  </a>
                </div>
              </div>
            )}

          {/* Currency note — global */}
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-6 flex items-start gap-4">
            <Globe size={24} className="text-blue-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-white font-bold mb-1">
                Global clients welcome
              </h3>
              <p className="text-white/60 text-sm">
                Prices are set in GBP and shown in your currency wherever you are — currently {currencyCode}, at indicative rates. Checkout charges in your currency via Stripe or PayPal, or pay by bank transfer or SWIFT. Invoices available in GBP, USD and EUR.
              </p>
            </div>
          </div>

          {/* FAQ */}
          <div>
            <h2 className="text-3xl font-black text-white text-center mb-10">
              Pricing Questions
            </h2>
            <div className="max-w-3xl mx-auto space-y-4">
              {[
                {
                  q: "Do you offer payment plans?",
                  a: "Yes! For projects over £2,000 we split into 50% upfront and 50% on completion. For larger projects (£5,000+) we offer 3-stage payments: 40% start, 40% midway, 20% on delivery.",
                },
                {
                  q: "Can I upgrade my plan later?",
                  a: "Absolutely. Most clients start with a Starter package and upgrade as their business grows. We prorate costs so you only pay the difference.",
                },
                {
                  q: "What's included in 'support'?",
                  a: "Bug fixes, security patches, performance monitoring, and minor content updates. It does not include new features (those are quoted separately or on a retainer).",
                },
                {
                  q: "Do you offer discounts for non-profits?",
                  a: "Yes — 20% discount for registered charities and non-profits. We also offer discounted rates for startups in their first year. Just mention it on your call.",
                },
                {
                  q: "What if I need something custom?",
                  a: "Most of our work is bespoke. These prices are starting points — book a free consultation and we'll quote your exact requirements with no obligation.",
                },
                {
                  q: "Are there any hidden fees?",
                  a: "Never. Your quote is your price. The only additional costs are third-party services you choose (hosting, domain, Stripe fees) which are your costs, not ours.",
                },
              ].map((item, i) => (
                <FAQItem key={i} q={item.q} a={item.a} />
              ))}
            </div>
          </div>

          {/* Final CTA */}
          <div className="text-center bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-3xl p-12">
            <h2 className="text-4xl font-black text-white mb-4">
              Not sure what you need?
            </h2>
            <p className="text-white/60 text-lg mb-8 max-w-xl mx-auto">
              Book a free 30-minute call. We'll understand your goals and
              recommend the right package — no pressure, no sales pitch.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/book-consultation"
                className="inline-flex items-center justify-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-opacity"
              >
                <Calendar size={20} /> Book Free Strategy Call
              </a>
              <a
                href="/pricing-pdf"
                className="inline-flex items-center justify-center gap-2 bg-white/10 text-white px-8 py-4 rounded-xl font-bold hover:bg-white/15 transition-colors"
              >
                <FileText size={20} /> Download Brochure
              </a>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-white/10 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left hover:bg-white/5 transition-colors"
      >
        <span className="text-white font-semibold text-sm">{q}</span>
        {open ? (
          <ChevronUp size={18} className="text-[#9333EA] shrink-0" />
        ) : (
          <ChevronDown size={18} className="text-white/40 shrink-0" />
        )}
      </button>
      {open && (
        <div className="px-6 pb-5 pt-1 bg-white/3">
          <p className="text-white/60 text-sm leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  );
}
