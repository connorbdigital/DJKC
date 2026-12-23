// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import InteractivePricingCalculator from "@/components/InteractivePricingCalculator";
import { Calculator, Sparkles } from "lucide-react";

export default function QuoteCalculatorPage() {
  return (
    <div className="min-h-screen bg-[#070714]">
      <Header />

      <div className="pt-32 pb-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#9333EA]/10 border border-[#9333EA]/20 mb-6">
              <Calculator className="w-4 h-4 text-[#9333EA]" />
              <span className="text-[#C084FC] text-sm font-medium">
                Instant Quote
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-6">
              Build Your Custom Quote
            </h1>
            <p className="text-xl text-white/60 max-w-3xl mx-auto">
              Configure your perfect solution and get an instant price estimate.
              No hidden fees, transparent pricing.
            </p>
          </div>

          {/* Calculator */}
          <InteractivePricingCalculator />

          {/* Trust indicators */}
          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: "✅",
                title: "Fixed Pricing",
                description:
                  "No surprises — the price you see is the price you pay",
              },
              {
                icon: "🚀",
                title: "Fast Delivery",
                description: "Typical builds take 2-4 weeks, confirmed in your fixed quote",
              },
              {
                icon: "💰",
                title: "Money-Back Guarantee",
                description: "30-day full refund if you're not satisfied",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="text-center p-6 rounded-xl border border-white/10"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  backdropFilter: "blur(16px)",
                }}
              >
                <div className="text-4xl mb-3">{item.icon}</div>
                <h3 className="text-lg font-bold text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-white/60 text-sm">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
