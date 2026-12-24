// @ts-nocheck
"use client";
import { useState } from "react";
import {
  Check,
  Star,
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  Percent,
  Info,
  ChevronDown,
} from "lucide-react";

// Clickable term that expands to explain what it is
function InfoTerm({ term, explanation }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="inline">
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen(!open);
        }}
        className="inline-flex items-center gap-1 text-[#C084FC] underline decoration-dotted underline-offset-2 hover:text-white transition-colors align-baseline"
      >
        {term}
        <Info size={12} className="shrink-0" />
      </button>
      {open && (
        <span className="block mt-2 mb-1 bg-[#9333EA]/15 border border-[#9333EA]/30 rounded-lg p-3 text-white/70 text-xs leading-relaxed">
          {explanation}
        </span>
      )}
    </span>
  );
}

// Explanations for common pricing terms
const TERM_EXPLANATIONS = {
  Starter:
    "Our entry-level package. Perfect for new businesses that need a professional online presence fast. Fixed price, no hourly billing, delivered in as little as 1 week.",
  Business:
    "Our most popular tier. For established businesses that need more pages, premium design and SEO to compete. Includes everything in Starter plus blog and advanced optimisation.",
  Enterprise:
    "For larger businesses with custom requirements — unlimited pages, custom UX/UI design, API integrations and priority support throughout the build.",
  MVP: "Minimum Viable Product — the fastest, most affordable way to launch your app idea. Core features only, on both iOS and Android, to test the market before investing more.",
  Professional:
    "The full-featured tier. Everything needed to launch a serious product: custom design, dashboards, integrations and polish throughout.",
  Basic:
    "The essential package — covers the fundamentals without extras. A good starting point you can upgrade from later.",
  Standard:
    "The balanced package — the sweet spot of features and price for most growing businesses.",
  Premium:
    "Top-tier package with every feature, priority delivery and the most support included.",
};

