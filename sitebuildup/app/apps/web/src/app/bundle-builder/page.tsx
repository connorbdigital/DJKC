// @ts-nocheck
"use client";
import { useState, useMemo, useEffect, useRef } from "react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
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
  Package,
  ArrowRight,
  Sparkles,
  Zap,
  Star,
  X,
  ChevronDown,
  ChevronUp,
  Shield,
  Clock,
  Award,
} from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";

const SERVICES = [
  {
    id: "website",
    icon: Globe,
    label: "Website Design",
    color: "#4F46E5",
    gradient: "from-[#4F46E5] to-[#06B6D4]",
    desc: "High-converting custom website",
    tiers: [
      {
        name: "Starter",
        price: 795,
        features: [
          "5 pages",
          "Mobile responsive",
          "Basic SEO",
          "1 week delivery",
        ],
      },
      {
        name: "Business",
        price: 1595,
        popular: true,
        features: [
          "10 pages",
          "Premium design",
          "SEO + blog",
          "2–3 week delivery",
        ],
      },
      {
        name: "Enterprise",
        price: 3995,
        features: [
          "Unlimited pages",
          "Custom UX/UI",
          "API integrations",
          "4–6 week delivery",
        ],
      },
    ],
  },
  {
    id: "mobile",
    icon: Smartphone,
    label: "Mobile App",
    color: "#9333EA",
    gradient: "from-[#9333EA] to-[#4F46E5]",
    desc: "iOS & Android native application",
    tiers: [
      {
        name: "MVP",
        price: 4997,
        features: [
          "Core features",
          "iOS + Android",
          "Basic backend",
          "8–10 week delivery",
        ],
      },
      {
        name: "Professional",
        price: 9997,
        popular: true,
        features: [
          "Full features",
          "Custom UI/UX",
          "API + dashboard",
          "12–16 week delivery",
        ],
      },
      {
        name: "Enterprise",
        price: 19997,
        features: [
          "Scalable architecture",
          "AI integration",
          "Dedicated PM",
          "16–24 week delivery",
        ],
      },
    ],
  },
  {
    id: "ai",
    icon: Bot,
    label: "AI Automation",
    color: "#06B6D4",
    gradient: "from-[#06B6D4] to-[#9333EA]",
    desc: "Intelligent business automation",
    tiers: [
      {
        name: "Starter",
        price: 1497,
        features: [
          "1 automation workflow",
          "AI chatbot",
          "Email integration",
          "2–3 week delivery",
        ],
      },
      {
        name: "Growth",
        price: 2997,
        popular: true,
        features: [
          "5 workflows",
          "Custom AI model",
          "CRM integration",
          "4–6 week delivery",
        ],
      },
      {
        name: "Scale",
        price: 5997,
        features: [
          "Unlimited workflows",
          "Full AI stack",
          "Analytics dashboard",
          "6–10 week delivery",
        ],
      },
    ],
  },
  {
    id: "workflow",
    icon: Settings,
    label: "Workflow Automation",
    color: "#10B981",
    gradient: "from-[#10B981] to-[#06B6D4]",
    desc: "End-to-end process automation",
    tiers: [
      {
        name: "Starter",
        price: 997,
        features: [
          "3 automated workflows",
          "Zapier / Make setup",
          "CRM integration",
          "2 week delivery",
        ],
      },
      {
        name: "Business",
        price: 2497,
        popular: true,
        features: [
          "10 automated workflows",
          "Multi-app integrations",
          "Custom triggers & logic",
          "Reporting dashboard",
          "3–4 week delivery",
        ],
      },
      {
        name: "Enterprise",
        price: 5997,
        features: [
          "Unlimited workflows",
          "Custom API integrations",
          "AI-powered decision logic",
          "Dedicated automation manager",
          "6–8 week delivery",
        ],
      },
    ],
  },
  {
    id: "ecommerce",
    icon: ShoppingCart,
    label: "E-Commerce",
    color: "#F59E0B",
    gradient: "from-[#F59E0B] to-[#EF4444]",
    desc: "Full online store with payments",
    tiers: [
      {
        name: "Launch",
        price: 2497,
        features: [
          "50 products",
          "Stripe payments",
          "Order management",
          "3–4 week delivery",
        ],
      },
      {
        name: "Growth",
        price: 4997,
        popular: true,
        features: [
          "Unlimited products",
          "Multi-currency",
          "Analytics + SEO",
          "5–8 week delivery",
        ],
      },
      {
        name: "Enterprise",
        price: 9997,
        features: [
          "Custom checkout",
          "ERP integration",
          "B2B portal",
          "10–14 week delivery",
        ],
      },
    ],
  },
  {
    id: "seo",
    icon: TrendingUp,
    label: "SEO & Marketing",
    color: "#10B981",
    gradient: "from-[#10B981] to-[#06B6D4]",
    desc: "Organic growth & paid campaigns",
    tiers: [
      {
        name: "Starter",
        price: 797,
        features: ["10 keywords", "Monthly report", "On-page SEO", "/month"],
      },
      {
        name: "Growth",
        price: 1497,
        popular: true,
        features: ["30 keywords", "Google Ads", "Content creation", "/month"],
      },
      {
        name: "Dominate",
        price: 2997,
        features: [
          "Unlimited keywords",
          "Full PPC management",
          "Link building",
          "/month",
        ],
      },
    ],
  },
  {
    id: "automation",
    icon: Settings,
    label: "Business Automation",
    color: "#8B5CF6",
    gradient: "from-[#8B5CF6] to-[#EC4899]",
    desc: "Workflow & operations automation",
    tiers: [
      {
        name: "Essential",
        price: 1197,
        features: [
          "3 automations",
          "Zapier/Make.com",
          "Email workflows",
          "1–2 week delivery",
        ],
      },
      {
        name: "Professional",
        price: 2497,
        popular: true,
        features: [
          "10 automations",
          "Custom integrations",
          "CRM setup",
          "3–4 week delivery",
        ],
      },
      {
        name: "Enterprise",
        price: 4997,
        features: [
          "Unlimited automations",
          "Full API integration",
          "Training included",
          "4–8 week delivery",
        ],
      },
    ],
  },
];

