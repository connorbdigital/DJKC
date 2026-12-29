// @ts-nocheck
import { Package, CheckCircle, FileText, Download } from "lucide-react";

export function ServicesPageHeader() {
  return (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 bg-linear-to-br from-[#4F46E5]/5 to-[#9333EA]/5" />
      <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-[#4F46E5]/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-[#9333EA]/10 rounded-full blur-3xl animate-pulse delay-1000" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="inline-flex items-center bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-full px-6 py-3 mb-6">
            <Package className="w-5 h-5 text-[#9333EA] mr-2" />
            <span className="text-white/90 font-medium">
              Complete Service Portfolio
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
            All{" "}
            <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Services
            </span>{" "}
            & Packages
          </h1>

          <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto mb-8">
            Comprehensive digital solutions with transparent pricing and
            detailed package information. Find the perfect tier for your
            business needs.
          </p>

          {/* PDF Download Button */}
          <div className="mb-8">
            <a
              href="/pricing-pdf"
              target="_blank"
              className="inline-flex items-center bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold text-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 transform hover:scale-105 shadow-xl"
            >
              <FileText className="w-6 h-6 mr-3" />
              <span>Download Complete Pricing Guide (PDF)</span>
              <Download className="w-6 h-6 ml-3" />
            </a>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-8 text-white/60">
            <div className="flex items-center space-x-2">
              <CheckCircle size={20} className="text-green-400" />
              <span>Transparent Pricing</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle size={20} className="text-green-400" />
              <span>Detailed Packages</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle size={20} className="text-green-400" />
              <span>Bundle Discounts</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
