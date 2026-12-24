// @ts-nocheck
"use client";
import { useState } from "react";
import { expandedServices, serviceCategories } from "@/data/expandedServices";
import {
  Globe,
  Smartphone,
  Bot,
  TrendingUp,
  ShoppingCart,
  CheckCircle,
  ArrowRight,
  Sparkles,
  X,
  Info,
  Clock,
  Zap,
} from "lucide-react";

// Map icon names to actual components
const iconMap = {
  Globe,
  Smartphone,
  Bot,
  TrendingUp,
  ShoppingCart,
};

// Service Detail Modal Component
function ServiceDetailModal({ service, isOpen, onClose }) {
  const [selectedTier, setSelectedTier] = useState("starter");

  if (!isOpen || !service) return null;

  const Icon = iconMap[service.icon] || Globe;
  const tiers = service.tiers;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative bg-linear-to-br from-[#1a1a3e] to-[#0a0a1e] border border-white/10 rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors z-10"
        >
          <X size={24} className="text-white" />
        </button>

        {/* Header */}
        <div className="p-6 sm:p-8 border-b border-white/10">
          <div className="flex items-start gap-4 mb-4">
            <div
              className={`w-16 h-16 bg-linear-to-r ${service.trending ? "from-green-500 to-emerald-500" : "from-[#9333EA] to-[#4F46E5]"} rounded-2xl flex items-center justify-center shrink-0`}
            >
              <Icon size={32} className="text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h2 className="text-2xl sm:text-3xl font-black text-white">
                  {service.name}
                </h2>
                {service.popular && (
                  <span className="bg-[#9333EA]/20 border border-[#9333EA]/30 text-[#9333EA] text-xs px-2 py-1 rounded-full">
                    Popular
                  </span>
                )}
                {service.trending && (
                  <span className="bg-green-500/20 border border-green-500/30 text-green-400 text-xs px-2 py-1 rounded-full">
                    Trending
                  </span>
                )}
                {service.new && (
                  <span className="bg-blue-500/20 border border-blue-500/30 text-blue-400 text-xs px-2 py-1 rounded-full">
                    New
                  </span>
                )}
              </div>
              <p className="text-white/70 text-sm">{service.category}</p>
              <p className="text-white/90 text-base sm:text-lg mt-2">
                {service.tagline}
              </p>
            </div>
          </div>
          <p className="text-white/70 leading-relaxed">{service.description}</p>
        </div>

        {/* Tier Selection */}
        <div className="p-6 sm:p-8 border-b border-white/10">
          <h3 className="text-xl font-black text-white mb-4">
            Choose Your Tier
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            {Object.entries(tiers).map(([tierName, tierData]) => (
              <button
                key={tierName}
                onClick={() => setSelectedTier(tierName)}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  selectedTier === tierName
                    ? "border-[#9333EA] bg-[#9333EA]/10"
                    : "border-white/10 bg-white/5 hover:border-white/20"
                }`}
              >
                <div className="text-sm text-white/70 uppercase mb-1 font-semibold">
                  {tierName}
                </div>
                <div className="text-2xl font-black text-white mb-1">
                  £{tierData.price.toLocaleString()}
                </div>
                <div className="flex items-center gap-1 text-white/60 text-sm">
                  <Clock size={14} />
                  <span>{tierData.timeline}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Features */}
        <div className="p-6 sm:p-8">
          <h3 className="text-xl font-black text-white mb-4">
            What's Included
          </h3>
          <div className="grid sm:grid-cols-2 gap-3">
            {service.features.map((feature, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <CheckCircle
                  size={20}
                  className="text-[#9333EA] shrink-0 mt-0.5"
                />
                <span className="text-white/80">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="p-6 sm:p-8 border-t border-white/10 bg-linear-to-r from-[#9333EA]/10 to-[#4F46E5]/10">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div>
              <div className="text-3xl font-black text-white">
                £{tiers[selectedTier].price.toLocaleString()}
              </div>
              <div className="text-white/60 text-sm">
                {selectedTier.charAt(0).toUpperCase() + selectedTier.slice(1)}{" "}
                tier • {tiers[selectedTier].timeline}
              </div>
            </div>
            <a
              href="/book-consultation"
              className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold hover:scale-105 transition-all shadow-xl flex items-center gap-2"
            >
              <span>Get Started</span>
              <ArrowRight size={20} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function InteractiveServicesShowcase() {
  const [activeCategory, setActiveCategory] = useState("All Services");
  const [selectedService, setSelectedService] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Filter services by category
  const filteredServices =
    activeCategory === "All Services"
      ? expandedServices
      : expandedServices.filter((s) => s.category === activeCategory);

  const openServiceModal = (service) => {
    setSelectedService(service);
    setIsModalOpen(true);
  };

  const closeServiceModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedService(null), 300);
  };

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-linear-to-b from-[#0a0a1e] via-[#1a1a3e] to-[#0a0a1e]"></div>
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJtIDYwIDAgTCAwIDAgMCA2MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTMzM0VBIiBzdHJva2Utd2lkdGg9IjAuNSIgb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
            <Sparkles size={16} className="text-[#9333EA]" />
            <span className="text-white font-semibold text-sm">
              What We Build
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Digital Solutions That
            <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent">
              {" "}
              Drive Results
            </span>
          </h2>
          <p className="text-white/70 text-lg max-w-2xl mx-auto mb-6">
            Browse our complete service catalog - {expandedServices.length}{" "}
            services across {serviceCategories.length - 1} categories
          </p>
          <a
            href="/services"
            className="inline-flex items-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-xl font-bold hover:scale-105 transition-all shadow-xl"
          >
            <span>View All Services</span>
            <ArrowRight size={20} />
          </a>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {serviceCategories.slice(0, 6).map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 sm:px-6 py-3 rounded-xl font-semibold transition-all text-sm ${
                activeCategory === category
                  ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white shadow-xl scale-105"
                  : "bg-white/5 text-white/70 hover:bg-white/10 hover:text-white border border-white/10"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Services Grid with Tier Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {filteredServices.slice(0, 6).map((service, idx) => {
            const Icon = iconMap[service.icon] || Globe;
            const tiers = service.tiers;

            return (
              <div
                key={idx}
                className="bg-linear-to-br from-white/5 to-white/0 border border-white/10 rounded-2xl overflow-hidden hover:border-[#9333EA]/50 transition-all group"
              >
                {/* Card Header */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className={`w-12 h-12 bg-linear-to-r ${service.trending ? "from-green-500 to-emerald-500" : "from-[#9333EA] to-[#4F46E5]"} rounded-xl flex items-center justify-center`}
                    >
                      <Icon size={24} className="text-white" />
                    </div>
                    <div className="flex gap-2">
                      {service.popular && (
                        <span className="bg-[#9333EA]/20 border border-[#9333EA]/30 text-[#9333EA] text-xs px-2 py-1 rounded-full">
                          Popular
                        </span>
                      )}
                      {service.trending && (
                        <span className="bg-green-500/20 border border-green-500/30 text-green-400 text-xs px-2 py-1 rounded-full">
                          Trending
                        </span>
                      )}
                      {service.new && (
                        <span className="bg-blue-500/20 border border-blue-500/30 text-blue-400 text-xs px-2 py-1 rounded-full">
                          New
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="text-xl font-black text-white mb-2">
                    {service.name}
                  </h3>
                  <p className="text-white/60 text-sm mb-4">
                    {service.tagline}
                  </p>

                  {/* Tier Options */}
                  <div className="space-y-2 mb-4">
                    {Object.entries(tiers).map(([tierName, tierData]) => (
                      <div
                        key={tierName}
                        className="flex items-center justify-between p-2 bg-white/5 rounded-lg border border-white/5 hover:border-[#9333EA]/30 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <Zap size={14} className="text-[#9333EA]" />
                          <span className="text-white/70 text-xs font-medium uppercase">
                            {tierName}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="text-white font-bold text-sm">
                            £{tierData.price.toLocaleString()}
                          </div>
                          <div className="text-white/50 text-xs">
                            {tierData.timeline}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Starting Price Badge */}
                  <div className="flex items-center justify-between mb-4 p-3 bg-linear-to-r from-[#9333EA]/10 to-[#4F46E5]/10 rounded-lg border border-[#9333EA]/20">
                    <div className="text-white/70 text-sm">Starting from</div>
                    <div className="text-2xl font-black text-white">
                      £{service.startingPrice.toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Card Footer - Action Buttons */}
                <div className="p-6 pt-0 flex gap-2">
                  <button
                    onClick={() => openServiceModal(service)}
                    className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#9333EA]/50 text-white px-4 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
                  >
                    <Info size={18} />
                    <span>More Info</span>
                  </button>
                  <a
                    href="/book-consultation"
                    className="flex-1 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-3 rounded-xl font-semibold hover:scale-105 transition-all flex items-center justify-center gap-2"
                  >
                    <span>Get Started</span>
                    <ArrowRight size={18} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* View All CTA */}
        <div className="text-center">
          <a
            href="/services"
            className="inline-flex items-center gap-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#9333EA]/50 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all"
          >
            <span>View All {expandedServices.length} Services</span>
            <ArrowRight size={20} />
          </a>
        </div>
      </div>

      {/* Service Detail Modal */}
      <ServiceDetailModal
        service={selectedService}
        isOpen={isModalOpen}
        onClose={closeServiceModal}
      />
    </section>
  );
}
