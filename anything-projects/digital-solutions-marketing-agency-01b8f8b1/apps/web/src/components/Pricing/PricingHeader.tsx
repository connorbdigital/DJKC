// @ts-nocheck
"use client";
import { CreditCard, Globe, Download, Percent } from "lucide-react";
import { useState } from "react";

export function PricingHeader() {
  const [downloadingPDF, setDownloadingPDF] = useState(false);
  const [showAnnualDiscount, setShowAnnualDiscount] = useState(false);

  const handleDownloadPDF = async () => {
    setDownloadingPDF(true);
    try {
      const response = await fetch("/api/pricing-pdf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currency: "GBP",
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate PDF");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Digital-Solutions-Pricing-Guide.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("PDF download error:", error);
      alert("Error downloading PDF. Please try again.");
    } finally {
      setDownloadingPDF(false);
    }
  };

  return (
    <div className="text-center mb-12 sm:mb-16">
      <div className="inline-flex items-center bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
        <CreditCard className="w-4 h-4 text-[#9333EA] mr-2" />
        <span className="text-sm text-white/90 font-medium">
          All Plans Include Free Consultation
        </span>
      </div>

      <h2 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-white mb-4 sm:mb-6">
        Investment{" "}
        <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
          Tiers
        </span>
      </h2>
      <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto mb-6 sm:mb-8 px-4">
        Choose the perfect plan to accelerate your digital transformation
        journey with secure payments
      </p>

      {/* Enhanced Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
        {/* Currency Display */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-3 sm:p-4">
          <div className="flex items-center space-x-2">
            <Globe size={18} className="text-white/60" />
            <span className="text-white/80 text-sm">
              Pricing in British Pounds (£ GBP)
            </span>
          </div>
        </div>

        {/* Annual Discount Toggle */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-3 sm:p-4">
          <button
            onClick={() => setShowAnnualDiscount(!showAnnualDiscount)}
            className={`flex items-center space-x-2 text-sm transition-colors duration-200 ${
              showAnnualDiscount
                ? "text-green-400"
                : "text-white/80 hover:text-white"
            }`}
          >
            <Percent size={18} />
            <span>Annual Discount (-15%)</span>
            {showAnnualDiscount && (
              <span className="bg-green-400 text-black px-2 py-0.5 rounded-full text-xs font-bold ml-2">
                ACTIVE
              </span>
            )}
          </button>
        </div>

        {/* PDF Download */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-3 sm:p-4">
          <button
            onClick={handleDownloadPDF}
            disabled={downloadingPDF}
            className="flex items-center space-x-2 text-white/80 hover:text-white text-sm transition-colors duration-200 disabled:opacity-50"
          >
            <Download size={18} />
            <span>
              {downloadingPDF ? "Generating..." : "Download Pricing PDF"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
