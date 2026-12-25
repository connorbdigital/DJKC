// @ts-nocheck
"use client";
import { TrendingUp, LineChart, BarChart3 } from "lucide-react";
import Stats from "./Stats";

export default function HeroSection() {
  return (
    <section className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/5 to-[#4F46E5]/5 pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
            <TrendingUp size={16} className="text-[#9333EA]" />
            <span className="text-white/80 text-sm">
              SEO & Digital Marketing
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
            Drive Traffic & Boost
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Sales With SEO
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto mb-4">
            SEO services from £499/month with no lock-in contracts. Technical
            SEO, content strategy and local SEO — with realistic timelines (3–6
            months to meaningful movement) and honest monthly reporting.
          </p>

          <p className="text-white/50 text-sm max-w-2xl mx-auto mb-8">
            How much do SEO services cost in the UK? Most agencies charge
            £800–£2,500/month and hide their pricing until after the sales call.
            We publish ours — see the{" "}
            <a
              href="/price-comparison"
              className="text-[#9333EA] hover:text-[#7C3AED] underline"
            >
              full UK market comparison
            </a>
            .
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <button
              onClick={() =>
                document
                  .querySelector("#roi-calculator")
                  .scrollIntoView({ behavior: "smooth" })
              }
              className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 transform hover:scale-105 flex items-center justify-center space-x-2"
            >
              <LineChart size={20} />
              <span>Calculate ROI</span>
            </button>
            <button
              onClick={() =>
                document
                  .querySelector("#case-studies")
                  .scrollIntoView({ behavior: "smooth" })
              }
              className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-8 py-4 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200 flex items-center space-x-2"
            >
              <BarChart3 size={20} />
              <span>View Results</span>
            </button>
          </div>
          <Stats />
        </div>
      </div>
    </section>
  );
}
