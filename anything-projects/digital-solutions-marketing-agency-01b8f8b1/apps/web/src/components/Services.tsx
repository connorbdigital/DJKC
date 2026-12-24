// @ts-nocheck
"use client";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle,
  Star,
  Zap,
  Eye,
  ShoppingCart,
} from "lucide-react";
import { masterServices } from "@/data/masterServices";

// Transform master services for homepage display
const getHomepageServices = () => {
  // Select key services to showcase on homepage
  const showcaseServiceIds = [
    "web-development",
    "ecommerce-development",
    "mobile-app-development",
    "ai-chatbot-integration",
    "seo-marketing",
    "design-services",
  ];

  return showcaseServiceIds
    .map((id) => {
      const service = masterServices.find((s) => s.id === id);
      if (!service) return null;

      // Get starting price from cheapest tier
      const startingPrice = Math.min(
        ...service.tiers.map((tier) => tier.price),
      );
      const startingTier = service.tiers.find(
        (tier) => tier.price === startingPrice,
      );

      return {
        id: service.id,
        title: service.title,
        icon: service.icon,
        color: service.color,
        description: service.description,
        startingPrice:
          startingTier?.priceDisplay || `£${startingPrice.toLocaleString()}`,
        features: startingTier?.features?.slice(0, 4) || [
          service.category,
          "Professional Quality",
          "Fast Delivery",
          "24/7 Support",
        ],
        link: `/services#${service.id}`,
      };
    })
    .filter(Boolean);
};

const individualServices = getHomepageServices();

export default function Services() {
  const [hoveredService, setHoveredService] = useState(null);

  return (
    <section id="services" className="relative py-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center bg-[#9333EA]/20 border border-[#9333EA]/30 rounded-full px-6 py-3 mb-6">
            <Zap className="w-5 h-5 text-[#9333EA] mr-2" />
            <span className="text-white font-semibold">
              Our Digital Solutions
            </span>
          </div>

          <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Transform Your Business with
            <span className="block bg-linear-to-r from-[#9333EA] via-[#4F46E5] to-[#06B6D4] bg-clip-text text-transparent">
              Expert Digital Services
            </span>
          </h2>

          <p className="text-xl text-white/80 max-w-3xl mx-auto leading-relaxed">
            From stunning websites to intelligent automation, we deliver
            comprehensive digital solutions that drive growth and streamline
            your operations.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {individualServices.map((service, index) => (
            <div
              key={service.id}
              className="group relative bg-[#1a1a3e] border border-white/10 rounded-3xl p-8 hover:bg-[#262654] hover:border-white/20 transition-all duration-500 transform hover:scale-[1.02] hover:shadow-2xl cursor-pointer"
              onMouseEnter={() => setHoveredService(service.id)}
              onMouseLeave={() => setHoveredService(null)}
            >
              {/* Background Glow */}
              <div
                className={`absolute inset-0 bg-linear-to-br ${service.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500 rounded-3xl`}
              ></div>

              {/* Popular Badge */}
              {index === 0 && (
                <div className="absolute -top-3 right-6 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg">
                  <div className="flex items-center space-x-1">
                    <Star size={12} className="fill-current" />
                    <span>POPULAR</span>
                  </div>
                </div>
              )}

              <div className="relative z-10">
                {/* Icon & Price */}
                <div className="flex items-start justify-between mb-6">
                  <div
                    className={`w-16 h-16 bg-linear-to-r ${service.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-xl`}
                  >
                    <service.icon size={28} className="text-white" />
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-white/60 mb-1">
                      Starting at
                    </div>
                    <div className="text-2xl font-bold text-white">
                      {service.startingPrice}
                    </div>
                  </div>
                </div>

                {/* Content */}
                <h3 className="text-2xl font-bold text-white mb-4 group-hover:bg-linear-to-r group-hover:from-[#9333EA] group-hover:to-[#4F46E5] group-hover:bg-clip-text group-hover:text-transparent transition-all duration-300">
                  {service.title}
                </h3>

                <p className="text-white/70 leading-relaxed mb-6">
                  {service.description}
                </p>

                {/* Features */}
                <div className="space-y-2 mb-8">
                  {service.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center space-x-3">
                      <CheckCircle
                        size={16}
                        className="text-green-400 shrink-0"
                      />
                      <span className="text-white/90 text-sm">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <a
                  href={service.link}
                  className="group/btn inline-flex items-center justify-center w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 px-6 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 transform hover:scale-105 shadow-lg"
                >
                  <span>View Packages</span>
                  <ArrowRight
                    size={18}
                    className="ml-2 group-hover/btn:translate-x-1 transition-transform duration-300"
                  />
                </a>
              </div>

              {/* Hover Effect Overlay */}
              <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/10 via-transparent to-[#4F46E5]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl pointer-events-none"></div>
            </div>
          ))}
        </div>

        {/* CTA Section */}
        <div className="text-center bg-[#1a1a3e] border border-white/10 rounded-3xl p-12">
          <div className="max-w-3xl mx-auto">
            <h3 className="text-3xl font-bold text-white mb-4">
              Ready to Start Your Digital Transformation?
            </h3>
            <p className="text-xl text-white/80 mb-8">
              Explore all our services and find the perfect solution for your
              business needs. Our experts are ready to help you succeed.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/services"
                className="group bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 transform hover:scale-105 shadow-xl flex items-center justify-center space-x-2"
              >
                <Eye size={20} />
                <span>View All Services</span>
                <ArrowRight
                  size={20}
                  className="group-hover:translate-x-1 transition-transform duration-300"
                />
              </a>

              <button
                onClick={() => {
                  // Trigger bundle builder from parent page
                  if (window.openBundleBuilder) {
                    window.openBundleBuilder();
                  }
                }}
                className="bg-linear-to-r from-[#06B6D4] to-[#8B5CF6] text-white px-8 py-4 rounded-xl font-semibold hover:from-[#0891B2] hover:to-[#7C3AED] transition-all duration-300 transform hover:scale-105 shadow-xl flex items-center justify-center space-x-2"
              >
                <ShoppingCart size={20} />
                <span>Bundle Builder</span>
                <ArrowRight
                  size={20}
                  className="group-hover:translate-x-1 transition-transform duration-300"
                />
              </button>

              <a
                href="/book-consultation"
                className="bg-[#0F0F23] border border-white/20 text-white px-8 py-4 rounded-xl font-semibold hover:bg-[#1a1a3e] transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center space-x-2"
              >
                <span>Get Free Consultation</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
