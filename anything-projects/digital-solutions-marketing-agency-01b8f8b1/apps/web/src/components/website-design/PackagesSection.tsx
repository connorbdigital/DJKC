// @ts-nocheck
"use client";
import { useState } from "react";
import { CheckCircle, Users, ShoppingCart, Calendar } from "lucide-react";

export function PackagesSection({ packages }) {
  const [selectedPackage, setSelectedPackage] = useState("business");
  const [isProcessing, setIsProcessing] = useState(false);

  // Handle purchase button functionality
  const handlePurchaseNow = async (packageKey) => {
    setIsProcessing(true);

    try {
      const pkg = packages[packageKey];
      const priceValue = parseInt(pkg.price.replace(/[£,]/g, ""));

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product: `${packageKey}-website`,
          redirectURL: window.location.href,
          serviceName: `${pkg.name} - Website Design`,
          price: priceValue,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create checkout session");
      }

      const { url } = await response.json();
      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      console.error("Payment error:", error);
      alert("Error processing payment. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle consultation booking
  const handleBookConsultation = () => {
    window.location.href = "/book-consultation";
  };

  return (
    <section id="packages" className="py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Choose Your Perfect
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Website Package
            </span>
          </h2>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            Every package includes mobile optimization, SEO setup, and ongoing
            support
          </p>
        </div>

        {/* Package Selector */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {Object.entries(packages).map(([key, pkg]) => (
            <button
              key={key}
              onClick={() => setSelectedPackage(key)}
              className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                selectedPackage === key
                  ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white"
                  : "backdrop-blur-xl bg-white/10 border border-white/20 text-white/80 hover:bg-white/20"
              }`}
            >
              {pkg.name}
            </button>
          ))}
        </div>

        {/* Selected Package Details */}
        <div className="max-w-4xl mx-auto">
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
            <div className="grid lg:grid-cols-2 gap-8">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-2xl font-bold text-white">
                    {packages[selectedPackage].name}
                  </h3>
                  <div className="text-right">
                    <div className="text-3xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                      {packages[selectedPackage].price}
                    </div>
                    <div className="text-white/60 text-sm">
                      {packages[selectedPackage].timeline}
                    </div>
                  </div>
                </div>

                <p className="text-white/80 mb-6">
                  {packages[selectedPackage].description}
                </p>

                <div className="mb-6">
                  <h4 className="text-lg font-semibold text-white mb-3">
                    What's Included:
                  </h4>
                  <ul className="space-y-2">
                    {packages[selectedPackage].features.map(
                      (feature, index) => (
                        <li key={index} className="flex items-center space-x-3">
                          <CheckCircle
                            size={16}
                            className="text-green-400 shrink-0"
                          />
                          <span className="text-white/80">{feature}</span>
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="text-lg font-semibold text-white mb-3">
                  Perfect For:
                </h4>
                <ul className="space-y-2 mb-6">
                  {packages[selectedPackage].idealFor.map((type, index) => (
                    <li key={index} className="flex items-center space-x-3">
                      <Users
                        size={16}
                        className="text-[#9333EA] shrink-0"
                      />
                      <span className="text-white/80">{type}</span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-4">
                  <button
                    onClick={() => handlePurchaseNow(selectedPackage)}
                    disabled={isProcessing}
                    className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart size={20} />
                        <span>Purchase {packages[selectedPackage].name}</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleBookConsultation}
                    className="w-full backdrop-blur-xl bg-white/10 border border-white/20 text-white py-4 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200 flex items-center justify-center space-x-2"
                  >
                    <Calendar size={20} />
                    <span>Free Consultation First</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
