// @ts-nocheck
"use client";
import React from "react";
import { Brain } from "lucide-react";

export function HeroSection() {
  const handleScrollTo = (selector) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/5 to-[#4F46E5]/5 pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
            <Brain size={16} className="text-[#9333EA]" />
            <span className="text-white/80 text-sm">
              AI & Automation Solutions
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
            AI Agents &amp; Automation
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              That Works 24/7
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto mb-4">
            AI agents and workflow automation that handle customer service,
            content creation, data analysis, and complex processes. We scope each solution around your workflow and confirm pricing in a written proposal.
          </p>

          <p className="text-white/50 text-sm max-w-2xl mx-auto mb-8">
            An AI agent (unlike a basic chatbot) doesn&apos;t just answer
            questions — it takes actions: qualifying leads, booking jobs,
            processing documents and updating your systems automatically.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => handleScrollTo("#packages")}
              className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 transform hover:scale-105"
            >
              View AI Packages
            </button>
          </div>
        </div>


      </div>
    </section>
  );
}
