// @ts-nocheck
"use client";
import {
  CheckCircle,
  Plus,
  X,
  Clock,
  Users,
  ChevronLeft,
  ChevronRight,
  Star,
  ShoppingCart,
  Percent,
  ArrowLeft,
  ArrowRight,
  Zap,
  Crown,
  Shield,
  Award,
} from "lucide-react";
import { useState, useEffect } from "react";

export function ServiceSlideshowModal({
  service,
  isOpen,
  onClose,
  onAddToCart,
}) {
  const [activeTierIndex, setActiveTierIndex] = useState(
    service?.tiers?.findIndex((tier) => tier.popular) || 0,
  );
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    if (service?.tiers) {
      setActiveTierIndex(service.tiers.findIndex((tier) => tier.popular) || 0);
    }
  }, [service]);

  if (!isOpen || !service) return null;

  const currentTier = service.tiers[activeTierIndex];

  const nextTier = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setActiveTierIndex((prev) => (prev + 1) % service.tiers.length);
      setIsTransitioning(false);
    }, 150);
  };

  const previousTier = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setActiveTierIndex(
        (prev) => (prev - 1 + service.tiers.length) % service.tiers.length,
      );
      setIsTransitioning(false);
    }, 150);
  };

  const goToTier = (index) => {
    if (isTransitioning || index === activeTierIndex) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setActiveTierIndex(index);
      setIsTransitioning(false);
    }, 150);
  };

  const handlePurchaseNow = (tier) => {
    // Create the proper format for ServiceCheckout
    const checkoutItem = {
      id: `${service.id}-${activeTierIndex}`,
      name: `${service.title} - ${tier.name}`,
      title: `${service.title} - ${tier.name}`,
      price: tier.price,
      priceDisplay: tier.priceDisplay,
      period: tier.period,
      description: tier.description,
      features: tier.features,
      serviceName: service.title,
      discount: tier.discount || 0,
      timeline: tier.timeline,
      type: "service",
      tier: tier.name,
    };

    // Call the onAddToCart function which should trigger the checkout
    onAddToCart(checkoutItem);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-linear-to-br from-[#0a0a1e]/95 via-[#1a1a3e]/95 to-[#1a1245]/95 backdrop-blur-xl border border-white/20 rounded-3xl max-w-7xl w-full max-h-[95vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Professional Header */}
        <div className="flex items-center justify-between p-8 border-b border-white/10 bg-linear-to-r from-white/5 to-transparent">
          <div className="flex items-center space-x-6">
            <div
              className={`w-20 h-20 bg-linear-to-r ${service.color} rounded-2xl flex items-center justify-center shadow-xl relative`}
            >
              <service.icon size={36} className="text-white" />
              <div
                className={`absolute inset-0 bg-linear-to-r ${service.color} rounded-2xl blur-xl opacity-50`}
              ></div>
            </div>
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <h2 className="text-4xl font-bold text-white">
                  {service.title}
                </h2>
                <div className="inline-flex items-center bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full px-4 py-2">
                  <Crown size={16} className="mr-2 text-white" />
                  <span className="text-white text-sm font-bold">
                    ENTERPRISE
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-white/80 text-xl font-medium">
                  {service.category}
                </span>
                <span className="text-white/60">•</span>
                <span className="text-green-400 font-semibold">
                  {service.tiers.length} Professional Tiers
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-4 hover:bg-white/10 rounded-xl transition-colors"
          >
            <X size={32} className="text-white/70" />
          </button>
        </div>

        {/* Professional Service Description */}
        <div className="px-8 py-6 border-b border-white/10 bg-white/5">
          <p className="text-white/90 text-xl leading-relaxed max-w-4xl">
            {service.detailedDescription || service.description}
          </p>
        </div>

        {/* Enhanced Tier Navigation */}
        <div className="flex items-center justify-center space-x-6 p-6 border-b border-white/10 bg-linear-to-r from-transparent via-white/5 to-transparent">
          <button
            onClick={previousTier}
            disabled={service.tiers.length === 1}
            className="p-4 rounded-full bg-white/10 hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-white/20"
          >
            <ArrowLeft size={24} className="text-white" />
          </button>

          <div className="flex items-center space-x-3">
            {service.tiers.map((tier, index) => (
              <button
                key={index}
                onClick={() => goToTier(index)}
                className={`px-4 py-2 rounded-lg transition-all duration-300 border ${
                  index === activeTierIndex
                    ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] border-[#9333EA] text-white font-bold"
                    : "bg-white/10 border-white/20 text-white/70 hover:bg-white/20 hover:text-white"
                }`}
              >
                {tier.name}
              </button>
            ))}
          </div>

          <button
            onClick={nextTier}
            disabled={service.tiers.length === 1}
            className="p-4 rounded-full bg-white/10 hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-white/20"
          >
            <ArrowRight size={24} className="text-white" />
          </button>
        </div>

        {/* Professional Main Content */}
        <div className="relative overflow-hidden">
          <div
            className={`transition-all duration-300 ease-in-out ${
              isTransitioning ? "opacity-0 scale-95" : "opacity-100 scale-100"
            }`}
          >
            <div className="p-8">
              {/* Premium Tier Header */}
              <div className="text-center mb-12">
                <div className="flex items-center justify-center mb-6">
                  {currentTier.popular && (
                    <div className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-full text-lg font-bold flex items-center space-x-3 shadow-xl">
                      <Star size={20} className="fill-current" />
                      <span>MOST POPULAR CHOICE</span>
                      <Award size={20} />
                    </div>
                  )}
                </div>

                <h3 className="text-5xl font-bold text-white mb-6">
                  {currentTier.name}
                </h3>

                <div className="flex items-baseline justify-center mb-8">
                  <span className="text-7xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                    {currentTier.priceDisplay}
                  </span>
                  {currentTier.period !== "one-time" && (
                    <span className="text-white/60 text-2xl ml-3">
                      /{currentTier.period}
                    </span>
                  )}
                </div>

                {currentTier.discount > 0 && (
                  <div className="inline-flex items-center space-x-3 bg-green-500/20 border border-green-500/30 text-green-400 px-6 py-3 rounded-full text-xl font-bold mb-8 shadow-lg">
                    <Percent size={24} />
                    <span>SAVE {currentTier.discount}% WITH BUNDLES</span>
                  </div>
                )}

                <p className="text-white/80 text-2xl max-w-3xl mx-auto leading-relaxed">
                  {currentTier.description}
                </p>
              </div>

              {/* Two Column Professional Layout */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-16">
                {/* Left Column - Features */}
                <div>
                  <h4 className="text-3xl font-bold text-white mb-8 flex items-center">
                    <Zap className="mr-4 text-[#9333EA]" size={32} />
                    Premium Features Included
                  </h4>
                  <div className="space-y-4">
                    {currentTier.features.map((feature, index) => (
                      <div
                        key={index}
                        className="flex items-start space-x-4 p-4 bg-linear-to-r from-white/10 to-white/5 rounded-xl border border-white/10 hover:bg-white/15 transition-all duration-300"
                      >
                        <CheckCircle
                          size={28}
                          className="text-green-400 mt-1 shrink-0"
                        />
                        <span className="text-white/95 text-lg font-medium leading-relaxed">
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Column - Details & Actions */}
                <div className="space-y-10">
                  {/* Professional Timeline */}
                  <div className="bg-linear-to-br from-[#9333EA]/20 to-[#4F46E5]/20 rounded-2xl p-8 border border-white/20">
                    <div className="flex items-center space-x-4 mb-6">
                      <Clock size={32} className="text-[#9333EA]" />
                      <div>
                        <h5 className="text-2xl font-bold text-white">
                          Delivery Timeline
                        </h5>
                        <p className="text-white/80 text-xl">
                          {currentTier.timeline}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 text-green-400">
                      <Shield size={20} />
                      <span className="font-semibold">
                        Enterprise-Grade Quality Assurance
                      </span>
                    </div>
                  </div>

                  {/* Professional Target Audience */}
                  {currentTier.idealFor && (
                    <div>
                      <h5 className="text-2xl font-bold text-white mb-6 flex items-center">
                        <Users size={28} className="mr-4 text-[#9333EA]" />
                        Perfect For
                      </h5>
                      <div className="grid grid-cols-1 gap-4">
                        {currentTier.idealFor.map((target, index) => (
                          <div
                            key={index}
                            className="bg-white/10 rounded-xl p-4 border border-white/20 hover:bg-white/15 transition-colors"
                          >
                            <span className="text-white/95 text-lg font-medium">
                              {target}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Professional Action Buttons */}
                  <div className="space-y-4">
                    <button
                      onClick={() => {
                        onAddToCart({
                          id: `${service.id}-${activeTierIndex}`,
                          name: `${service.title} - ${currentTier.name}`,
                          price: currentTier.price,
                          priceDisplay: currentTier.priceDisplay,
                          period: currentTier.period,
                          description: currentTier.description,
                          features: currentTier.features,
                          serviceName: service.title,
                          discount: currentTier.discount || 0,
                          timeline: currentTier.timeline,
                          type: "service",
                          tier: currentTier.name,
                        });
                        onClose();
                      }}
                      className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-5 px-8 rounded-xl text-xl font-bold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-3 shadow-xl"
                    >
                      <Plus size={28} />
                      <span>Add to Cart</span>
                    </button>

                    <button
                      onClick={() => handlePurchaseNow(currentTier)}
                      className="w-full bg-linear-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-5 px-8 rounded-xl text-xl font-bold transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-3 shadow-xl"
                    >
                      <ShoppingCart size={28} />
                      <span>Purchase Now</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Premium Tier Overview */}
              <div className="mt-16 pt-12 border-t border-white/10">
                <h4 className="text-2xl font-bold text-white mb-8 text-center">
                  All {service.title} Professional Tiers
                </h4>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {service.tiers.map((tier, index) => (
                    <button
                      key={index}
                      onClick={() => goToTier(index)}
                      className={`p-6 rounded-2xl border transition-all duration-300 text-left group ${
                        index === activeTierIndex
                          ? "border-[#9333EA] bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 transform scale-105 shadow-xl"
                          : "border-white/20 bg-white/5 hover:bg-white/10 hover:border-white/30"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h5 className="text-white font-bold text-lg">
                          {tier.name}
                        </h5>
                        {tier.popular && (
                          <Star
                            size={20}
                            className="text-[#9333EA] fill-current"
                          />
                        )}
                      </div>
                      <p className="text-[#9333EA] font-bold text-2xl mb-2">
                        {tier.priceDisplay}
                      </p>
                      <p className="text-white/70 text-sm">
                        {tier.description}
                      </p>
                      {tier.discount > 0 && (
                        <div className="mt-3 text-green-400 text-sm font-semibold">
                          Save {tier.discount}% in bundles
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Professional Footer */}
        <div className="px-8 py-6 border-t border-white/10 text-center bg-white/5">
          <p className="text-white/60 text-lg">
            Navigate with arrow keys or click tier buttons • Press ESC to close
          </p>
        </div>
      </div>

      {/* Keyboard Navigation */}
      <div
        className="fixed inset-0 pointer-events-none"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") previousTier();
          if (e.key === "ArrowRight") nextTier();
          if (e.key === "Escape") onClose();
        }}
        tabIndex={0}
      />
    </div>
  );
}
