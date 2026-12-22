// @ts-nocheck
"use client";
import { ServiceCard } from "./ServiceCard";

// New component for individual tier cards
function TierCard({ service, tier, tierIndex, onLearnMore, onPayNow }) {
  return (
    <div className="group backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 hover:bg-white/10 transition-all duration-500 transform hover:scale-[1.02] hover:border-white/20 hover:shadow-2xl hover:shadow-[#9333EA]/10 relative overflow-hidden">
      {/* Enhanced Premium Background Accent */}
      <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/5 via-transparent to-[#4F46E5]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

      {/* Floating elements for visual interest */}
      <div className="absolute -top-4 -right-4 w-24 h-24 bg-linear-to-br from-[#9333EA]/10 to-[#4F46E5]/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>

      {/* Service Icon & Price Header */}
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
            {tier.period === "one-time" ? "One-time" : `Per ${tier.period}`}
          </div>
          <div className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-linear-to-r from-white to-white/80 bg-clip-text text-transparent mb-1">
            {tier.priceDisplay || `£${tier.price.toLocaleString()}`}
          </div>
          <div className="text-xs sm:text-sm text-white/60">
            {tier.timeline || "Standard delivery"}
          </div>
        </div>
      </div>

      {/* Category Badge & Popular Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 relative z-10 gap-2 sm:gap-0">
        <div className="inline-flex items-center bg-white/10 border border-white/20 rounded-full px-3 py-1.5 sm:px-4 sm:py-2 w-fit">
          <span className="text-white/90 text-xs sm:text-sm font-semibold">
            {service.category}
          </span>
        </div>
        {tier.popular && (
          <div className="inline-flex items-center bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full px-2.5 py-1 sm:px-3 sm:py-1 w-fit">
            <svg
              className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1 sm:mr-1.5 text-white fill-current"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="text-white text-xs font-bold">POPULAR</span>
          </div>
        )}
      </div>

      {/* Service & Tier Title */}
      <div className="relative z-10 mb-4 sm:mb-6">
        <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent mb-2 sm:mb-4 leading-tight">
          {service.title}
        </h3>
        <h4 className="text-lg sm:text-xl font-bold text-white mb-2">
          {tier.name} Plan
        </h4>
        <p className="text-white/70 leading-relaxed text-sm sm:text-base lg:text-lg">
          {tier.description || service.description}
        </p>
      </div>

      {/* Tier Features (if available) */}
      {tier.features && tier.features.length > 0 && (
        <div className="bg-linear-to-br from-white/10 to-white/5 backdrop-blur-xs rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 border border-white/10 hover:bg-white/10 transition-all duration-300 relative overflow-hidden">
          <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/10 via-transparent to-[#4F46E5]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

          <div className="relative z-10">
            <h5 className="text-white font-semibold mb-3">What's Included:</h5>
            <ul className="space-y-2">
              {tier.features.slice(0, 4).map((feature, index) => (
                <li
                  key={index}
                  className="flex items-center space-x-2 text-sm text-white/80"
                >
                  <svg
                    className="w-4 h-4 text-green-400 shrink-0"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>{feature}</span>
                </li>
              ))}
              {tier.features.length > 4 && (
                <li className="text-xs text-[#9333EA] font-medium">
                  +{tier.features.length - 4} more features...
                </li>
              )}
            </ul>
          </div>
        </div>
      )}

      {/* Enhanced Action Buttons */}
      <div className="flex flex-col space-y-3 relative z-10">
        <button
          onClick={() => onPayNow(service, tier)}
          className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 sm:py-4 px-4 sm:px-6 rounded-xl font-bold text-base sm:text-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2 shadow-xl hover:shadow-2xl hover:shadow-[#9333EA]/20 relative overflow-hidden group/btn touch-manipulation"
        >
          {/* Button Background Effect */}
          <div className="absolute inset-0 bg-linear-to-r from-white/10 to-white/5 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700"></div>

          <svg
            className="w-5 h-5 relative z-10"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
            />
          </svg>
          <span className="relative z-10">Purchase Now</span>
        </button>

        <button
          onClick={() => {
            if (window.openBundleBuilder) {
              window.openBundleBuilder(service);
            } else {
              onLearnMore(service);
            }
          }}
          className="w-full bg-linear-to-r from-[#06B6D4] to-[#8B5CF6] text-white py-3 sm:py-4 px-4 sm:px-6 rounded-xl font-semibold hover:from-[#0891B2] hover:to-[#7C3AED] transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2 shadow-lg touch-manipulation relative overflow-hidden group/bundle"
        >
          <div className="absolute inset-0 bg-linear-to-r from-white/10 to-white/5 translate-x-[-100%] group-hover/bundle:translate-x-[100%] transition-transform duration-700"></div>

          <svg
            className="w-5 h-5 relative z-10"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
            />
          </svg>
          <span className="text-sm sm:text-base relative z-10">
            Add to Bundle
          </span>
        </button>

        <button
          onClick={() => onLearnMore(service)}
          className="w-full bg-white/10 border border-white/20 text-white py-2.5 sm:py-3 px-4 sm:px-6 rounded-xl font-medium hover:bg-white/20 transition-all duration-300 transform hover:scale-[1.02] flex items-center justify-center space-x-2 touch-manipulation"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span className="text-xs sm:text-sm">View All Details</span>
        </button>
      </div>

      {/* Enhanced Mobile Call-to-Action Footer */}
      <div className="mt-4 pt-4 border-t border-white/10 relative z-10">
        <div className="flex items-center justify-center space-x-4 text-xs sm:text-sm text-white/60">
          <div className="flex items-center space-x-1">
            <svg
              className="w-3.5 h-3.5 text-green-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
            <span>24/7 Support</span>
          </div>
          <div className="flex items-center space-x-1">
            <svg
              className="w-3.5 h-3.5 text-[#9333EA]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
            <span>Fast Delivery</span>
          </div>
          <div className="flex items-center space-x-1">
            <svg
              className="w-3.5 h-3.5 text-yellow-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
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

export function ServicesGrid({ services, onLearnMore, onPayNow }) {
  // Create individual tier cards for each service
  const tierCards = services.flatMap((service) =>
    service.tiers.map((tier, tierIndex) => ({
      service,
      tier,
      tierIndex,
      // Unique key combining service and tier
      key: `${service.id}-${tierIndex}`,
    })),
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 pb-16 sm:pb-20">
      {/* Enhanced responsive grid for individual tier cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6 sm:gap-8">
        {tierCards.map(({ service, tier, tierIndex, key }) => (
          <TierCard
            key={key}
            service={service}
            tier={tier}
            tierIndex={tierIndex}
            onLearnMore={onLearnMore}
            onPayNow={onPayNow}
          />
        ))}
      </div>

      {/* Enhanced Mobile helper section */}
      <div className="mt-12 sm:mt-16 text-center">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-8 mb-8">
          <h3 className="text-xl sm:text-2xl font-bold text-white mb-4">
            💡 Choose Your Perfect Tier
          </h3>
          <p className="text-white/70 text-sm sm:text-base mb-6 max-w-2xl mx-auto">
            <strong className="text-white">Now Showing:</strong> All available
            tiers for each service! Select the perfect level for your needs, or
            combine multiple tiers in our Bundle Builder for maximum savings.
          </p>

          {/* Enhanced savings badges */}
          <div className="flex flex-wrap justify-center gap-3 mb-6">
            <div className="bg-green-500/20 border border-green-400/30 text-green-400 px-4 py-2 rounded-full text-sm font-semibold">
              2 Services: 10% Off
            </div>
            <div className="bg-blue-500/20 border border-blue-400/30 text-blue-400 px-4 py-2 rounded-full text-sm font-semibold">
              3+ Services: 15% Off
            </div>
            <div className="bg-purple-500/20 border border-purple-400/30 text-purple-400 px-4 py-2 rounded-full text-sm font-semibold">
              Enterprise: 25% Off
            </div>
          </div>
        </div>

        {/* Enhanced Mobile CTAs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
          <button
            onClick={() => {
              if (window.openBundleBuilder) {
                window.openBundleBuilder();
              }
            }}
            className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-4 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 transform hover:scale-105 shadow-xl flex items-center justify-center space-x-2"
          >
            <span className="text-lg">🎯</span>
            <span>Create Custom Bundle</span>
          </button>

          <a
            href="/book-consultation"
            className="bg-linear-to-r from-[#06B6D4] to-[#8B5CF6] text-white px-6 py-4 rounded-xl font-semibold hover:from-[#0891B2] hover:to-[#7C3AED] transition-all duration-300 transform hover:scale-105 shadow-xl flex items-center justify-center space-x-2"
          >
            <span className="text-lg">📞</span>
            <span>Get Free Consultation</span>
          </a>

          <a
            href="/contact"
            className="bg-white/10 border border-white/20 text-white px-6 py-4 rounded-xl font-semibold hover:bg-white/20 transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2"
          >
            <span className="text-lg">💬</span>
            <span>Contact Our Experts</span>
          </a>
        </div>

        {/* Professional contact info */}
        <div className="mt-8 text-center">
          <p className="text-white/60 text-sm">
            Need help choosing? Call us at{" "}
            <strong className="text-white">07842 630368</strong> or
            <a
              href="mailto:hello@sitebuildup.co.uk"
              className="text-[#9333EA] hover:text-[#7C3AED] ml-1 font-medium"
            >
              hello@sitebuildup.co.uk
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
