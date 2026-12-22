// @ts-nocheck
"use client";
import { Globe } from "lucide-react";

export function HeroSection() {
  const handleViewPackages = () => {
    document.querySelector("#packages")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSeeResults = () => {
    document
      .querySelector("#case-studies")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/5 to-[#4F46E5]/5 pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
            <Globe size={16} className="text-[#9333EA]" />
            <span className="text-white/80 text-sm">
              Professional Website Design
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
            Websites That Convert
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Visitors Into Customers
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto mb-4">
            Custom website design from £795 with 1-week delivery available.
            Every build is mobile-responsive, SEO-optimised and priced fixed —
            what we quote is what you pay.
          </p>

          <p className="text-white/50 text-sm max-w-2xl mx-auto mb-8">
            How much does a website cost in the UK? Between £1,200 and £5,000 at
            most agencies. Our productised process delivers the same quality
            from £795 — see our full{" "}
            <a
              href="/price-comparison"
              className="text-[#9333EA] hover:text-[#7C3AED] underline"
            >
              price comparison vs UK market rates
            </a>
            .
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleViewPackages}
              className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 transform hover:scale-105"
            >
              View Packages
            </button>
            <button
              onClick={handleSeeResults}
              className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-8 py-4 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200"
            >
              See Results
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8 max-w-4xl mx-auto">
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-bold text-white mb-2">
              £795
            </div>
            <div className="text-white/60 text-sm">Websites From</div>
          </div>
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-bold text-white mb-2">
              Fixed
            </div>
            <div className="text-white/60 text-sm">Price Quotes</div>
          </div>
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-bold text-white mb-2">
              14 Days
            </div>
            <div className="text-white/60 text-sm">Average Delivery</div>
          </div>
          <div className="text-center">
            <div className="text-3xl sm:text-4xl font-bold text-white mb-2">
              340%
            </div>
            <div className="text-white/60 text-sm">Avg ROI Increase</div>
          </div>
        </div>
      </div>
    </section>
  );
}
