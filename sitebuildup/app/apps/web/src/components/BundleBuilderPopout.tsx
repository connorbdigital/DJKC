// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import {
  X,
  Package,
  Globe,
  Smartphone,
  Bot,
  Settings,
  TrendingUp,
  ShoppingCart,
  CheckCircle,
  ArrowRight,
  Sparkles,
  ChevronRight,
  Shield,
  Clock,
  Star,
  Zap,
} from "lucide-react";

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
          "1 wk delivery",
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
          "2–3 wk delivery",
        ],
      },
      {
        name: "Enterprise",
        price: 3995,
        features: [
          "Unlimited pages",
          "Custom UX/UI",
          "API integrations",
          "4–6 wk delivery",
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
    desc: "iOS & Android application",
    tiers: [
      {
        name: "MVP",
        price: 4997,
        features: [
          "Core features",
          "iOS + Android",
          "Basic backend",
          "8–10 wk delivery",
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
          "12–16 wk delivery",
        ],
      },
      {
        name: "Enterprise",
        price: 19997,
        features: [
          "Scalable architecture",
          "AI integration",
          "Dedicated PM",
          "16–24 wk delivery",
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
          "3 AI workflows",
          "Chatbot",
          "Basic integrations",
          "2 wk delivery",
        ],
      },
      {
        name: "Business",
        price: 3497,
        popular: true,
        features: [
          "10 AI workflows",
          "Custom AI agent",
          "CRM integration",
          "4–6 wk delivery",
        ],
      },
      {
        name: "Enterprise",
        price: 7997,
        features: [
          "Unlimited workflows",
          "Multi-agent AI",
          "Full stack integration",
          "8–12 wk delivery",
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
          "3 workflows",
          "Zapier/Make setup",
          "CRM integration",
          "2 wk delivery",
        ],
      },
      {
        name: "Business",
        price: 2497,
        popular: true,
        features: [
          "10 workflows",
          "Multi-app integrations",
          "Custom logic",
          "3–4 wk delivery",
        ],
      },
      {
        name: "Enterprise",
        price: 5997,
        features: [
          "Unlimited workflows",
          "Custom API integrations",
          "AI-powered logic",
          "6–8 wk delivery",
        ],
      },
    ],
  },
  {
    id: "seo",
    icon: TrendingUp,
    label: "SEO & Marketing",
    color: "#F59E0B",
    gradient: "from-[#F59E0B] to-[#EF4444]",
    desc: "Rank higher, grow faster",
    tiers: [
      {
        name: "Local",
        price: 497,
        features: [
          "Local SEO",
          "GMB optimisation",
          "5 keywords",
          "/mo retainer",
        ],
      },
      {
        name: "Growth",
        price: 997,
        popular: true,
        features: [
          "Full SEO audit",
          "Content strategy",
          "20 keywords",
          "/mo retainer",
        ],
      },
      {
        name: "Authority",
        price: 1997,
        features: [
          "Technical SEO",
          "Link building",
          "Unlimited keywords",
          "/mo retainer",
        ],
      },
    ],
  },
  {
    id: "ecommerce",
    icon: ShoppingCart,
    label: "E-Commerce",
    color: "#EF4444",
    gradient: "from-[#EF4444] to-[#F59E0B]",
    desc: "Online store that converts",
    tiers: [
      {
        name: "Starter",
        price: 1495,
        features: [
          "Shopify setup",
          "Up to 50 products",
          "Payment gateway",
          "2–3 wk delivery",
        ],
      },
      {
        name: "Growth",
        price: 2995,
        popular: true,
        features: [
          "Custom design",
          "100 products",
          "Abandoned cart recovery",
          "3–4 wk delivery",
        ],
      },
      {
        name: "Enterprise",
        price: 5995,
        features: [
          "Bespoke build",
          "Unlimited products",
          "Custom integrations",
          "6–8 wk delivery",
        ],
      },
    ],
  },
];

const BUNDLE_DISCOUNTS = [
  { count: 2, label: "Duo Bundle", discount: 0.1, color: "text-blue-400" },
  {
    count: 3,
    label: "Triple Bundle",
    discount: 0.15,
    color: "text-purple-400",
  },
  { count: 4, label: "Growth Suite", discount: 0.2, color: "text-green-400" },
];

