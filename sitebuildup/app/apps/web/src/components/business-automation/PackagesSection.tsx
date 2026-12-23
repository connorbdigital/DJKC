// @ts-nocheck
import { Check, Star, ArrowRight } from "lucide-react";
import { packages } from "@/app/services/business-automation/data";

export default function PackagesSection() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">
            Business Automation
            <span className="block bg-linear-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">
              Packages
            </span>
          </h2>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {packages.map((pkg, index) => (
            <div
              key={index}
              className={`relative backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 transition-all duration-500 hover:bg-white/20 hover:scale-105 hover:shadow-2xl hover:shadow-indigo-500/20 ${
                pkg.popular
                  ? "ring-2 ring-indigo-500/50 bg-linear-to-br from-indigo-500/10 to-blue-500/10"
                  : ""
              }`}
            >
              {pkg.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-linear-to-r from-indigo-600 to-blue-600 text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center space-x-1 shadow-lg">
                    <Star size={14} className="fill-current" />
                    <span>Most Popular</span>
                  </div>
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-white mb-2">{pkg.name}</h3>
                <div className="text-3xl font-bold bg-linear-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent mb-2">
                  {pkg.price}
                </div>
                <div className="text-white/60 text-sm mb-4">{pkg.setup}</div>
                <p className="text-white/80">{pkg.description}</p>
              </div>

              <div className="space-y-4 mb-8">
                {pkg.features.map((feature, featureIndex) => (
                  <div key={featureIndex} className="flex items-start space-x-3">
                    <div className="w-5 h-5 bg-linear-to-r from-indigo-500 to-blue-500 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      <Check size={12} className="text-white" />
                    </div>
                    <span className="text-white/80 text-sm">{feature}</span>
                  </div>
                ))}
              </div>

              <button
                className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center space-x-2 ${
                  pkg.popular
                    ? "bg-linear-to-r from-indigo-600 to-blue-600 text-white hover:from-indigo-700 hover:to-blue-700 shadow-lg"
                    : "bg-white/10 backdrop-blur-xl border border-white/20 text-white hover:bg-white/20"
                }`}
              >
                <span>Get Started</span>
                <ArrowRight size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}