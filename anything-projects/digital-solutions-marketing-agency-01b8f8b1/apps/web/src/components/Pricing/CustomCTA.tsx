// @ts-nocheck
"use client";
import { ExternalLink, FileText } from "lucide-react";

export function CustomCTA() {
  return (
    <div className="text-center mt-12 sm:mt-16">
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 sm:p-8 max-w-4xl mx-auto">
        <h3 className="text-xl sm:text-2xl font-bold text-white mb-4">
          Need Something Custom?
        </h3>
        <p className="text-white/60 mb-6 sm:mb-8 text-sm sm:text-base px-4">
          We'd love to discuss your specific requirements and create a tailored
          solution that fits your business perfectly.
        </p>

        {/* Main CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-6">
          <button
            onClick={() => {
              document
                .querySelector("#contact")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 sm:px-8 py-3 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 transform hover:scale-105 text-sm sm:text-base shadow-lg shadow-[#9333EA]/25 hover:shadow-xl hover:shadow-[#9333EA]/40"
          >
            Contact Our Team
          </button>
          <span className="text-white/60 text-sm">or</span>
          <a
            href="/book-consultation"
            className="text-[#9333EA] hover:text-[#7C3AED] font-medium text-sm sm:text-base transition-colors duration-200 underline decoration-2 underline-offset-4 hover:underline-offset-2"
          >
            Book a Free Consultation
          </a>
        </div>

        {/* Additional Options */}
        <div className="border-t border-white/20 pt-6">
          <p className="text-white/70 text-sm mb-4">Explore more options:</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            <a
              href="/services"
              className="inline-flex items-center space-x-2 bg-white/10 border border-white/20 text-white px-4 py-2 rounded-lg hover:bg-white/20 hover:border-white/40 transition-all duration-300 text-sm"
            >
              <ExternalLink size={16} />
              <span>View All Pages & Services</span>
            </a>
            <a
              href="/portfolio"
              className="inline-flex items-center space-x-2 bg-white/10 border border-white/20 text-white px-4 py-2 rounded-lg hover:bg-white/20 hover:border-white/40 transition-all duration-300 text-sm"
            >
              <FileText size={16} />
              <span>Portfolio & Case Studies</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