export function EnhancedServiceCard({
  service,
  index,
  isVisible,
  cardRef,
  onLearnMore,
  onAddToCart,
  onPurchaseNow,
}) {
  const [activeTierIndex, setActiveTierIndex] = useState(
    service.tiers ? service.tiers.findIndex((tier) => tier.popular) || 1 : 0,
  );

  const nextTier = () => {
    if (service.tiers) {
      setActiveTierIndex((prev) => (prev + 1) % service.tiers.length);
    }
  };

  const previousTier = () => {
    if (service.tiers) {
      setActiveTierIndex(
        (prev) => (prev - 1 + service.tiers.length) % service.tiers.length,
      );
    }
  };

  const currentTier = service.tiers ? service.tiers[activeTierIndex] : service;

  return (
    <div
      ref={cardRef}
      data-index={index}
      className={`group backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all duration-700 transform hover:scale-105 hover:border-white/40 ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      }`}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <div
        className={`w-16 h-16 bg-linear-to-r ${service.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg`}
      >
        <service.icon size={32} className="text-white" />
      </div>

      <div className="inline-flex items-center bg-white/10 rounded-full px-3 py-1 mb-4">
        <span className="text-white/80 text-xs font-medium">
          {service.category}
        </span>
      </div>

      <h3 className="text-xl font-bold text-white mb-3 group-hover:text-transparent group-hover:bg-linear-to-r group-hover:from-[#9333EA] group-hover:to-[#4F46E5] group-hover:bg-clip-text transition-all duration-300">
        {service.title}
      </h3>

      <p className="text-white/80 text-sm mb-6 leading-relaxed line-clamp-3">
        {service.description}
      </p>

      {service.tiers && service.tiers.length > 1 && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <button
                onClick={previousTier}
                className="p-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              >
                <ChevronLeft size={16} className="text-white/80" />
              </button>
              <span className="text-white/60 text-xs">
                {activeTierIndex + 1} of {service.tiers.length}
              </span>
              <button
                onClick={nextTier}
                className="p-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              >
                <ChevronRight size={16} className="text-white/80" />
              </button>
            </div>
            {currentTier.popular && (
              <div className="flex items-center space-x-1 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white text-xs px-2 py-1 rounded-full">
                <Star size={10} className="fill-current" />
                <span>Popular</span>
              </div>
            )}
          </div>

          <div
            className={`relative p-4 border rounded-xl transition-all duration-300 ${
              currentTier.popular
                ? "border-[#9333EA]/50 bg-linear-to-r from-[#9333EA]/10 to-[#4F46E5]/10"
                : "border-white/20 bg-white/5"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-white font-semibold">
                <InfoTerm
                  term={currentTier.name}
                  explanation={
                    currentTier.description ||
                    TERM_EXPLANATIONS[currentTier.name] ||
                    `${currentTier.name} tier for ${service.title}. Click Learn More for the complete feature list and to add this package to your basket.`
                  }
                />
              </h4>
              <div className="text-right">
                <span className="text-[#9333EA] font-bold text-lg">
                  {currentTier.priceDisplay
                    ? currentTier.priceDisplay
                    : `£${currentTier.price?.toString().replace("£", "")}`}
                </span>
                {currentTier.period !== "one-time" && (
                  <span className="text-white/60 text-xs ml-1">
                    /{currentTier.period}
                  </span>
                )}
                {currentTier.discount > 0 && (
                  <div className="flex items-center space-x-1 text-green-400 text-xs mt-1">
                    <Percent size={10} />
                    <span>
                      <InfoTerm
                        term={`${currentTier.discount}% off bundles`}
                        explanation="Add this package together with other services in the Bundle Builder and save this percentage on the combined total. The more services you bundle, the more you save."
                      />
                    </span>
                  </div>
                )}
              </div>
            </div>

            <p className="text-white/70 text-sm mb-3">
              {currentTier.description}
            </p>

            <div className="space-y-2 mb-4">
              {currentTier.features.slice(0, 3).map((feature, idx) => (
                <div key={idx} className="flex items-center space-x-2">
                  <Check size={14} className="text-green-400 shrink-0" />
                  <span className="text-white/80 text-xs">{feature}</span>
                </div>
              ))}
              {currentTier.features.length > 3 && (
                <div className="text-white/60 text-xs">
                  +{currentTier.features.length - 3} more features
                </div>
              )}
            </div>

            <div className="flex gap-2 mb-3">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onLearnMore({
                    ...service,
                    // Open the modal pre-focused on this tier
                    _focusTier: activeTierIndex,
                  });
                }}
                className="flex-1 text-white/80 hover:text-white text-xs transition-colors py-2 px-3 bg-white/10 hover:bg-white/20 rounded-lg border border-white/20 flex items-center justify-center space-x-1"
              >
                <span>Learn More</span>
                <ChevronDown size={12} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToCart({
                    id: `${service.id}-${activeTierIndex}`,
                    name: currentTier.name,
                    price: currentTier.price,
                    priceDisplay: currentTier.priceDisplay,
                    period: currentTier.period,
                    description: currentTier.description,
                    features: currentTier.features,
                    serviceName: service.title,
                    discount: currentTier.discount || 0,
                  });
                }}
                className="px-3 py-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 text-xs font-medium flex items-center space-x-1"
              >
                <span>Add</span>
              </button>
            </div>

            <button
              onClick={() => onPurchaseNow(currentTier)}
              className="w-full bg-white/10 border border-white/20 text-white py-2 px-3 rounded-lg hover:bg-white/20 transition-all duration-300 text-xs font-medium flex items-center justify-center space-x-1"
            >
              <ShoppingCart size={12} />
              <span>Purchase Now</span>
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => onLearnMore(service)}
        className="w-full text-center bg-white/10 border border-white/20 text-white py-3 px-4 rounded-lg hover:bg-white/20 transition-all duration-300 font-medium flex items-center justify-center space-x-2"
      >
        <span>View All Packages</span>
      </button>

      <div className="absolute inset-0 bg-linear-to-r from-[#9333EA]/0 to-[#4F46E5]/0 group-hover:from-[#9333EA]/10 group-hover:to-[#4F46E5]/10 rounded-2xl transition-all duration-300 pointer-events-none"></div>
    </div>
  );
}
