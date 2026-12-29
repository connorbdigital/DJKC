// @ts-nocheck
"use client";
import { Download } from "lucide-react";

export default function ServicesHeader() {
  const handlePDFDownload = () => {
    window.open("/pricing-pdf", "_blank");
  };

  return (
    <div className="text-center mb-12 sm:mb-16">
      <h2 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-white mb-4 sm:mb-6">
        Our{" "}
        <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
          Services
        </span>
      </h2>
      <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto px-4 mb-6">
        Comprehensive digital solutions across all aspects of your business
        transformation
      </p>

      <button
        onClick={handlePDFDownload}
        className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 transform hover:scale-105 shadow-lg"
      >
        <Download size={18} />
        <span>Download Services PDF</span>
      </button>
    </div>
  );
}