const DISCOUNT_TIERS = [
  { count: 1, pct: 0, label: "" },
  { count: 2, pct: 10, label: "10% Bundle Discount" },
  { count: 3, pct: 15, label: "15% Bundle Discount" },
  { count: 4, pct: 20, label: "20% Bundle Discount" },
  { count: 5, pct: 25, label: "25% Bundle Discount" },
];

const PRESET_BUNDLES = [
  {
    name: "Digital Starter",
    desc: "Launch your online presence fast",
    color: "#4F46E5",
    services: { website: 1, seo: 0 },
    badge: "Most Popular",
  },
  {
    name: "Growth Engine",
    desc: "Website + marketing + automation",
    color: "#9333EA",
    services: { website: 1, seo: 1, automation: 1 },
    badge: "Best Value",
  },
  {
    name: "Full Stack",
    desc: "Everything you need to dominate",
    color: "#06B6D4",
    services: { website: 1, mobile: 1, ai: 1, seo: 1 },
    badge: "Enterprise",
  },
];

export default function BundleBuilderPage() {
  const { formatPrice, currencyCode } = useLocale();
  const [selected, setSelected] = useState({});
  const [expandedService, setExpandedService] = useState(null);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [paypalLoading, setPayPalLoading] = useState(false);
  const [paypalSuccess, setPayPalSuccess] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  const selectedCount = Object.keys(selected).length;
  const discount =
    DISCOUNT_TIERS.find((d) => d.count === Math.min(selectedCount, 5))?.pct ||
    0;
  const discountLabel =
    DISCOUNT_TIERS.find((d) => d.count === Math.min(selectedCount, 5))?.label ||
    "";

  const subtotal = useMemo(() => {
    return Object.entries(selected).reduce((sum, [serviceId, tierIdx]) => {
      const svc = SERVICES.find((s) => s.id === serviceId);
      return sum + (svc?.tiers[tierIdx]?.price || 0);
    }, 0);
  }, [selected]);

  const discountAmount = Math.round((subtotal * discount) / 100);
  const total = subtotal - discountAmount;

  const toggleService = (serviceId, tierIdx = 0) => {
    setSelected((prev) => {
      const next = { ...prev };
      if (next[serviceId] !== undefined) {
        delete next[serviceId];
        // Deselecting also collapses the tier options
        setExpandedService((cur) => (cur === serviceId ? null : cur));
      } else {
        next[serviceId] = tierIdx;
      }
      return next;
    });
    // Ticking a box opens that service's tier options so you can pick the level
    setSelected((prev) => {
      if (prev[serviceId] !== undefined) {
        setExpandedService(serviceId);
      }
      return prev;
    });
  };

  const setTier = (serviceId, tierIdx) => {
    setSelected((prev) => ({ ...prev, [serviceId]: tierIdx }));
  };

  const applyPreset = (preset) => {
    setSelected(preset.services);
    setExpandedService(null);
  };

  const handlePayPalCheckout = async () => {
    if (!guestEmail) {
      setCheckoutError("Please enter your email to continue.");
      return;
    }
    if (selectedCount === 0) return;
    setPayPalLoading(true);
    setCheckoutError("");
    setPayPalSuccess(false);
    try {
      const res = await fetch("/api/payments/paypal/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: total,
          currency: currencyCode,
          description: "SiteBuildUp service bundle",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.approveUrl)
        throw new Error(data.error || "PayPal checkout failed to start");
      if (typeof window !== "undefined") window.location.href = data.approveUrl;
    } catch (err) {
      setCheckoutError(err.message || "Something went wrong. Please try again.");
    } finally {
      setPayPalLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paypal = params.get("paypal");
    const orderID = params.get("token");
    if (paypal === "success" && orderID) {
      (async () => {
        try {
          const res = await fetch("/api/payments/paypal/capture-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderID }),
          });
          const data = await res.json();
          if (!res.ok || data.status !== "COMPLETED")
            throw new Error(data.error || "PayPal capture failed");
          setPayPalSuccess(true);
          setCheckoutError("");
        } catch (err) {
          setCheckoutError(err.message || "PayPal payment could not be confirmed.");
        }
        window.history.replaceState({}, "", window.location.pathname);
      })();
    } else if (paypal === "cancelled") {
      setCheckoutError("PayPal checkout was cancelled.");
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const handleCheckout = async () => {
    if (!guestEmail) {
      setCheckoutError("Please enter your email to continue.");
      return;
    }
    if (selectedCount === 0) return;
    setCheckoutLoading(true);
    setCheckoutError("");
    try {
      const bundleName = Object.entries(selected)
        .map(([id, ti]) => {
          const svc = SERVICES.find((s) => s.id === id);
          return `${svc.label} (${svc.tiers[ti].name})`;
        })
        .join(" + ");

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceName: `Bundle: ${bundleName}`,
          price: total,
          currency: currencyCode,
          guestEmail,
          guestName,
          description: `${selectedCount} service bundle with ${discount}% bundle discount`,
          metadata: {
            bundleItems: JSON.stringify(selected),
            discount: String(discount),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.url)
        throw new Error(data.error || "Checkout failed");
      if (typeof window !== "undefined") window.location.href = data.url;
    } catch (err) {
      setCheckoutError(
        err.message || "Something went wrong. Please try again.",
      );
    } finally {
      setCheckoutLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050510]">
      <Header />
      <div className="pt-28 pb-20 px-4 sm:px-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-[#9333EA]/10 border border-[#9333EA]/20 rounded-full px-5 py-2 text-sm text-[#9333EA] font-medium mb-6">
            <Package className="w-4 h-4" /> Bundle Builder
          </div>
          <h1 className="text-4xl sm:text-6xl font-black text-white mb-4">
            Build Your Perfect{" "}
            <span
              style={{
                background: "linear-gradient(90deg, #9333EA, #06B6D4)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Package
            </span>
          </h1>
          <p className="text-xl text-white/60 max-w-2xl mx-auto mb-6">
            Combine services and save up to 25%. The more you bundle, the more
            you save.
          </p>
          {/* Discount tiers */}
          <div className="flex flex-wrap justify-center gap-2">
            {DISCOUNT_TIERS.slice(1).map((d) => (
              <div
                key={d.count}
                className="px-4 py-2 rounded-full text-sm font-semibold border transition-all"
                style={{
                  backgroundColor:
                    selectedCount >= d.count ? "#9333EA20" : "transparent",
                  borderColor:
                    selectedCount >= d.count
                      ? "#9333EA"
                      : "rgba(255,255,255,0.1)",
                  color:
                    selectedCount >= d.count
                      ? "#C084FC"
                      : "rgba(255,255,255,0.3)",
                }}
              >
                {d.count} services → {d.pct}% off
              </div>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          {/* Left: Service selector */}
          <div className="lg:col-span-2 space-y-4">
            {/* Preset bundles */}
            <div className="mb-6">
              <p className="text-white/40 text-xs uppercase tracking-widest font-bold mb-3">
                Quick Start Bundles
              </p>
              <div className="grid sm:grid-cols-3 gap-3">
                {PRESET_BUNDLES.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => applyPreset(preset)}
                    className="relative text-left rounded-xl p-4 border transition-all hover:scale-[1.02]"
                    style={{
                      backgroundColor: preset.color + "10",
                      borderColor: preset.color + "30",
                    }}
                  >
                    <div
                      className="absolute -top-2 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: preset.color, color: "#fff" }}
                    >
                      {preset.badge}
                    </div>
                    <div className="font-bold text-white text-sm mb-1">
                      {preset.name}
                    </div>
                    <div className="text-white/50 text-xs">{preset.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Services */}
            <p className="text-white/40 text-xs uppercase tracking-widest font-bold mb-3">
              Choose Your Services
            </p>
            {SERVICES.map((svc) => {
              const isSelected = selected[svc.id] !== undefined;
              const selectedTierIdx = selected[svc.id] ?? 0;
              const isExpanded = expandedService === svc.id;
              const Icon = svc.icon;

              return (
                <div
                  key={svc.id}
                  className="rounded-2xl border overflow-hidden transition-all"
                  style={{
                    backgroundColor: isSelected
                      ? svc.color + "08"
                      : "rgba(255,255,255,0.02)",
                    borderColor: isSelected
                      ? svc.color + "40"
                      : "rgba(255,255,255,0.08)",
                  }}
                >
                  {/* Header */}
                  <div className="flex items-center gap-4 p-5">
                    <button
                      onClick={() => toggleService(svc.id)}
                      className="w-6 h-6 rounded-md border-2 shrink-0 flex items-center justify-center transition-all"
                      style={{
                        backgroundColor: isSelected ? svc.color : "transparent",
                        borderColor: isSelected
                          ? svc.color
                          : "rgba(255,255,255,0.2)",
                      }}
                    >
                      {isSelected && (
                        <CheckCircle className="w-4 h-4 text-white" />
                      )}
                    </button>
                    <div
                      className={`w-10 h-10 rounded-xl bg-linear-to-r ${svc.gradient} flex items-center justify-center shrink-0`}
                    >
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="text-white font-bold">{svc.label}</div>
                      <div className="text-white/40 text-sm">{svc.desc}</div>
                    </div>
                    {isSelected && (
                      <div className="text-white font-bold mr-2">
                        {formatPrice(svc.tiers[selectedTierIdx].price)}
                      </div>
                    )}
                    <button
                      onClick={() =>
                        setExpandedService(isExpanded ? null : svc.id)
                      }
                      className="text-white/30 hover:text-white transition-colors"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5" />
                      ) : (
                        <ChevronDown className="w-5 h-5" />
                      )}
                    </button>
                  </div>

                  {/* Tier selector (expanded) */}
                  {isExpanded && (
                    <div className="px-5 pb-5 grid sm:grid-cols-3 gap-3">
                      {svc.tiers.map((tier, idx) => (
                        <button
                          key={tier.name}
                          onClick={() => {
                            setTier(svc.id, idx);
                            if (!isSelected) toggleService(svc.id, idx);
                          }}
                          className="relative text-left rounded-xl p-4 border transition-all hover:scale-[1.02]"
                          style={{
                            backgroundColor:
                              selectedTierIdx === idx && isSelected
                                ? svc.color + "20"
                                : "rgba(255,255,255,0.03)",
                            borderColor:
                              selectedTierIdx === idx && isSelected
                                ? svc.color
                                : "rgba(255,255,255,0.08)",
                          }}
                        >
                          {tier.popular && (
                            <div
                              className="absolute -top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full"
                              style={{
                                backgroundColor: svc.color,
                                color: "#fff",
                              }}
                            >
                              Popular
                            </div>
                          )}
                          <div className="text-white font-bold text-sm mb-1">
                            {tier.name}
                          </div>
                          <div
                            className="font-black text-lg mb-2"
                            style={{ color: svc.color }}
                          >
                            {formatPrice(tier.price)}
                          </div>
                          <ul className="space-y-1">
                            {tier.features.map((f) => (
                              <li
                                key={f}
                                className="text-white/50 text-xs flex items-center gap-1"
                              >
                                <CheckCircle
                                  className="w-3 h-3 shrink-0"
                                  style={{ color: svc.color }}
                                />
                                {f}
                              </li>
                            ))}
                          </ul>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right: Summary + Checkout */}
          <div className="lg:sticky lg:top-28">
            <div
              className="rounded-2xl border border-white/10 overflow-hidden"
              style={{ background: "rgba(255,255,255,0.03)" }}
            >
              <div className="p-6 border-b border-white/8">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-5 h-5 text-[#9333EA]" />
                  <h3 className="text-white font-black text-lg">Your Bundle</h3>
                </div>
                {selectedCount > 0 && discountLabel && (
                  <div className="text-xs text-green-400 font-semibold mt-1">
                    🎉 {discountLabel} applied!
                  </div>
                )}
              </div>

              <div className="p-6">
                {selectedCount === 0 ? (
                  <div className="text-center py-8">
                    <Package className="w-10 h-10 text-white/20 mx-auto mb-3" />
                    <p className="text-white/30 text-sm">
                      Select services to build your bundle
                    </p>
                    <p className="text-white/20 text-xs mt-1">
                      Add 2+ services to unlock discounts
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 mb-6">
                    {Object.entries(selected).map(([serviceId, tierIdx]) => {
                      const svc = SERVICES.find((s) => s.id === serviceId);
                      return (
                        <div
                          key={serviceId}
                          className="flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleService(serviceId)}
                              className="text-white/20 hover:text-red-400 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                            <span className="text-white/70 text-sm">
                              {svc.label}
                            </span>
                            <span className="text-white/30 text-xs">
                              ({svc.tiers[tierIdx].name})
                            </span>
                          </div>
                          <span className="text-white font-bold text-sm">
                            {formatPrice(svc.tiers[tierIdx].price)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {selectedCount > 0 && (
                  <>
                    <div className="border-t border-white/8 pt-4 space-y-2 mb-6">
                      <div className="flex justify-between text-sm">
                        <span className="text-white/50">Subtotal</span>
                        <span className="text-white">
                          {formatPrice(subtotal)}
                        </span>
                      </div>
                      {discount > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-green-400">
                            Bundle discount ({discount}%)
                          </span>
                          <span className="text-green-400">
                            -{formatPrice(discountAmount)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between font-black text-lg pt-2 border-t border-white/8">
                        <span className="text-white">Total</span>
                        <span className="text-white">
                          {formatPrice(total)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3 mb-4">
                      <input
                        type="text"
                        placeholder="Your name"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 text-sm focus:outline-hidden focus:border-[#9333EA]/50"
                      />
                      <input
                        type="email"
                        placeholder="Your email *"
                        value={guestEmail}
                        onChange={(e) => {
                          setGuestEmail(e.target.value);
                          setCheckoutError("");
                        }}
                        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 text-sm focus:outline-hidden focus:border-[#9333EA]/50"
                      />
                    </div>

                    {checkoutError && (
                      <p className="text-red-400 text-xs mb-3">
                        {checkoutError}
                      </p>
                    )}

                    <button
                      onClick={handleCheckout}
                      disabled={checkoutLoading}
                      className="w-full py-4 rounded-xl font-bold text-white flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
                      style={{
                        background: "linear-gradient(135deg, #9333EA, #4F46E5)",
                      }}
                    >
                      <Zap className="w-5 h-5" />
                      {checkoutLoading
                        ? "Processing..."
                        : `Checkout — ${formatPrice(total)}`}
                      <ArrowRight className="w-5 h-5" />
                    </button>

                    <button
                      onClick={handlePayPalCheckout}
                      disabled={paypalLoading || checkoutLoading}
                      className="w-full py-4 rounded-xl font-bold bg-[#FFC439] text-[#003087] flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
                    >
                      {paypalLoading ? "Connecting to PayPal..." : "PayPal Checkout"}
                    </button>
                    {paypalSuccess && (
                      <p className="text-green-400 text-sm text-center">
                        PayPal payment confirmed — thank you. We will email your confirmation shortly.
                      </p>
                    )}
                  </>
                )}

                {/* Trust badges */}
                <div className="mt-4 space-y-2">
                  {[
                    { icon: Shield, text: "30-day money-back guarantee" },
                    { icon: Clock, text: "Project starts within 5 days" },
                    { icon: Star, text: "Fixed price, quoted before we start" },
                  ].map(({ icon: Icon, text }) => (
                    <div
                      key={text}
                      className="flex items-center gap-2 text-white/30 text-xs"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#9333EA]" />
                      {text}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Alternative CTA */}
            <div className="mt-4 text-center">
              <p className="text-white/30 text-sm mb-2">
                Not sure what you need?
              </p>
              <a
                href="/book-consultation"
                className="inline-flex items-center gap-2 text-[#9333EA] hover:text-[#C084FC] text-sm font-medium transition-colors"
              >
                Book a free strategy session <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Indexable content: how it works + FAQ (SEO + helps undecided visitors) */}
      <div className="px-4 sm:px-6 max-w-4xl mx-auto pb-20">
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-white mb-6">
            How the Bundle Builder works
          </h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                step: "1",
                title: "Pick your services",
                desc: "Tick the services you need — websites, apps, AI automation, e-commerce or SEO — and choose a tier for each.",
              },
              {
                step: "2",
                title: "Watch your discount grow",
                desc: "2 services save 10%, 3 services save 15%, 4 services save 20% and 5 services save 25%. Applied automatically, no promo code needed.",
              },
              {
                step: "3",
                title: "Checkout in one payment",
                desc: "One fixed-price checkout for the whole bundle. 30-day money-back guarantee and your project starts within 5 days.",
              },
            ].map((item) => (
              <div key={item.step}>
                <div className="w-8 h-8 rounded-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white text-sm font-bold flex items-center justify-center mb-3">
                  {item.step}
                </div>
                <h3 className="text-white font-bold text-sm mb-2">
                  {item.title}
                </h3>
                <p className="text-white/50 text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6">
            Bundle Builder FAQ
          </h2>
          <div className="space-y-6">
            {[
              {
                q: "How much can I save by bundling services?",
                a: `Bundling 2 services saves 10%, 3 services save 15%, 4 services save 20% and 5 services save 25%. For example, a website (${formatPrice(1595)}) plus SEO (${formatPrice(1497)}) would normally cost ${formatPrice(3092)} — bundled it is ${formatPrice(2783)}, saving ${formatPrice(309)}.`,
              },
              {
                q: "Can I mix monthly and one-off services in a bundle?",
                a: "Yes. SEO packages are monthly subscriptions while websites, apps and automation are one-off projects. The discount applies to both, and you'll see the full breakdown before checkout.",
              },
              {
                q: "Is it cheaper than buying services separately?",
                a: "Always. There's no downside to bundling — the same services at the same fixed prices, just with a discount that grows the more you add.",
              },
              {
                q: "What if I'm not sure which services I need?",
                a: "Try a Quick Start Bundle above, or book a free 30-minute strategy call and we'll recommend the right mix for your goals — no obligation.",
              },
            ].map((faq) => (
              <div key={faq.q}>
                <h3 className="text-white font-bold text-sm mb-2">{faq.q}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Internal links to related pages */}
        <div className="mt-8 text-center">
          <p className="text-white/40 text-sm mb-3">Prefer to browse first?</p>
          <div className="flex flex-wrap justify-center gap-2">
            {[
              { label: "All services", href: "/services" },
              { label: "Pricing", href: "/pricing" },
              { label: "Instant quote calculator", href: "/quote-calculator" },
              { label: "Free website audit", href: "/competitor-checker" },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-xs font-semibold bg-white/5 border border-white/10 hover:border-[#9333EA]/50 hover:bg-white/10 text-white/80 hover:text-white px-3 py-1.5 rounded-full transition-all"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
