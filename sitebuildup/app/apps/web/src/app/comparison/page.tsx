// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ComparisonTables from "@/components/comparison/ComparisonTables";
import GuaranteeBadge from "@/components/GuaranteeBadge";
import { Scale, TrendingUp } from "lucide-react";

export default function ComparisonPage() {
  return (
    <div className="min-h-screen bg-[#050510]">
      <Header />

      <div className="pt-32 pb-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#9333EA]/10 border border-[#9333EA]/20 mb-6">
              <Scale className="w-4 h-4 text-[#9333EA]" />
              <span className="text-[#C084FC] text-sm font-medium">
                Fair Comparison
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-6">
              See How We Compare
            </h1>
            <p className="text-xl text-white/60 max-w-3xl mx-auto">
              Transparent, side-by-side comparisons to help you make an informed
              decision.
            </p>
          </div>

          {/* Comparison Tables */}
          <ComparisonTables />

          {/* Guarantee */}
          <div className="mt-20">
            <GuaranteeBadge variant="default" />
          </div>
        </div>
      </div>

      <GuaranteeBadge variant="floating" />
      <Footer />
    </div>
  );
}
