// @ts-nocheck
"use client";
import { useState } from "react";
import {
  Globe,
  Smartphone,
  Bot,
  TrendingUp,
  ShoppingCart,
  Search,
  ChevronDown,
  Check,
  ArrowRight,
  Sparkles,
  CreditCard,
} from "lucide-react";
import { basisWords, findService, fromLabel, gbp } from "@/data/priceList";

export default function ExpandableServicesSection() {
  const [expandedService, setExpandedService] = useState(null);

  /* A view of the one price list (`data/priceList.ts`), which is what /services
     renders. These six cards used to carry their own numbers — an app "from
     £7,997" that /services sells from £1,595, AI "from £4,997" that starts at
     £395 — and a percentage result per card that nobody could evidence. The
     prices come from the list now, and the invented results are gone. */
  const cards = [
    {
      id: "web-development",
      icon: Globe,
      title: "Website Design & Development",
      shortDescription: "Custom websites that convert visitors into customers",
      gradient: "from-[#9333EA] to-[#4F46E5]",
      features: [
        "Bespoke responsive design",
        "Lightning-fast performance",
        "SEO-optimised structure",
        "CMS integration",
        "E-commerce ready",
        "Analytics setup",
      ],
    },
    {
      id: "mobile-app-development",
      icon: Smartphone,
      title: "Mobile App Development",
      shortDescription: "Native iOS & Android apps that users love",
      gradient: "from-[#06B6D4] to-[#8B5CF6]",
      features: [
        "Native iOS & Android",
        "Cross-platform development",
        "Push notifications",
        "In-app payments",
        "Offline functionality",
        "App Store submission",
      ],
    },
    {
      id: "ai-chatbot-integration",
      icon: Bot,
      title: "AI Automation & Integration",
      shortDescription: "Intelligent automation that saves time and money",
      gradient: "from-[#8B5CF6] to-[#EC4899]",
      features: [
        "Custom AI chatbots",
        "Process automation",
        "Data analysis tools",
        "Integration with existing systems",
        "Training & support",
        "Ongoing optimisation",
      ],
    },
    {
      id: "seo-marketing",
      icon: Search,
      title: "SEO & Digital Marketing",
      shortDescription: "Get found by customers actively searching for you",
      gradient: "from-[#10B981] to-[#06B6D4]",
      features: [
        "Technical SEO audit",
        "Keyword research & strategy",
        "On-page optimisation",
        "Link building",
        "Content marketing",
        "Monthly reporting",
      ],
    },
    {
      id: "ecommerce-development",
      icon: ShoppingCart,
      title: "E-commerce Solutions",
      shortDescription: "Online stores that maximise sales and revenue",
      gradient: "from-[#F59E0B] to-[#EF4444]",
      features: [
        "Shopify or WooCommerce",
        "Payment gateway integration",
        "Inventory management",
        "Shipping integration",
        "Marketing automation",
        "Analytics & reporting",
      ],
    },
    {
      id: "automation-workflows",
      icon: TrendingUp,
      title: "Business Automation",
      shortDescription: "Streamline operations and boost productivity",
      gradient: "from-[#3B82F6] to-[#8B5CF6]",
      features: [
        "Workflow automation",
        "CRM integration",
        "Email marketing automation",
        "Reporting dashboards",
        "API integrations",
        "Custom tools",
      ],
    },
  ].map((card) => {
    const service = findService(card.id)!;
    return {
      ...card,
      pricing: fromLabel(card.id),
      tierNote: `${service.tiers.length} packages`,
      packages: service.tiers.slice(0, 3).map((tier) => ({
        name: tier.name,
        price: gbp(tier.price),
        timeline: basisWords(tier.basis),
      })),
    };
  });

  const services = cards;

  return (
    <section className="relative py-16 sm:py-24 px-4 sm:px-6 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-linear-to-b from-[#1a1a2e] via-[#0F0F23] to-[#1a1a2e]">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJtIDYwIDAgTCAwIDAgMCA2MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTMzM0VBIiBzdHJva2Utd2lkdGg9IjAuNSIgb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 bg-[#9333EA]/10 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-4">
            <Sparkles className="w-4 h-4 text-[#9333EA]" />
            <span className="text-[#9333EA] font-semibold text-sm">
              Comprehensive Digital Solutions
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Our{" "}
            <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent">
              Premium Services
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-white/70 max-w-3xl mx-auto">
            Click any service to explore packages, features, and pricing
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => {
            const isExpanded = expandedService === service.id;
            const Icon = service.icon;

            return (
              <div
                key={service.id}
                className={`relative bg-linear-to-br from-[#1a1a3e] to-[#262654] border border-white/10 rounded-2xl overflow-hidden transition-all duration-300 ${
                  isExpanded ? "md:col-span-2 lg:col-span-3" : ""
                }`}
              >
                {/* Card Header - Always Visible */}
                <button
                  onClick={() =>
                    setExpandedService(isExpanded ? null : service.id)
                  }
                  className="w-full text-left p-6 sm:p-8 hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div
                        className={`inline-flex bg-linear-to-r ${service.gradient} p-3 rounded-xl mb-4`}
                      >
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
                        {service.title}
                      </h3>
                      <p className="text-white/70 mb-3">
                        {service.shortDescription}
                      </p>
                      <div className="flex items-center gap-4">
                        <span className="text-[#06B6D4] font-bold text-lg">
                          {service.pricing}
                        </span>
                        <span className="text-white/50 text-sm">
                          {service.tierNote}
                        </span>
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-6 h-6 text-white/70 shrink-0 transition-transform duration-300 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </button>

                {/* Expanded Content */}
                {isExpanded && (
                  <div className="px-6 sm:px-8 pb-8 border-t border-white/10">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
                      {/* Features */}
                      <div>
                        <h4 className="text-white font-bold text-lg mb-4">
                          What's Included
                        </h4>
                        <ul className="space-y-3">
                          {service.features.map((feature, index) => (
                            <li key={index} className="flex items-start gap-2">
                              <Check className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                              <span className="text-white/80">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Packages */}
                      <div className="lg:col-span-2">
                        <h4 className="text-white font-bold text-lg mb-4">
                          Pricing Packages
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          {service.packages.map((pkg, index) => (
                            <div
                              key={index}
                              className="bg-white/5 border border-white/10 rounded-xl p-6 hover:border-[#9333EA]/50 transition-colors"
                            >
                              <div className="text-center">
                                <h5 className="text-white font-bold text-lg mb-2">
                                  {pkg.name}
                                </h5>
                                <div className="text-3xl font-black text-white mb-1">
                                  {pkg.price}
                                </div>
                                <div className="text-white/60 text-sm mb-4">
                                  {pkg.timeline}
                                </div>
                                <div className="space-y-2">
                                  <a
                                    href="/book-consultation"
                                    className={`inline-flex items-center justify-center gap-2 bg-linear-to-r ${service.gradient} text-white px-6 py-3 rounded-lg font-bold text-sm hover:scale-105 transition-transform w-full`}
                                  >
                                    Get Started
                                    <ArrowRight className="w-4 h-4" />
                                  </a>
                                  <a
                                    href="/services"
                                    className="inline-flex items-center justify-center gap-2 bg-white/10 border border-white/20 text-white px-6 py-3 rounded-lg font-bold text-sm hover:bg-white/20 transition-colors w-full"
                                  >
                                    <CreditCard className="w-4 h-4" />
                                    Pay Now
                                  </a>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* CTA */}
                        <div className="mt-6 bg-linear-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-xl p-6">
                          <p className="text-white/90 text-center">
                            <span className="font-bold">
                              Not sure which package?
                            </span>{" "}
                            Book a free consultation and we'll create a custom
                            proposal for your needs.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
