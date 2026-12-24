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
  PRICING_PACKAGES,
} from "@/data/allServicesPricing";

// ─── PRICING DATA ─────────────────────────────────────────────────────────────

const CATEGORIES = [
  { id: "all", label: "All Services" },
  { id: "development", label: "Development" },
  { id: "ecommerce", label: "E-Commerce" },
  { id: "ai-automation", label: "AI & Automation" },
  { id: "business-tools", label: "Business Tools" },
  { id: "mobile", label: "Mobile Apps" },
  { id: "marketing", label: "Marketing" },
  { id: "design", label: "Design" },
  { id: "support", label: "Support" },
];



// Derived from the canonical hosting-support tiers (Website Hosting and
// Website Maintenance) so this section quotes the same prices as /services.
const SUPPORT_PLANS = PRICING_PACKAGES.filter(
  (pkg) => pkg.id.startsWith("hosting-support-") && pkg.priceNote === "/month",
).map((pkg) => ({
  id: pkg.id,
  category: "support",
  name: pkg.name,
  icon: Shield,
  price: pkg.price,
  priceNote: pkg.priceNote,
  features: pkg.features,
  gradient: pkg.gradient,
}));

// Derived from canonical tiers that bolt onto a project: the design
// services and Express Delivery. Same numbers as /services, by construction.
const ADD_ONS = PRICING_PACKAGES.filter((pkg) =>
  [
    "design-services-0",
    "design-services-1",
    "design-services-3",
    "design-services-4",
    "hosting-support-2",
  ].includes(pkg.id),
).map((pkg) => ({ name: pkg.name, price: pkg.price }));

// ─── CARD COMPONENT ───────────────────────────────────────────────────────────

function PriceCard({ pkg, onSelect }) {
  const [expanded, setExpanded] = useState(false);
  const { currencyCode } = useLocale();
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
            <span className="text-4xl font-black text-white">
              {formatMoneyShort(pkg.price, currencyCode)}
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

  const allPackages = PRICING_PACKAGES;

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
                        <span className="text-3xl font-black text-white">
                          {formatMoneyShort(plan.price, currencyCode)}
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
                    Bespoke & Enterprise Projects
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
