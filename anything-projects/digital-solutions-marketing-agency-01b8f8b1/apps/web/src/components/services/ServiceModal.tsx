// @ts-nocheck
"use client";
import { X } from "lucide-react";

export default function ServiceModal({
  service,
  onClose,
  pricingLoading,
  formatPrice,
}) {
  if (!service) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative w-full max-w-4xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-4 sm:p-8 shadow-2xl mx-2">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors z-10"
        >
          <X size={16} className="text-white" />
        </button>

        <div className="mb-6">
          <div className="flex items-start space-x-3 sm:space-x-4 mb-6">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center shrink-0">
              <service.icon size={24} className="sm:w-8 sm:h-8 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-xl sm:text-2xl font-bold text-white leading-tight mb-1">
                {service.name}
              </h3>
              <p className="text-2xl sm:text-3xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent mb-2">
                {pricingLoading ? (
                  <div className="w-20 h-8 sm:w-24 sm:h-10 bg-white/10 rounded-sm animate-pulse"></div>
                ) : (
                  formatPrice(service.price)
                )}
              </p>
              {service.timeline && (
                <p className="text-sm text-white/60">
                  Timeline: {service.timeline}
                </p>
              )}
            </div>
          </div>

          <p className="text-white/80 leading-relaxed mb-6 text-sm sm:text-base">
            {service.detailedDescription || service.description}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div>
              <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
                <span className="w-2 h-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full mr-3"></span>
                What's Included
              </h4>
              <ul className="space-y-3">
                {service.features.map((feature, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <div className="w-5 h-5 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-white text-xs">✓</span>
                    </div>
                    <span className="text-white/80 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {service.deliverables && (
              <div>
                <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <span className="w-2 h-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full mr-3"></span>
                  Full Deliverables
                </h4>
                <ul className="space-y-3">
                  {service.deliverables.map((deliverable, index) => (
                    <li key={index} className="flex items-start space-x-3">
                      <div className="w-5 h-5 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center shrink-0 mt-0.5">
                        <span className="text-white text-xs">✓</span>
                      </div>
                      <span className="text-white/80 text-sm">
                        {deliverable}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {service.process && (
            <div className="mb-8">
              <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
                <span className="w-2 h-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full mr-3"></span>
                Our Process
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {service.process.map((step, index) => (
                  <div
                    key={index}
                    className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-lg p-4"
                  >
                    <div className="flex items-center space-x-3 mb-2">
                      <div className="w-8 h-8 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center text-white text-sm font-bold">
                        {index + 1}
                      </div>
                      <span className="text-white/80 text-sm font-medium">
                        Step {index + 1}
                      </span>
                    </div>
                    <p className="text-white/70 text-sm leading-relaxed">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {service.idealFor && (
            <div className="mb-8">
              <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
                <span className="w-2 h-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full mr-3"></span>
                Perfect For
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {service.idealFor.map((target, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-3 backdrop-blur-xl bg-white/5 border border-white/10 rounded-lg p-3"
                  >
                    <div className="w-4 h-4 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full shrink-0"></div>
                    <span className="text-white/80 text-sm">{target}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
          <button
            onClick={() => {
              onClose();
              document
                .querySelector("#contact")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className="flex-1 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 px-6 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 text-sm sm:text-base"
          >
            Get Started
          </button>
          <button
            onClick={onClose}
            className="flex-1 backdrop-blur-xl bg-white/10 border border-white/20 text-white py-3 px-6 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200 text-sm sm:text-base"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
