// @ts-nocheck
"use client";
import { ServiceSlideshowModal } from "@/components/Services/ServiceSlideshowModal";
import { useLocale } from "@/components/LocaleProvider";
import { BundleBuilder } from "@/components/Services/BundleBuilder";
import { ServiceCheckout } from "@/components/Services/ServiceCheckout";
import FloatingAIButton from "@/components/ai/FloatingAIButton";
import { useCart } from "@/hooks/useCart";
import { comprehensiveServices, categories } from "@/data/servicesPageData";
import { useServicesPage } from "@/hooks/useServicesPage";
import { ServicesPageHeader } from "@/components/ServicesPage/ServicesPageHeader";
import { ServicesFilters } from "@/components/ServicesPage/ServicesFilters";
import { ServicesGrid } from "@/components/ServicesPage/ServicesGrid";
import { FloatingActionButtons } from "@/components/ServicesPage/FloatingActionButtons";
import { useState, useEffect } from "react";

export default function ServicesPage() {
  const { formatPrice } = useLocale();
  const [showAIChat, setShowAIChat] = useState(false);

  const { addToCart } = useCart();
  const {
    selectedService,
    showSlideshowModal,
    showBundleBuilder,
    showCheckout,
    checkoutItem,
    selectedCategory,
    sortBy,
    sortedServices,
    setSelectedCategory,
    setSortBy,
    handleLearnMore,
    closeSlideshowModal,
    handlePurchase,
    handleCloseCheckout,
    handleOpenBundleBuilder,
    handleCloseBundleBuilder,
  } = useServicesPage(comprehensiveServices);

  const handleAIChat = () => {
    setShowAIChat(!showAIChat);
  };

  // Enhanced Bundle Builder Handler with Service Pre-selection
  const handleBundleBuilderWithService = (preSelectedService = null) => {
    if (preSelectedService && typeof window !== "undefined") {
      window.preSelectedService = preSelectedService;
    }
    handleOpenBundleBuilder();
  };

  // Make bundle builder globally accessible — only in browser
  useEffect(() => {
    window.openBundleBuilder = handleBundleBuilderWithService;
    return () => {
      delete window.openBundleBuilder;
    };
  }, []);

  // FIXED: Pay Now handler - creates proper order item structure
  const handlePayNow = (service, tier) => {
    console.log("Pay Now clicked:", {
      service: service.title,
      tier: tier.name,
    });

    const orderItem = {
      id: `${service.id}-${tier.name.toLowerCase().replace(/\s+/g, "-")}`,
      name: `${service.title} - ${tier.name}`,
      price: tier.price,
      service: service.title,
      tier: tier.name,
      type: "service",
      description: tier.description || service.description,
      features: tier.features || [],
      timeline: tier.timeline || "Standard delivery",
    };

    console.log("Created order item:", orderItem);
    handlePurchase(orderItem);
  };

  // Enhanced Learn More Handler
  const handleLearnMoreEnhanced = (service) => {
    // Open service details modal instead of bundle builder
    handleLearnMore(service);
  };

  const handleSubmitOrder = async (orderData) => {
    console.log("Order submitted:", orderData);

    if (orderData.item.type === "bundle") {
      orderData.item.services.forEach((service) => {
        addToCart({
          id: `${service.serviceId}-${service.tier.toLowerCase().replace(/\s+/g, "-")}`,
          name: `${service.serviceName} - ${service.tier}`,
          price: service.price,
          service: service.serviceName,
          tier: service.tier,
        });
      });
    } else {
      addToCart(orderData.item);
    }

    handleCloseCheckout();
  };

  return (
    <div className="min-h-screen bg-[#050510]">
      {/* App-like Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/5 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <a
                href="/"
                className="w-8 h-8 sm:w-10 sm:h-10 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-lg sm:rounded-xl flex items-center justify-center"
              >
                <span className="text-white font-bold text-sm sm:text-lg">
                  S
                </span>
              </a>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-white">
                  SiteBuildUp
                </h1>
                <p className="text-white/60 text-xs sm:text-sm">
                  Services Dashboard
                </p>
              </div>
            </div>

            <nav className="hidden md:flex items-center space-x-6 lg:space-x-8">
              <a
                href="/app"
                className="text-white/70 hover:text-white transition-colors text-sm lg:text-base"
              >
                Dashboard
              </a>
              <a
                href="/services"
                className="text-white font-semibold text-sm lg:text-base"
              >
                Services
              </a>
              <a
                href="/portfolio"
                className="text-white/70 hover:text-white transition-colors text-sm lg:text-base"
              >
                Portfolio
              </a>
              <a
                href="/contact"
                className="text-white/70 hover:text-white transition-colors text-sm lg:text-base"
              >
                Contact
              </a>
            </nav>

            <div className="flex items-center space-x-2 sm:space-x-4">
              <a
                href="/book-consultation"
                className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-3 py-2 sm:px-6 sm:py-2 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 text-xs sm:text-sm"
              >
                <span className="hidden sm:inline">Get Quote</span>
                <span className="sm:hidden">Quote</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Modern App-like Background */}
      <div className="absolute inset-0">
        {/* Animated grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(147, 51, 234, 0.3) 1px, transparent 1px),
              linear-gradient(90deg, rgba(147, 51, 234, 0.3) 1px, transparent 1px)`,
            backgroundSize: "60px 60px",
          }}
        ></div>

        {/* Floating orbs for depth */}
        <div className="absolute top-[10%] left-[20%] w-[400px] h-[400px] bg-gradient-radial from-[#9333EA]/15 via-[#9333EA]/5 to-transparent rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-[30%] right-[10%] w-[300px] h-[300px] bg-gradient-radial from-[#4F46E5]/10 via-[#4F46E5]/3 to-transparent rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10">
        <ServicesPageHeader />

        {/* App-like Content Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          {/* Enhanced Quick Navigation */}
          <div className="mb-8 p-6 bg-white/5 border border-white/10 rounded-2xl">
            <h3 className="text-xl font-bold text-white mb-4">
              Quick Service Navigation
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {categories
                .filter((cat) => cat !== "All")
                .map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`p-3 rounded-xl font-semibold transition-all duration-300 text-sm
                    ${
                      selectedCategory === category
                        ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white shadow-lg"
                        : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
                    }`}
                  >
                    {category}
                  </button>
                ))}
            </div>
          </div>

          {/* Service Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-[#9333EA] mb-1">
                {comprehensiveServices.length}
              </div>
              <div className="text-white/70 text-sm">Total Services</div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-[#06B6D4] mb-1">
                {comprehensiveServices.reduce(
                  (sum, service) => sum + service.tiers.length,
                  0,
                )}
              </div>
              <div className="text-white/70 text-sm">Total Tiers</div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-[#4F46E5] mb-1">{formatPrice(795)}</div>
              <div className="text-white/70 text-sm">Starting From</div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-green-400 mb-1">25%</div>
              <div className="text-white/70 text-sm">Bundle Savings</div>
            </div>
          </div>

          <ServicesFilters
            categories={categories}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />

          {/* Service Catalog Actions */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8 p-4 bg-white/10 border border-white/20 rounded-2xl">
            <div className="flex-1">
              <h3 className="text-white font-semibold mb-2">
                Complete Service Catalog
              </h3>
              <p className="text-white/70 text-sm">
                Download our comprehensive service catalog with all tiers and
                pricing
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={async () => {
                  try {
                    const response = await fetch("/api/services/catalog-pdf");
                    const data = await response.json();

                    if (data.success) {
                      // Create and download HTML file
                      const blob = new Blob([data.htmlContent], {
                        type: "text/html",
                      });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "Digital-Solutions-Service-Catalog.html";
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                      URL.revokeObjectURL(url);
                    }
                  } catch (error) {
                    console.error("Error downloading catalog:", error);
                  }
                }}
                className="px-6 py-3 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 text-sm whitespace-nowrap"
              >
                📄 Download Catalog
              </button>
              <button
                onClick={() => window.print()}
                className="px-6 py-3 bg-white/10 border border-white/20 text-white rounded-xl font-semibold hover:bg-white/20 transition-all duration-300 text-sm whitespace-nowrap"
              >
                🖨️ Print Page
              </button>
            </div>
          </div>

          <ServicesGrid
            services={sortedServices}
            onLearnMore={handleLearnMore}
            onPayNow={handlePayNow}
          />
        </div>
      </div>

      <ServiceSlideshowModal
        service={selectedService}
        isOpen={showSlideshowModal}
        onClose={closeSlideshowModal}
        onAddToCart={handlePurchase}
      />

      <BundleBuilder
        services={comprehensiveServices}
        isOpen={showBundleBuilder}
        onClose={handleCloseBundleBuilder}
        onPurchase={handlePurchase}
      />

      <ServiceCheckout
        item={checkoutItem}
        isOpen={showCheckout}
        onClose={handleCloseCheckout}
        onSubmit={handleSubmitOrder}
      />

      <FloatingActionButtons
        onBundleBuilder={handleOpenBundleBuilder}
        onAIChat={handleAIChat}
      />

      {/* AI Chat Modal */}
      <FloatingAIButton />

      {/* Radial gradient utility */}
      <style jsx global>{`
        .bg-gradient-radial {
          background: radial-gradient(circle, var(--tw-gradient-stops));
        }
      `}</style>
    </div>
  );
}
