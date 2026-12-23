// @ts-nocheck
"use client";
import {
  Code,
  Smartphone,
  Bot,
  TrendingUp,
  Package,
  Palette,
  Shield,
} from "lucide-react";
import { EnhancedServiceCard } from "./EnhancedServiceCard";
import { services } from "@/data/servicesData";

export function ServicesSection({ onLearnMore, onPurchase, addToCart }) {
  const handlePurchaseNow = async (tier, serviceTitle) => {
    try {
      // Map service and tier to proper product ID for the checkout API
      const getProductId = (serviceName, tierName) => {
        const serviceMap = {
          "Web Development": {
            Basic: "starter-website",
            Standard: "business-website",
            Premium: "professional-website",
            Enterprise: "enterprise-website",
            "Enterprise Plus": "enterprise-plus",
          },
          "E-Commerce Development": {
            Basic: "starter-store",
            Professional: "professional-store",
            Enterprise: "enterprise-store",
          },
          "Mobile App Development": {
            Basic: "starter-app",
            Professional: "professional-app",
            Enterprise: "enterprise-app",
          },
          "Digital Marketing": {
            Basic: "local-marketing",
            Professional: "professional-marketing",
            Enterprise: "enterprise-marketing",
          },
          "UI/UX Design": {
            Basic: "essential-design",
            Professional: "professional-design",
            Enterprise: "enterprise-design",
          },
          "AI & Automation": {
            Basic: "basic-automation",
            Professional: "professional-automation",
            Enterprise: "enterprise-ai-suite",
          },
          "Cloud Infrastructure": {
            Basic: "essential-hosting",
            Professional: "business-cloud",
            Enterprise: "enterprise-cloud",
          },
          Cybersecurity: {
            Basic: "security-audit",
            Professional: "managed-security",
            Enterprise: "enterprise-security",
          },
          "Database Management": {
            Basic: "database-setup",
            Professional: "managed-database",
            Enterprise: "enterprise-database",
          },
        };

        return (
          serviceMap[serviceName]?.[tierName] ||
          `${serviceName.toLowerCase().replace(/\s+/g, "-")}-${tierName.toLowerCase().replace(/\s+/g, "-")}`
        );
      };

      const checkoutData = {
        product: getProductId(serviceTitle, tier.name),
        serviceName: `${serviceTitle} - ${tier.name}`,
        price: tier.price,
        redirectURL: window.location.href,
        paymentMode: "one-time",
      };

      console.log("Pricing section checkout data:", checkoutData);

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(checkoutData),
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error("Checkout response error:", errorData);
        throw new Error(
          `Failed to create checkout session: ${response.status}`,
        );
      }

      const { url } = await response.json();
      if (url) {
        window.location.href = url;
      } else {
        throw new Error("No checkout URL received");
      }
    } catch (error) {
      console.error("Payment error:", error);
      alert(
        `Error processing payment: ${error.message}. Please try again or contact support.`,
      );
    }
  };

  return (
    <div className="mb-16">
      <div className="text-center mb-12">
        <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4">
          Enhanced{" "}
          <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
            Service Tiers
          </span>
        </h3>
        <p className="text-white/70 max-w-2xl mx-auto mb-6">
          Slide through multiple tiers for each service. Each package is
          designed to scale with your business needs and includes bundle
          discounts.
        </p>

        <div className="mb-8">
          <a
            href="/services"
            className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 transform hover:scale-105 shadow-lg shadow-[#9333EA]/25 hover:shadow-xl hover:shadow-[#9333EA]/40"
          >
            <Package size={20} />
            <span>View Complete Service Catalog</span>
          </a>
        </div>
      </div>

      {/* Display services with tiers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {services.map((service, index) => (
          <EnhancedServiceCard
            key={service.id}
            service={service}
            index={index}
            isVisible={true}
            onLearnMore={onLearnMore}
            onAddToCart={addToCart}
            onPurchaseNow={(tier) => handlePurchaseNow(tier, service.title)}
          />
        ))}
      </div>
    </div>
  );
}
