// @ts-nocheck
"use client";
import {
  CheckCircle,
  Plus,
  Info,
  ArrowRight,
  X,
  Clock,
  Users,
  ChevronLeft,
  ChevronRight,
  Star,
  ShoppingCart,
  Percent,
} from "lucide-react";
import { useState } from "react";

export function ServiceCard({
  service,
  index,
  isVisible,
  cardRef,
  onLearnMore,
  onAddToCart,
}) {
  const [activeTierIndex, setActiveTierIndex] = useState(
    service.tiers.findIndex((tier) => tier.popular) || 1,
  );
  const [activeTierModal, setActiveTierModal] = useState(null);

  const currentTier = service.tiers[activeTierIndex];

  const openTierModal = (tier) => {
    setActiveTierModal({
      ...tier,
      serviceName: service.title,
      serviceColor: service.color,
    });
    document.body.style.overflow = "hidden";
  };

  const closeTierModal = () => {
    setActiveTierModal(null);
    document.body.style.overflow = "unset";
  };

  const nextTier = () => {
    setActiveTierIndex((prev) => (prev + 1) % service.tiers.length);
  };

  const previousTier = () => {
    setActiveTierIndex(
      (prev) => (prev - 1 + service.tiers.length) % service.tiers.length,
    );
  };

  const handlePurchaseNow = async (tier) => {
    try {
      // Map service and tier to proper product ID for the checkout API
      const getProductId = (serviceName, tierName) => {
        const serviceMap = {
          "Web Development": {
            Basic: "starter-website",
            Standard: "business-website",
            Premium: "professional-website",
            Enterprise: "enterprise-website",
            "Enterprise Plus": "enterprise-plus",
          },
          "E-Commerce Development": {
            Basic: "starter-store",
            Professional: "professional-store",
            Enterprise: "enterprise-store",
          },
          "Mobile App Development": {
            Basic: "starter-app",
            Professional: "professional-app",
            Enterprise: "enterprise-app",
          },
          "Digital Marketing": {
            Basic: "local-marketing",
            Professional: "professional-marketing",
            Enterprise: "enterprise-marketing",
          },
          "UI/UX Design": {
            Basic: "essential-design",
            Professional: "professional-design",
            Enterprise: "enterprise-design",
          },
          "AI & Automation": {
            Basic: "basic-automation",
            Professional: "professional-automation",
            Enterprise: "enterprise-ai-suite",
          },
          "Cloud Infrastructure": {
            Basic: "essential-hosting",
            Professional: "business-cloud",
            Enterprise: "enterprise-cloud",
          },
          Cybersecurity: {
            Basic: "security-audit",
            Professional: "managed-security",
            Enterprise: "enterprise-security",
          },
          "Database Management": {
            Basic: "database-setup",
            Professional: "managed-database",
            Enterprise: "enterprise-database",
          },
        };

        return (
          serviceMap[serviceName]?.[tierName] ||
          `${serviceName.toLowerCase().replace(/\s+/g, "-")}-${tierName.toLowerCase().replace(/\s+/g, "-")}`
        );
      };

      const checkoutData = {
        product: getProductId(service.title, tier.name),
        serviceName: `${service.title} - ${tier.name}`,
        price: tier.price,
        redirectURL: window.location.href,
        paymentMode: "one-time",
      };

      console.log("Service card checkout data:", checkoutData);

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(checkoutData),
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error("Checkout response error:", errorData);
        throw new Error(
          `Failed to create checkout session: ${response.status}`,
        );
      }

      const { url } = await response.json();
      if (url) {
        window.location.href = url;
      } else {
        throw new Error("No checkout URL received");
      }
    } catch (error) {
      console.error("Payment error:", error);
      alert(
        `Error processing payment: ${error.message}. Please try again or contact support.`,
      );
    }
  };

  return (
    <>
      <div
        ref={cardRef}
        data-index={index}
        className={`group backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all duration-700 transform hover:scale-105 hover:border-white/40 ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
        style={{ transitionDelay: `${index * 100}ms` }}
      >
        {/* Service Icon */}
        <div
          className={`w-16 h-16 bg-linear-to-r ${service.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg`}
        >
          <service.icon size={32} className="text-white" />
        </div>

        {/* Category Badge */}
        <div className="inline-flex items-center bg-white/10 rounded-full px-3 py-1 mb-4">
          <span className="text-white/80 text-xs font-medium">
            {service.category}
          </span>
        </div>

        {/* Content */}
        <h3 className="text-2xl font-bold text-white mb-4 group-hover:bg-linear-to-r group-hover:from-[#9333EA] group-hover:to-[#4F46E5] group-hover:bg-clip-text group-hover:text-transparent transition-all duration-300">
          {service.title}
        </h3>

        <p className="text-white/80 text-sm mb-6 leading-relaxed line-clamp-3">
          {service.description}
        </p>

        {/* Tier Navigation */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <button
                onClick={previousTier}
                className="p-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                disabled={service.tiers.length === 1}
              >
                <ChevronLeft size={16} className="text-white/80" />
              </button>
              <span className="text-white/60 text-xs">
                {activeTierIndex + 1} of {service.tiers.length}
              </span>
              <button
                onClick={nextTier}
                className="p-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                disabled={service.tiers.length === 1}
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

          {/* Current Tier Display */}
          <div
            className={`relative p-4 border rounded-xl transition-all duration-300 ${
              currentTier.popular
                ? "border-[#9333EA]/50 bg-linear-to-r from-[#9333EA]/10 to-[#4F46E5]/10"
                : "border-white/20 bg-white/5"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-white font-semibold">{currentTier.name}</h4>
              <div className="text-right">
                <span className="text-[#9333EA] font-bold text-lg">
                  {currentTier.priceDisplay}
                </span>
                {currentTier.period !== "one-time" && (
                  <span className="text-white/60 text-xs ml-1">
                    /{currentTier.period}
                  </span>
                )}
                {currentTier.discount > 0 && (
                  <div className="flex items-center space-x-1 text-green-400 text-xs mt-1">
                    <Percent size={10} />
                    <span>{currentTier.discount}% off bundles</span>
                  </div>
                )}
              </div>
            </div>

            <p className="text-white/70 text-sm mb-3">
              {currentTier.description}
            </p>

            {/* Key Features Preview */}
            <div className="space-y-2 mb-4">
              {currentTier.features.slice(0, 3).map((feature, idx) => (
                <div key={idx} className="flex items-center space-x-2">
                  <CheckCircle
                    size={14}
                    className="text-green-400 shrink-0"
                  />
                  <span className="text-white/80 text-xs">{feature}</span>
                </div>
              ))}
              {currentTier.features.length > 3 && (
                <div className="text-white/60 text-xs">
                  +{currentTier.features.length - 3} more features
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 mb-3">
              <button
                onClick={() => openTierModal(currentTier)}
                className="flex-1 text-white/80 hover:text-white text-xs transition-colors py-2 px-3 bg-white/10 hover:bg-white/20 rounded-lg border border-white/20 flex items-center justify-center space-x-1"
              >
                <Info size={12} />
                <span>Learn More</span>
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
                <Plus size={12} />
                <span>Add</span>
              </button>
            </div>

            {/* Purchase Now Button */}
            <button
              onClick={() => handlePurchaseNow(currentTier)}
              className="w-full bg-white/10 border border-white/20 text-white py-2 px-3 rounded-lg hover:bg-white/20 transition-all duration-300 text-xs font-medium flex items-center justify-center space-x-1"
            >
              <ShoppingCart size={12} />
              <span>Purchase Now</span>
            </button>
          </div>
        </div>

        {/* Service Overview Button */}
        <button
          onClick={() => (window.location.href = "/services")}
          className="w-full text-center bg-white/10 border border-white/20 text-white py-3 px-4 rounded-lg hover:bg-white/20 transition-all duration-300 font-medium flex items-center justify-center space-x-2"
        >
          <span>View All Packages</span>
          <ArrowRight size={16} />
        </button>

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-linear-to-r from-[#9333EA]/0 to-[#4F46E5]/0 group-hover:from-[#9333EA]/10 group-hover:to-[#4F46E5]/10 rounded-2xl transition-all duration-300 pointer-events-none"></div>
      </div>

      {/* Tier Detail Modal */}
      {activeTierModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={closeTierModal}
        >
          <div
            className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  {activeTierModal.name}
                </h2>
                <p className="text-lg font-semibold text-[#9333EA]">
                  {activeTierModal.priceDisplay}
                  {activeTierModal.period !== "one-time" && (
                    <span className="text-white/60 text-sm ml-1">
                      /{activeTierModal.period}
                    </span>
                  )}
                  {activeTierModal.discount > 0 && (
                    <div className="flex items-center space-x-1 text-green-400 text-sm mt-1">
                      <Percent size={14} />
                      <span>{activeTierModal.discount}% off when bundled</span>
                    </div>
                  )}
                </p>
              </div>
              <button
                onClick={closeTierModal}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X size={24} className="text-white/70" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Description */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-3">
                  Package Details
                </h3>
                <p className="text-white/80 leading-relaxed">
                  {activeTierModal.description}
                </p>
              </div>

              {/* Features */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">
                  What's Included
                </h3>
                <div className="grid grid-cols-1 gap-3">
                  {activeTierModal.features.map((feature, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <CheckCircle
                        size={20}
                        className="text-green-400 mt-0.5 shrink-0"
                      />
                      <span className="text-white/80">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Timeline */}
              <div
                className={`bg-linear-to-r ${activeTierModal.serviceColor} bg-opacity-10 rounded-xl p-4 border border-white/10`}
              >
                <div className="flex items-center space-x-3">
                  <Clock size={20} className="text-[#9333EA]" />
                  <div>
                    <h4 className="font-semibold text-white">
                      Estimated Timeline
                    </h4>
                    <p className="text-white/80">{activeTierModal.timeline}</p>
                  </div>
                </div>
              </div>

              {/* Ideal For */}
              {activeTierModal.idealFor && (
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <Users size={20} className="mr-2" />
                    Perfect For
                  </h3>
                  <div className="grid grid-cols-1 gap-3">
                    {activeTierModal.idealFor.map((target, index) => (
                      <div
                        key={index}
                        className="bg-white/5 rounded-lg p-3 border border-white/10"
                      >
                        <span className="text-white/80">{target}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-white/10 flex flex-col sm:flex-row gap-4 justify-between items-center">
              <div className="text-center sm:text-left">
                <p className="text-white/60 text-sm">Ready to get started?</p>
                <p className="text-white text-lg font-semibold">
                  {activeTierModal.priceDisplay}
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    onAddToCart({
                      id: `${activeTierModal.serviceName}-${activeTierModal.name}`,
                      name: activeTierModal.name,
                      price: activeTierModal.price,
                      priceDisplay: activeTierModal.priceDisplay,
                      period: activeTierModal.period,
                      description: activeTierModal.description,
                      features: activeTierModal.features,
                      serviceName: activeTierModal.serviceName,
                      discount: activeTierModal.discount || 0,
                    });
                    closeTierModal();
                  }}
                  className="px-6 py-3 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white rounded-xl hover:scale-105 transition-all duration-300 flex items-center space-x-2"
                >
                  <Plus size={16} />
                  <span>Add to Cart</span>
                </button>
                <button
                  onClick={() => {
                    handlePurchaseNow(activeTierModal);
                    closeTierModal();
                  }}
                  className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl transition-all duration-300 flex items-center space-x-2"
                >
                  <ShoppingCart size={16} />
                  <span>Purchase Now</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </>
  );
}
