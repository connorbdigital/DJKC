// @ts-nocheck
"use client";
import { useState } from "react";
import {
  ArrowRight,
  ShoppingCart,
  Eye,
  Star,
  CheckCircle,
  Package,
  CreditCard,
  Zap,
  Crown,
  Filter,
} from "lucide-react";
import { comprehensiveServices } from "@/data/servicesPageData";

export function ServicesTab({ onServiceSelect, onBundleBuilder }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showFilters, setShowFilters] = useState(false);

  const categories = [
    "All",
    "Web Development",
    "E-Commerce",
    "Mobile Apps",
    "Digital Marketing",
    "UI/UX Design",
    "AI & Automation",
    "Cloud Infrastructure",
    "Cybersecurity",
    "Database Management",
  ];

  const filteredServices =
    selectedCategory === "All"
      ? comprehensiveServices
      : comprehensiveServices.filter(
          (service) => service.category === selectedCategory,
        );

  return (
    <div className="space-y-6">
      {/* Enhanced Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent mb-2">
            Complete Digital Services
          </h2>
          <p className="text-white/70">
            Professional UK digital solutions • 30+ services • £995 - £29,995
          </p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <button
            onClick={onBundleBuilder}
            className="bg-linear-to-r from-[#06B6D4] to-[#3B82F6] text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold hover:from-[#0891B2] hover:to-[#2563EB] transition-all duration-300 flex items-center space-x-2 text-sm sm:text-base"
          >
            <Package size={16} className="sm:w-5 sm:h-5" />
            <span>Bundle Builder</span>
          </button>
          <a
            href="/services"
            target="_blank"
            className="bg-white/10 border border-white/20 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-semibold hover:bg-white/20 transition-all duration-300 flex items-center space-x-2 text-sm sm:text-base"
          >
            <Eye size={16} className="sm:w-5 sm:h-5" />
            <span>Full View</span>
          </a>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="bg-white/10 border border-white/20 text-white px-4 py-2.5 rounded-xl font-semibold hover:bg-white/20 transition-all duration-300 flex items-center space-x-2 text-sm sm:hidden"
          >
            <Filter size={16} />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Enhanced Category Filter - Mobile Responsive */}
      <div className={`${showFilters ? "block" : "hidden"} sm:block`}>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => {
                setSelectedCategory(category);
                setShowFilters(false);
              }}
              className={`px-3 sm:px-4 py-2 rounded-lg font-semibold transition-all duration-300 text-xs sm:text-sm
                ${
                  selectedCategory === category
                    ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white shadow-lg transform scale-105"
                    : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
                }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Services Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-[#9333EA] mb-1">
            {filteredServices.length}
          </div>
          <div className="text-white/70 text-sm">Services</div>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-[#06B6D4] mb-1">
            {filteredServices.reduce(
              (sum, service) => sum + service.tiers.length,
              0,
            )}
          </div>
          <div className="text-white/70 text-sm">Pricing Tiers</div>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-[#4F46E5] mb-1">£995</div>
          <div className="text-white/70 text-sm">Starting From</div>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-green-400 mb-1">25%</div>
          <div className="text-white/70 text-sm">Bundle Savings</div>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map((service) => {
          const IconComponent = service.icon;
          const popularTier =
            service.tiers.find((tier) => tier.popular) || service.tiers[0];

          return (
            <div
              key={service.id}
              className="group backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-300 transform hover:scale-[1.02]"
            >
              {/* Service Header */}
              <div className="flex items-start justify-between mb-4">
                <div
                  className={`w-12 h-12 bg-linear-to-r ${service.color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
                >
                  <IconComponent size={24} className="text-white" />
                </div>
                <div className="text-right">
                  <div className="text-xs text-white/60 mb-1">
                    Starting from
                  </div>
                  <div className="text-lg font-bold text-white">
                    {popularTier.priceDisplay}
                  </div>
                  {popularTier.period === "monthly" && (
                    <div className="text-xs text-white/60">/month</div>
                  )}
                </div>
              </div>

              {/* Service Content */}
              <h3 className="text-xl font-bold text-white mb-2 group-hover:bg-linear-to-r group-hover:from-[#9333EA] group-hover:to-[#4F46E5] group-hover:bg-clip-text group-hover:text-transparent transition-all duration-300">
                {service.title}
              </h3>

              <p className="text-white/70 text-sm mb-4 line-clamp-2">
                {service.description}
              </p>

              {/* Tier Count */}
              <div className="flex items-center space-x-2 mb-4">
                <Star size={16} className="text-yellow-400" />
                <span className="text-white/80 text-sm">
                  {service.tiers.length} pricing tiers available
                </span>
              </div>

              {/* Key Features */}
              <div className="space-y-2 mb-6">
                {popularTier.features.slice(0, 3).map((feature, idx) => (
                  <div key={idx} className="flex items-center space-x-2">
                    <CheckCircle
                      size={14}
                      className="text-green-400 shrink-0"
                    />
                    <span className="text-white/80 text-xs">{feature}</span>
                  </div>
                ))}
              </div>

              {/* CTA Button */}
              <button
                onClick={() => onServiceSelect?.(service)}
                className="group/btn w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 px-4 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2"
              >
                <span>View Details</span>
                <ArrowRight
                  size={16}
                  className="group-hover/btn:translate-x-1 transition-transform duration-300"
                />
              </button>
            </div>
          );
        })}
      </div>

      {/* CTA Section */}
      <div className="text-center bg-white/5 border border-white/10 rounded-2xl p-8">
        <h3 className="text-2xl font-bold text-white mb-4">
          Need a Custom Solution?
        </h3>
        <p className="text-white/70 mb-6">
          Our experts can create a tailored digital strategy for your specific
          business needs.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="/book-consultation"
            target="_blank"
            className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-3 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 flex items-center justify-center space-x-2"
          >
            <span>Book Free Consultation</span>
            <ArrowRight size={18} />
          </a>
          <a
            href="/services"
            target="_blank"
            className="bg-white/10 border border-white/20 text-white px-8 py-3 rounded-xl font-semibold hover:bg-white/20 transition-all duration-300"
          >
            View Full Service Catalog
          </a>
        </div>
      </div>
    </div>
  );
}
