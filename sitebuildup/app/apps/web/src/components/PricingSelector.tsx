// @ts-nocheck
"use client";

import { useState } from "react";
import { Check, CreditCard, ArrowRight, Sparkles, Filter } from "lucide-react";
import {
  allServices,
  serviceCategories,
  subscriptionPlans,
  formatServicePrice,
  getServicesByCategory,
  getPopularServices,
} from "@/data/pricingData";

export default function PricingSelector({
  mode = "services", // "services", "plans", or "all"
  showCategories = true,
  showPayment = true,
  maxItems = null,
  filterPopular = false,
  onServiceSelect = null,
  className = "",
}) {
  const [activeCategory, setActiveCategory] = useState("website-packages");
  const [selectedServices, setSelectedServices] = useState([]);
  const [isPaymentLoading, setIsPaymentLoading] = useState({});
  const [showPopularOnly, setShowPopularOnly] = useState(false);

  // Get data based on mode
  const getDisplayData = () => {
    switch (mode) {
      case "plans":
        return subscriptionPlans;
      case "all":
        return [...allServices, ...subscriptionPlans];
      case "services":
      default:
        if (filterPopular) {
          return getPopularServices();
        }
        if (showCategories) {
          return serviceCategories[activeCategory].services;
        }
        return allServices;
    }
  };

  const displayData = getDisplayData();
  const limitedData = maxItems ? displayData.slice(0, maxItems) : displayData;

  const handleServiceSelect = (service) => {
    if (onServiceSelect) {
      onServiceSelect(service);
    } else {
      // Toggle selection
      setSelectedServices((prev) => {
        const isSelected = prev.find((s) => s.id === service.id);
        if (isSelected) {
          return prev.filter((s) => s.id !== service.id);
        } else {
          return [...prev, service];
        }
      });
    }
  };

  const handlePayment = async (service) => {
    setIsPaymentLoading((prev) => ({ ...prev, [service.id]: true }));

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product: service.stripeProduct || service.id,
          redirectURL: window.location.href,
          serviceName: service.name,
          price: service.price,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create checkout session");
      }

      const { url } = await response.json();
      if (url) {
        window.open(url, "_blank", "popup");
      }
    } catch (error) {
      console.error("Payment error:", error);
      alert(
        "Sorry, there was an error processing your payment. Please try again or contact support.",
      );
    } finally {
      setIsPaymentLoading((prev) => ({ ...prev, [service.id]: false }));
    }
  };

  return (
    <div className={`pricing-selector ${className}`}>
      {/* Category Tabs */}
      {showCategories && mode === "services" && !filterPopular && (
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {Object.entries(serviceCategories).map(([key, category]) => (
            <button
              key={key}
              onClick={() => setActiveCategory(key)}
              className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 text-sm sm:text-base ${
                activeCategory === key
                  ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white shadow-lg shadow-[#9333EA]/25"
                  : "backdrop-blur-xl bg-white/10 border border-white/20 text-white/80 hover:bg-white/20 hover:text-white"
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      )}

      {/* Popular Filter Toggle */}
      {mode === "services" && !showCategories && (
        <div className="flex justify-center mb-6">
          <button
            onClick={() => setShowPopularOnly(!showPopularOnly)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
              showPopularOnly
                ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white"
                : "backdrop-blur-xl bg-white/10 border border-white/20 text-white/80 hover:bg-white/20"
            }`}
          >
            <Filter size={16} />
            <span>{showPopularOnly ? "Show All" : "Popular Only"}</span>
            {showPopularOnly && <Sparkles size={16} />}
          </button>
        </div>
      )}

      {/* Services/Plans Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {limitedData.map((service) => {
          const ServiceIcon = service.icon;
          const isSelected = selectedServices.find((s) => s.id === service.id);
          const isLoading = isPaymentLoading[service.id];

          return (
            <div
              key={service.id}
              className={`group relative backdrop-blur-xl border rounded-2xl p-6 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl cursor-pointer ${
                service.popular
                  ? "bg-white/20 border-[#9333EA] shadow-xl shadow-[#9333EA]/20"
                  : isSelected
                    ? "bg-white/15 border-[#4F46E5] shadow-lg shadow-[#4F46E5]/20"
                    : "bg-white/10 border-white/20 hover:bg-white/20"
              }`}
              onClick={() => handleServiceSelect(service)}
            >
              {/* Popular Badge */}
              {service.popular && (
                <div className="absolute -top-3 -right-3">
                  <div className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center space-x-1">
                    <Sparkles size={12} />
                    <span>Popular</span>
                  </div>
                </div>
              )}

              {/* Plan Badge */}
              {service.badge && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <div className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-1.5 rounded-full text-xs font-semibold">
                    {service.badge}
                  </div>
                </div>
              )}

              {/* Service Icon & Price */}
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                  <ServiceIcon size={24} className="text-white" />
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-white group-hover:text-transparent group-hover:bg-linear-to-r group-hover:from-[#9333EA] group-hover:to-[#4F46E5] group-hover:bg-clip-text transition-all duration-300">
                    {formatServicePrice(service)}
                  </div>
                  <div className="text-xs text-white/60 group-hover:text-white/80 transition-colors duration-300">
                    {service.period === "monthly"
                      ? "per month"
                      : service.period === "one-time"
                        ? "one-time"
                        : service.period}
                  </div>
                </div>
              </div>

              {/* Service Info */}
              <h3 className="text-lg font-bold text-white mb-3 group-hover:text-transparent group-hover:bg-linear-to-r group-hover:from-[#9333EA] group-hover:to-[#4F46E5] group-hover:bg-clip-text transition-all duration-300">
                {service.name}
              </h3>

              <p className="text-white/70 group-hover:text-white/90 mb-4 text-sm leading-relaxed line-clamp-2 transition-colors duration-300">
                {service.description}
              </p>

              {/* Features */}
              <div className="space-y-2 mb-6">
                {service.features.slice(0, 3).map((feature, idx) => (
                  <div key={idx} className="flex items-start space-x-2">
                    <Check
                      size={14}
                      className="text-green-400 mt-0.5 shrink-0"
                    />
                    <span className="text-white/70 text-xs">{feature}</span>
                  </div>
                ))}
                {service.features.length > 3 && (
                  <div className="text-white/50 text-xs">
                    +{service.features.length - 3} more features
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              {showPayment && (
                <div className="space-y-2 opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePayment(service);
                    }}
                    disabled={isLoading}
                    className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-2.5 px-4 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg shadow-[#9333EA]/25 hover:shadow-xl hover:shadow-[#9333EA]/40 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <CreditCard size={16} />
                        <span>Get Started</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // Open service modal or navigate to details
                    }}
                    className="w-full backdrop-blur-xl bg-white/10 border border-white/20 text-white py-2.5 px-4 rounded-xl font-semibold hover:bg-white/20 hover:border-white/40 transition-all duration-200 flex items-center justify-center space-x-2 text-sm"
                  >
                    <span>Learn More</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              )}

              {/* Selection Indicator */}
              {isSelected && (
                <div className="absolute top-3 left-3">
                  <div className="w-6 h-6 bg-linear-to-r from-[#4F46E5] to-[#9333EA] rounded-full flex items-center justify-center">
                    <Check size={14} className="text-white" />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected Services Summary */}
      {selectedServices.length > 0 && (
        <div className="mt-8 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">
            Selected Services ({selectedServices.length})
          </h3>
          <div className="space-y-3">
            {selectedServices.map((service) => (
              <div
                key={service.id}
                className="flex items-center justify-between"
              >
                <span className="text-white/80">{service.name}</span>
                <span className="text-white font-semibold">
                  {formatServicePrice(service)}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t border-white/20 mt-4 pt-4">
            <div className="flex items-center justify-between text-lg font-bold text-white">
              <span>Total Estimated:</span>
              <span>
                $
                {selectedServices
                  .reduce((total, service) => total + service.price, 0)
                  .toLocaleString()}
              </span>
            </div>
            <p className="text-white/60 text-sm mt-2">
              *Final pricing may vary based on specific requirements
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