export default function BundleBuilderPopout() {
  const [isOpen, setIsOpen] = useState(false);
  const [selections, setSelections] = useState({});
  const [pathname, setPathname] = useState("");

  useEffect(() => {
    setPathname(window.location.pathname);
  }, []);

  const totalSelected = Object.keys(selections).length;
  const subtotal = Object.values(selections).reduce(
    (sum, t) => sum + t.price,
    0,
  );
  const bundleDiscount = BUNDLE_DISCOUNTS.slice()
    .reverse()
    .find((b) => totalSelected >= b.count);
  const discountAmount = bundleDiscount
    ? Math.round(subtotal * bundleDiscount.discount)
    : 0;
  const total = subtotal - discountAmount;

  const handleSelect = (serviceId, tier) => {
    setSelections((prev) => {
      const next = { ...prev };
      if (next[serviceId]?.name === tier.name) {
        delete next[serviceId];
      } else {
        next[serviceId] = tier;
      }
      return next;
    });
  };

  const handleGetQuote = () => {
    const params = new URLSearchParams();
    Object.entries(selections).forEach(([svc, tier]) => {
      params.append("service", `${svc}:${tier.name}`);
    });
    params.set("total", total);
    window.location.href = `/book-consultation?${params.toString()}`;
  };

  // Don't show on bundle builder page — the full builder is already there
  if (pathname === "/bundle-builder") return null;

  return (
    <>
      {/* Floating trigger button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-[150] flex items-center gap-3 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-5 py-3.5 rounded-2xl font-semibold shadow-2xl shadow-purple-900/50 hover:shadow-purple-900/70 hover:scale-105 transition-all group"
        aria-label="Open bundle builder"
      >
        <Package className="w-5 h-5" />
        <span className="hidden sm:block">Build Your Bundle</span>
        <Sparkles className="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity" />
        {totalSelected > 0 && (
          <span className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full text-white text-xs font-bold flex items-center justify-center border-2 border-[#050510]">
            {totalSelected}
          </span>
        )}
      </button>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[200]"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Slide-out panel */}
      {isOpen && (
        <div
          className="fixed inset-y-0 right-0 z-[210] w-full max-w-xl flex flex-col shadow-2xl"
          style={{
            background: "rgba(7,7,20,0.98)",
            backdropFilter: "blur(24px)",
            borderLeft: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-white/10 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-linear-to-br from-[#9333EA] to-[#4F46E5] flex items-center justify-center">
                <Package className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-white font-bold text-base">
                  Bundle Builder
                </h2>
                <p className="text-white/50 text-xs">
                  Mix services — save up to 20%
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-white/70" />
            </button>
          </div>

          {/* Discount badges */}
          <div className="flex gap-2 px-5 py-3 border-b border-white/10 shrink-0">
            {BUNDLE_DISCOUNTS.map((b) => (
              <div
                key={b.count}
                className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg border ${totalSelected >= b.count ? "bg-white/10 border-white/20 text-white" : "border-white/5 text-white/30"}`}
              >
                <Zap className="w-3 h-3" />
                {b.label}: {Math.round(b.discount * 100)}% off
              </div>
            ))}
          </div>

          {/* Services list */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {SERVICES.map((service) => {
              const Icon = service.icon;
              const selected = selections[service.id];
              return (
                <div
                  key={service.id}
                  className={`rounded-xl border transition-all ${selected ? "border-white/20 bg-white/8" : "border-white/10 bg-white/5"}`}
                >
                  {/* Service header */}
                  <div className="flex items-center gap-3 p-4">
                    <div
                      className={`w-8 h-8 rounded-lg bg-linear-to-br ${service.gradient} flex items-center justify-center shrink-0`}
                    >
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-white font-semibold text-sm">
                        {service.label}
                      </div>
                      <div className="text-white/50 text-xs truncate">
                        {service.desc}
                      </div>
                    </div>
                    {selected && (
                      <div className="flex items-center gap-1 text-xs text-green-400 font-semibold shrink-0">
                        <CheckCircle className="w-3.5 h-3.5" />
                        {selected.name}
                      </div>
                    )}
                  </div>

                  {/* Tiers */}
                  <div className="grid grid-cols-3 gap-2 px-4 pb-4">
                    {service.tiers.map((tier) => {
                      const isSelected = selected?.name === tier.name;
                      return (
                        <button
                          key={tier.name}
                          onClick={() => handleSelect(service.id, tier)}
                          className={`relative rounded-lg p-3 text-left transition-all border ${
                            isSelected
                              ? `border-[${service.color}] bg-white/15 ring-1 ring-[${service.color}]/50`
                              : "border-white/10 bg-white/5 hover:bg-white/10"
                          }`}
                        >
                          {tier.popular && (
                            <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white text-[9px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                              Popular
                            </div>
                          )}
                          <div
                            className={`text-xs font-bold mb-1 ${isSelected ? "text-white" : "text-white/70"}`}
                          >
                            {tier.name}
                          </div>
                          <div className="text-white font-bold text-sm">
                            £{tier.price.toLocaleString()}
                            {service.id === "seo" ? (
                              <span className="text-xs font-normal text-white/50">
                                /mo
                              </span>
                            ) : (
                              ""
                            )}
                          </div>
                          {isSelected && (
                            <CheckCircle className="w-3 h-3 text-green-400 absolute top-2 right-2" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary footer */}
          <div className="shrink-0 border-t border-white/10 p-5 space-y-3">
            {totalSelected === 0 ? (
              <p className="text-white/40 text-sm text-center py-2">
                Select at least one service above to see your price
              </p>
            ) : (
              <>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm text-white/60">
                    <span>
                      Subtotal ({totalSelected} service
                      {totalSelected > 1 ? "s" : ""})
                    </span>
                    <span>£{subtotal.toLocaleString()}</span>
                  </div>
                  {bundleDiscount && (
                    <div className="flex justify-between text-sm text-green-400 font-semibold">
                      <span>
                        {bundleDiscount.label} discount (
                        {Math.round(bundleDiscount.discount * 100)}%)
                      </span>
                      <span>−£{discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-white font-bold text-lg pt-1 border-t border-white/10">
                    <span>Total</span>
                    <span>£{total.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  onClick={handleGetQuote}
                  className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3.5 rounded-xl font-bold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                >
                  Get My Quote
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex items-center justify-center gap-4 text-xs text-white/30">
                  <span className="flex items-center gap-1">
                    <Shield className="w-3 h-3" />
                    30-day guarantee
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Starts in 5 days
                  </span>
                  <span className="flex items-center gap-1">
                    <Star className="w-3 h-3" />
                    Fixed price, quoted up front
                  </span>
                </div>
              </>
            )}

            <a
              href="/bundle-builder"
              className="block text-center text-xs text-white/40 hover:text-white/60 transition-colors"
            >
              Open full bundle builder →
            </a>
          </div>
        </div>
      )}
    </>
  );
}
