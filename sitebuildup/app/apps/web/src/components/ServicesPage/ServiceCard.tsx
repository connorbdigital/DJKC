// @ts-nocheck
"use client";
import {
  CheckCircle,
  Star,
  ArrowRight,
  Crown,
  Zap,
  CreditCard,
  Info,
  Settings,
  Package,
} from "lucide-react";

export function ServiceCard({ service, onLearnMore, onPayNow }) {
  const popularTier =
    service.tiers.find((tier) => tier.popular) || service.tiers[0];
  const minPrice = Math.min(...service.tiers.map((tier) => tier.price));
  const maxPrice = Math.max(...service.tiers.map((tier) => tier.price));

  return (
    <div className="group backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 hover:bg-white/10 transition-all duration-500 transform hover:scale-[1.02] hover:border-white/20 hover:shadow-2xl hover:shadow-[#9333EA]/10 relative overflow-hidden">
      {/* Enhanced Premium Background Accent */}
      <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/5 via-transparent to-[#4F46E5]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

      {/* New: Floating elements for visual interest */}
      <div className="absolute -top-4 -right-4 w-24 h-24 bg-linear-to-br from-[#9333EA]/10 to-[#4F46E5]/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>

      {/* Enhanced Service Icon & Price Header */}
      <div className="flex items-start justify-between mb-4 sm:mb-6 relative z-10">
        <div
          className={`w-16 h-16 sm:w-20 sm:h-20 bg-linear-to-r ${service.color} rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-xl relative overflow-hidden`}
        >
          <service.icon
            size={28}
            className="sm:w-9 sm:h-9 text-white relative z-10"
          />
          {/* Enhanced Icon Glow Effect */}
          <div
            className={`absolute inset-0 bg-linear-to-r ${service.color} rounded-xl sm:rounded-2xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity duration-300`}
          ></div>
          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-20 transition-opacity duration-300 rounded-xl sm:rounded-2xl"></div>
        </div>

        <div className="text-right">
          <div className="text-xs sm:text-sm text-[#9333EA] mb-1 font-semibold">
            Starting from
          </div>
          <div className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-linear-to-r from-white to-white/80 bg-clip-text text-transparent mb-1">
            £{minPrice.toLocaleString()}
          </div>
          <div className="text-xs sm:text-sm text-white/60">
            Up to £{maxPrice.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Category Badge - Mobile Friendly */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 relative z-10 gap-2 sm:gap-0">
        <div className="inline-flex items-center bg-white/10 border border-white/20 rounded-full px-3 py-1.5 sm:px-4 sm:py-2 w-fit">
          <span className="text-white/90 text-xs sm:text-sm font-semibold">
            {service.category}
          </span>
        </div>
        {popularTier.popular && (
          <div className="inline-flex items-center bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full px-2.5 py-1 sm:px-3 sm:py-1 w-fit">
            <Star
              size={12}
              className="sm:w-3.5 sm:h-3.5 mr-1 sm:mr-1.5 text-white fill-current"
            />
            <span className="text-white text-xs font-bold">POPULAR</span>
          </div>
        )}
      </div>

      {/* Service Title - Mobile Optimized */}
      <div className="relative z-10 mb-4 sm:mb-6">
        <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent mb-2 sm:mb-4 leading-tight">
          {service.title}
        </h3>

        <p className="text-white/70 leading-relaxed text-sm sm:text-base lg:text-lg">
          {service.description}
        </p>
      </div>

      {/* Popular Tier Preview Card - Mobile Responsive */}
      <div className="bg-linear-to-br from-white/10 to-white/5 backdrop-blur-xs rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 border border-white/10 hover:bg-white/10 transition-all duration-300 relative overflow-hidden">
        {/* Tier Background Accent */}
        <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/10 via-transparent to-[#4F46E5]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

        <div className="relative z-10">
          {popularTier.popular && (
            <div className="flex items-center justify-center mb-3 sm:mb-4">
              <div className="flex items-center space-x-1 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white text-xs px-3 py-1.5 sm:px-4 sm:py-2 rounded-full shadow-lg">
                <Star size={12} className="sm:w-3.5 sm:h-3.5 fill-current" />
                <span className="font-semibold">Most Popular</span>
              </div>
            </div>
          )}

          <div className="text-center mb-4 sm:mb-6">
            <h4 className="text-lg sm:text-xl lg:text-2xl font-bold text-white mb-2">
              {popularTier.name}
            </h4>

            <div className="mb-3 sm:mb-4">
              <span className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                {popularTier.priceDisplay}
              </span>
              {popularTier.period !== "one-time" && (
                <span className="text-sm sm:text-base lg:text-lg text-white/60 ml-2 font-medium">
                  /{popularTier.period}
                </span>
              )}
            </div>

            {popularTier.discount > 0 && (
              <div className="inline-flex items-center bg-green-500/20 border border-green-400/30 text-green-400 text-xs sm:text-sm px-3 py-1.5 sm:px-4 sm:py-2 rounded-full mb-3 sm:mb-4">
                <span className="font-semibold">
                  {popularTier.discount}% off when bundled
                </span>
              </div>
            )}

            <p className="text-white/80 leading-relaxed text-sm sm:text-base">
              {popularTier.description}
            </p>
          </div>
        </div>
      </div>

      {/* Enhanced Action Buttons - Mobile Optimized with Bundle Builder */}
      <div className="flex flex-col space-y-3 relative z-10">
        <button
          onClick={() => onPayNow(service, popularTier)}
          className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 sm:py-4 px-4 sm:px-6 rounded-xl font-bold text-base sm:text-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2 shadow-xl hover:shadow-2xl hover:shadow-[#9333EA]/20 relative overflow-hidden group/btn touch-manipulation"
        >
          {/* Button Background Effect */}
          <div className="absolute inset-0 bg-linear-to-r from-white/10 to-white/5 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700"></div>

          <CreditCard size={18} className="sm:w-5 sm:h-5 relative z-10" />
          <span className="relative z-10">Pay Now</span>
        </button>

        {/* Enhanced Bundle Builder Button */}
        <button
          onClick={() => {
            // Trigger bundle builder with this service pre-selected
            if (window.openBundleBuilder) {
              window.openBundleBuilder(service);
            } else {
              onLearnMore(service);
            }
          }}
          className="w-full bg-linear-to-r from-[#06B6D4] to-[#8B5CF6] text-white py-3 sm:py-4 px-4 sm:px-6 rounded-xl font-semibold hover:from-[#0891B2] hover:to-[#7C3AED] transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2 shadow-lg touch-manipulation relative overflow-hidden group/bundle"
        >
          {/* Bundle Button Background Effect */}
          <div className="absolute inset-0 bg-linear-to-r from-white/10 to-white/5 translate-x-[-100%] group-hover/bundle:translate-x-[100%] transition-transform duration-700"></div>

          <Package size={18} className="sm:w-5 sm:h-5 relative z-10" />
          <span className="text-sm sm:text-base relative z-10">
            Bundle Builder
          </span>
        </button>

        {/* Service Details Button */}
        <button
          onClick={() => onLearnMore(service)}
          className="w-full bg-white/10 border border-white/20 text-white py-2.5 sm:py-3 px-4 sm:px-6 rounded-xl font-medium hover:bg-white/20 transition-all duration-300 transform hover:scale-[1.02] flex items-center justify-center space-x-2 touch-manipulation"
        >
          <Info size={16} className="sm:w-4 sm:h-4" />
          <span className="text-xs sm:text-sm">View Details</span>
        </button>
      </div>

      {/* Enhanced Mobile Call-to-Action Footer */}
      <div className="mt-4 pt-4 border-t border-white/10 relative z-10">
        <div className="flex items-center justify-center space-x-4 text-xs sm:text-sm text-white/60">
          <div className="flex items-center space-x-1">
            <CheckCircle size={14} className="text-green-400" />
            <span>24/7 Support</span>
          </div>
          <div className="flex items-center space-x-1">
            <Zap size={14} className="text-[#9333EA]" />
            <span>Fast Delivery</span>
          </div>
          <div className="flex items-center space-x-1">
            <Crown size={14} className="text-yellow-400" />
            <span>Premium Quality</span>
          </div>
        </div>
      </div>

      {/* Mobile-specific touch ripple effect */}
      <style jsx>{`
        @media (max-width: 640px) {
          .touch-manipulation {
            -webkit-tap-highlight-color: transparent;
            touch-action: manipulation;
            min-height: 44px; /* iOS recommended minimum touch target */
          }
        }
      `}</style>
    </div>
  );
}
