// @ts-nocheck
import React from "react";
import { CheckCircle } from "lucide-react";

export function PackagesSection({ packages }) {
  return (
    <section id="packages" className="py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            AI Implementation
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Packages & Pricing
            </span>
          </h2>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            Choose the perfect AI solution to automate and scale your business
            operations
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {packages.map((pkg, index) => (
            <div
              key={index}
              className={`backdrop-blur-xl bg-white/10 border rounded-2xl p-8 transition-all duration-300 transform hover:scale-105 relative ${
                pkg.popular
                  ? "border-[#9333EA] shadow-2xl shadow-[#9333EA]/20"
                  : "border-white/20 hover:bg-white/20"
              }`}
            >
              {pkg.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-2 rounded-full text-sm font-semibold">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-white mb-2">
                  {pkg.name}
                </h3>
                <div className="text-4xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent mb-1">
                  {pkg.price}
                </div>
                <div className="text-white/60 text-sm">{pkg.setup}</div>
              </div>

              <p className="text-white/80 text-center mb-6">
                {pkg.description}
              </p>

              <ul className="space-y-3 mb-6">
                {pkg.features.map((feature, i) => (
                  <li key={i} className="flex items-center space-x-3">
                    <CheckCircle
                      size={16}
                      className="text-green-400 shrink-0"
                    />
                    <span className="text-white/80 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mb-6">
                <h4 className="text-sm font-semibold text-white/80 mb-2">
                  Ideal For:
                </h4>
                <div className="flex flex-wrap gap-1">
                  {pkg.ideal.map((type, i) => (
                    <span
                      key={i}
                      className="text-xs bg-white/10 text-white/70 px-2 py-1 rounded-full"
                    >
                      {type}
                    </span>
                  ))}
                </div>
              </div>

              <button
                className={`w-full py-4 rounded-lg font-semibold transition-all duration-200 ${
                  pkg.popular
                    ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white hover:from-[#7C3AED] hover:to-[#3730A3]"
                    : "backdrop-blur-xl bg-white/10 border border-white/20 text-white hover:bg-white/20"
                }`}
              >
                Get Started with AI
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
