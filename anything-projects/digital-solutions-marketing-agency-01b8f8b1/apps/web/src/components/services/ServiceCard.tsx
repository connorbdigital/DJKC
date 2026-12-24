// @ts-nocheck
"use client";
import { ArrowRight, CreditCard, Sparkles } from "lucide-react";
import { useState } from "react";

export default function ServiceCard({
  service,
  onLearnMore,
  formatPrice,
  pricingLoading,
}) {
  const ServiceIcon = service.icon;
  const [isPaymentLoading, setIsPaymentLoading] = useState(false);

  const handlePayment = async () => {
    setIsPaymentLoading(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product:
            service.stripeProduct ||
            service.name.toLowerCase().replace(/\s+/g, "-"),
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
      setIsPaymentLoading(false);
    }
  };

  return (
    <div className="group backdrop-blur-xl bg-linear-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-4 sm:p-6 hover:from-white/20 hover:to-white/10 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl hover:shadow-[#9333EA]/20 relative overflow-hidden">
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/10 via-transparent to-[#4F46E5]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700 rounded-2xl" />

      {/* Sparkle effect on hover */}
      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <Sparkles className="w-4 h-4 text-[#9333EA] animate-pulse" />
      </div>

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4 sm:mb-6">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg shadow-[#9333EA]/30">
            <ServiceIcon size={24} className="sm:w-8 sm:h-8 text-white" />
          </div>
          <div className="text-right">
            {pricingLoading ? (
              <div className="w-16 h-8 bg-white/10 rounded-lg animate-pulse"></div>
            ) : (
              <>
                <div className="text-lg sm:text-2xl font-bold text-white group-hover:text-transparent group-hover:bg-linear-to-r group-hover:from-[#9333EA] group-hover:to-[#4F46E5] group-hover:bg-clip-text transition-all duration-300">
                  {formatPrice(service.price)}
                </div>
                <div className="text-xs text-white/60 group-hover:text-white/80 transition-colors duration-300">
                  Starting from
                </div>
              </>
            )}
          </div>
        </div>

        <h3 className="text-lg sm:text-xl font-bold text-white mb-3 sm:mb-4 group-hover:text-transparent group-hover:bg-linear-to-r group-hover:from-[#9333EA] group-hover:to-[#4F46E5] group-hover:bg-clip-text transition-all duration-300 leading-tight">
          {service.name}
        </h3>

        <p className="text-white/70 group-hover:text-white/90 mb-4 sm:mb-6 text-xs sm:text-sm leading-relaxed line-clamp-3 transition-colors duration-300">
          {service.description}
        </p>

        {/* Action buttons container - now always visible */}
        <div className="space-y-3">
          {/* Payment button */}
          <button
            onClick={handlePayment}
            disabled={isPaymentLoading}
            className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-2.5 sm:py-3 px-4 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg shadow-[#9333EA]/25 hover:shadow-xl hover:shadow-[#9333EA]/40 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
          >
            {isPaymentLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Processing...</span>
              </>
            ) : (
              <>
                <CreditCard size={16} className="sm:w-4 sm:h-4" />
                <span>Get Started</span>
              </>
            )}
          </button>

          {/* Learn more button */}
          <button
            onClick={onLearnMore}
            className="w-full backdrop-blur-xl bg-white/10 border border-white/20 text-white py-2.5 sm:py-3 px-4 rounded-xl font-semibold hover:bg-white/20 hover:border-white/40 transition-all duration-200 flex items-center justify-center space-x-2 text-sm sm:text-base"
          >
            <span>Learn More</span>
            <ArrowRight size={14} className="sm:w-4 sm:h-4" />
          </button>
        </div>

        {/* Service page links (shown on hover only) */}
        <div className="mt-3 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-500 delay-200">
          {(service.name === "Business Website" ||
            service.name === "E-Commerce Website") && (
            <a
              href={
                service.name === "Business Website"
                  ? "/services/website-design"
                  : "/services/e-commerce"
              }
              className="w-full backdrop-blur-xl bg-white/5 border border-white/10 text-white/80 py-2 px-4 rounded-lg font-medium hover:bg-white/10 hover:text-white transition-all duration-200 flex items-center justify-center space-x-2 text-xs sm:text-sm"
            >
              <span>View Service Details</span>
              <ArrowRight size={12} className="sm:w-3 sm:h-3" />
            </a>
          )}

          {service.name === "SEO Monthly Retainer" && (
            <a
              href="/services/seo-marketing"
              className="w-full backdrop-blur-xl bg-white/5 border border-white/10 text-white/80 py-2 px-4 rounded-lg font-medium hover:bg-white/10 hover:text-white transition-all duration-200 flex items-center justify-center space-x-2 text-xs sm:text-sm"
            >
              <span>View SEO Services</span>
              <ArrowRight size={12} className="sm:w-3 sm:h-3" />
            </a>
          )}

          {(service.name === "AI Chatbot Integration" ||
            service.name === "AI Business Automation" ||
            service.name === "AI Content Generation System" ||
            service.name === "AI Analytics & Insights") && (
            <a
              href="/services/ai-automation"
              className="w-full backdrop-blur-xl bg-white/5 border border-white/10 text-white/80 py-2 px-4 rounded-lg font-medium hover:bg-white/10 hover:text-white transition-all duration-200 flex items-center justify-center space-x-2 text-xs sm:text-sm"
            >
              <span>View AI Services</span>
              <ArrowRight size={12} className="sm:w-3 sm:h-3" />
            </a>
          )}

          {(service.name === "Mobile App Development" ||
            service.name === "React Native App" ||
            service.name === "iOS App Development" ||
            service.name === "Android App Development") && (
            <a
              href="/services/mobile-apps"
              className="w-full backdrop-blur-xl bg-white/5 border border-white/10 text-white/80 py-2 px-4 rounded-lg font-medium hover:bg-white/10 hover:text-white transition-all duration-200 flex items-center justify-center space-x-2 text-xs sm:text-sm"
            >
              <span>View Mobile Apps</span>
              <ArrowRight size={12} className="sm:w-3 sm:h-3" />
            </a>
          )}

          {(service.name === "CRM Development" ||
            service.name === "Workflow Automation" ||
            service.name === "Business Process Automation" ||
            service.name === "System Integration") && (
            <a
              href="/services/business-automation"
              className="w-full backdrop-blur-xl bg-white/5 border border-white/10 text-white/80 py-2 px-4 rounded-lg font-medium hover:bg-white/10 hover:text-white transition-all duration-200 flex items-center justify-center space-x-2 text-xs sm:text-sm"
            >
              <span>View Automation Services</span>
              <ArrowRight size={12} className="sm:w-3 sm:h-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
