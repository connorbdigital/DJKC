// @ts-nocheck
"use client";
import { useState } from "react";
import {
  CheckCircle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Zap,
} from "lucide-react";

function TierCard({ tier, isPopular }) {
  const [expanded, setExpanded] = useState(false);
  const showExpand = tier.features.length > 5;

  const priceDisplay = () => {
    if (tier.price >= 1000000) return `£${(tier.price / 1000000).toFixed(1)}M`;
    if (tier.price >= 1000)
      return `£${(tier.price / 1000).toFixed(tier.price % 1000 === 0 ? 0 : 1)}k`;
    return `£${tier.price.toLocaleString()}`;
  };

  return (
    <div
      className={`relative flex flex-col rounded-2xl border transition-all duration-300 hover:-translate-y-1 ${
        isPopular
          ? "border-[#9333EA] bg-linear-to-b from-[#9333EA]/15 to-[#4F46E5]/5 shadow-2xl shadow-purple-900/20"
          : "border-white/10 bg-white/5 hover:border-white/20"
      }`}
    >
      {tier.badge && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-10">
          <span
            className={`text-white text-xs font-bold px-4 py-1.5 rounded-full whitespace-nowrap shadow-lg ${
              tier.badge === "Bespoke" || tier.badge === "Enterprise"
                ? "bg-linear-to-r from-[#F59E0B] to-[#EF4444]"
                : "bg-linear-to-r from-[#9333EA] to-[#4F46E5]"
            }`}
          >
            {tier.badge}
          </span>
        </div>
      )}

      <div className="p-6 flex-1">
        <h3 className="text-white font-black text-xl mb-1">{tier.name}</h3>
        <div className="mb-4">
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-black text-white">
              {priceDisplay()}
            </span>
            <span className="text-white/40 text-sm">{tier.priceNote}</span>
          </div>
          {tier.timeline && (
            <p className="text-white/40 text-xs mt-1">⏱ {tier.timeline}</p>
          )}
        </div>

        <div className="space-y-2.5 mb-3">
          {(expanded ? tier.features : tier.features.slice(0, 5)).map((f) => (
            <div
              key={f}
              className="flex items-start gap-2.5 text-sm text-white/80"
            >
              <CheckCircle
                size={14}
                className="text-green-400 shrink-0 mt-0.5"
              />
              <span>{f}</span>
            </div>
          ))}
        </div>

        {showExpand && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-[#9333EA] text-xs font-semibold hover:text-[#a855f7] transition-colors mb-3"
          >
            {expanded ? (
              <>
                <ChevronUp size={13} /> Show less
              </>
            ) : (
              <>
                <ChevronDown size={13} /> +{tier.features.length - 5} more
                included
              </>
            )}
          </button>
        )}
      </div>

      <div className="px-6 pb-6">
        <a
          href="/book-consultation"
          className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm transition-all ${
            isPopular
              ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white hover:opacity-90 shadow-lg"
              : tier.badge === "Bespoke" || tier.badge === "Enterprise"
                ? "bg-linear-to-r from-[#F59E0B] to-[#EF4444] text-white hover:opacity-90"
                : "bg-white/10 text-white hover:bg-white/15 border border-white/10"
          }`}
        >
          {tier.badge === "Bespoke" || tier.badge === "Enterprise"
            ? "Get Custom Quote"
            : "Get Started"}
          <ArrowRight size={15} />
        </a>
      </div>
    </div>
  );
}

export default function ServicePricingSection({
  tiers = [],
  title = "Pricing & Packages",
  subtitle = "Clear fixed pricing. No hidden fees.",
}) {
  const popularIndex = tiers.findIndex(
    (t) => t.badge === "Most Popular" || t.badge === "Best Value",
  );
  const safePopularIndex = popularIndex === -1 ? 1 : popularIndex;

  const gridClass =
    tiers.length === 2
      ? "md:grid-cols-2 max-w-3xl mx-auto"
      : tiers.length === 3
        ? "md:grid-cols-3"
        : tiers.length === 4
          ? "md:grid-cols-2 lg:grid-cols-4"
          : "md:grid-cols-3";

  return (
    <section id="pricing" className="py-20 px-4 scroll-mt-20 bg-[#070714]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-[#9333EA]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-5">
            <Zap size={15} className="text-[#9333EA]" />
            <span className="text-white/80 text-sm font-medium">
              Transparent pricing
            </span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
            {title}
          </h2>
          <p className="text-white/60 text-lg max-w-xl mx-auto mb-6">
            {subtitle}
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-white/50 text-sm">
            {[
              "✓ No setup fees",
              "✓ Free consultation",
              "✓ Fixed price",
              "✓ 100% guarantee",
            ].map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>

        <div className={`grid grid-cols-1 ${gridClass} gap-6 pt-5`}>
          {tiers.map((tier, i) => (
            <TierCard
              key={tier.name}
              tier={tier}
              isPopular={i === safePopularIndex}
            />
          ))}
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/3 border border-white/8 rounded-2xl px-6 py-4">
          <div className="text-sm text-white/50">
            💳 Prices in GBP (£). USD ($), EUR (€), AUD (A$) available on
            request. Payment plans on projects over £2,000.
          </div>
          <a
            href="/pricing"
            className="text-[#9333EA] text-sm font-semibold hover:text-[#a855f7] transition-colors whitespace-nowrap flex items-center gap-1"
          >
            Compare all services <ArrowRight size={14} />
          </a>
        </div>

        <div className="mt-5 text-center">
          <p className="text-white/40 text-sm">
            Need to spread the cost?{" "}
            <a
              href="/book-consultation"
              className="text-[#9333EA] hover:underline font-medium"
            >
              Ask about interest-free payment plans
            </a>{" "}
            — split into 2–3 instalments on any project.
          </p>
        </div>
      </div>
    </section>
  );
}
