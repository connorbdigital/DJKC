// @ts-nocheck
"use client";
import { useState } from "react";
import {
  ShoppingCart,
  CheckCircle,
  Star,
  TrendingUp,
  CreditCard,
  Package,
  Users,
  BarChart3,
  Shield,
  Smartphone,
  Globe,
  Zap,
} from "lucide-react";
import ServicePricingSection from "@/components/Pricing/ServicePricingSection";
import { ALL_SERVICES, formatPrice } from "@/data/allServicesPricing";

export default function EcommercePage() {
  const ecomService = ALL_SERVICES.find((s) => s.id === "ecommerce");

  const features = [
    {
      icon: ShoppingCart,
      title: "Complete Store Setup",
      description:
        "Full e-commerce platform setup with product catalogs, shopping cart, and checkout flow",
    },
    {
      icon: CreditCard,
      title: "Secure Payment Processing",
      description:
        "Integrate Stripe, PayPal, and other payment gateways with PCI compliance",
    },
    {
      icon: Package,
      title: "Inventory Management",
      description:
        "Real-time stock tracking, automated reordering, and supplier integration",
    },
    {
      icon: BarChart3,
      title: "Sales Analytics",
      description:
        "Comprehensive reporting and analytics to track sales, customers, and performance",
    },
    {
      icon: Shield,
      title: "Security & Compliance",
      description:
        "SSL certificates, GDPR compliance, and secure customer data handling",
    },
    {
      icon: Smartphone,
      title: "Mobile Optimization",
      description:
        "Responsive design optimized for mobile shopping and app-like experience",
    },
  ];

  const caseStudies = [];

  const packages = (ecomService?.tiers ?? []).map((tier) => ({
    name: tier.name,
    price: formatPrice(tier.price, tier.priceNote),
    timeline: tier.timeline,
    description: "Scope and delivery schedule confirmed in a written proposal.",
    features: tier.features,
    popular: tier.badge === "Most Popular",
  }));

  const testimonials = [];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20">
      {/* Hero Section */}
      <section className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/5 to-[#4F46E5]/5 pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-12">
            <div className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
              <ShoppingCart size={16} className="text-[#9333EA]" />
              <span className="text-white/80 text-sm">
                E-commerce Solutions
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
              Powerful E-commerce
              <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                That Sells 24/7
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto mb-8">
              Transform your business with a professional e-commerce platform
              that converts browsers into buyers. Complete online stores with
              payment processing, inventory management, and sales optimization.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() =>
                  document
                    .querySelector("#packages")
                    .scrollIntoView({ behavior: "smooth" })
                }
                className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 transform hover:scale-105"
              >
                View E-commerce Packages
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* Key Features */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Complete E-commerce
              <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                Platform Features
              </span>
            </h2>
            <p className="text-lg text-white/80 max-w-2xl mx-auto">
              Everything you need to sell online successfully, from setup to
              scaling
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all duration-300 transform hover:scale-105"
                >
                  <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center mb-4">
                    <Icon size={24} className="text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-white/70">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Detailed Case Studies */}
      {caseStudies.length > 0 && <section id="case-studies" className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              E-commerce Success
              <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                Stories & Results
              </span>
            </h2>
            <p className="text-lg text-white/80 max-w-2xl mx-auto">
              Real businesses, real results. See how our e-commerce solutions
              have transformed online sales.
            </p>
          </div>

          <div className="space-y-16">
            {caseStudies.map((study, index) => (
              <div
                key={index}
                className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl overflow-hidden"
              >
                <div
                  className={`grid lg:grid-cols-2 gap-0 ${index % 2 === 1 ? "lg:grid-flow-col-dense" : ""}`}
                >
                  <div className={`${index % 2 === 1 ? "lg:col-start-2" : ""}`}>
                    <img
                      src={study.image}
                      alt={study.client}
                      className="w-full h-64 lg:h-full object-cover"
                    />
                  </div>
                  <div
                    className={`p-8 ${index % 2 === 1 ? "lg:col-start-1" : ""}`}
                  >
                    <div className="flex items-center space-x-2 mb-4">
                      <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-3 py-1 rounded-full text-sm font-semibold">
                        {study.industry}
                      </span>
                      <span className="text-white/60 text-sm">
                        {study.timeline}
                      </span>
                    </div>

                    <h3 className="text-2xl font-bold text-white mb-4">
                      {study.client}
                    </h3>

                    {/* Key Metrics */}
                    <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-white/5 rounded-lg">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-[#9333EA]">
                          {study.metrics.revenue}
                        </div>
                        <div className="text-white/60 text-sm">Revenue</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-[#9333EA]">
                          {study.metrics.customers}
                        </div>
                        <div className="text-white/60 text-sm">Customers</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-[#9333EA]">
                          {study.metrics.roi}
                        </div>
                        <div className="text-white/60 text-sm">ROI</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-[#9333EA]">
                          {study.metrics.conversionRate}
                        </div>
                        <div className="text-white/60 text-sm">Conversion</div>
                      </div>
                    </div>

                    <div className="space-y-4 mb-6">
                      <div>
                        <h4 className="text-lg font-semibold text-white mb-2">
                          Challenge:
                        </h4>
                        <p className="text-white/80">{study.challenge}</p>
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold text-white mb-2">
                          Solution:
                        </h4>
                        <p className="text-white/80">{study.solution}</p>
                      </div>
                    </div>

                    <div className="mb-6">
                      <h4 className="text-lg font-semibold text-white mb-3">
                        Results Achieved:
                      </h4>
                      <div className="space-y-2">
                        {study.results.map((result, i) => (
                          <div key={i} className="flex items-center space-x-2">
                            <TrendingUp
                              size={16}
                              className="text-green-400 shrink-0"
                            />
                            <span className="text-white/80 text-sm">
                              {result}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <blockquote className="border-l-4 border-[#9333EA] pl-4 italic text-white/80 mb-3">
                      "{study.testimonial}"
                    </blockquote>
                    <cite className="text-[#9333EA] font-medium">
                      — {study.author}
                    </cite>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>}

      {/* E-commerce Packages */}
      <section id="packages" className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              E-commerce
              <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                Packages & Pricing
              </span>
            </h2>
            <p className="text-lg text-white/80 max-w-2xl mx-auto">
              Choose the perfect e-commerce solution for your business size and
              requirements
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {packages.map((pkg, index) => (
              <div
                key={index}
                className={`backdrop-blur-xl bg-white/10 border rounded-2xl p-8 transition-all duration-300 transform hover:scale-105 relative ${
                  pkg.popular
                    ? "border-[#9333EA] shadow-2xl shadow-[#9333EA]/20"
                    : "border-white/20 hover:bg-white/20"
                }`}
              >
                {pkg.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-2 rounded-full text-sm font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-white mb-2">
                    {pkg.name}
                  </h3>
                  <div className="text-4xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent mb-2">
                    {pkg.price}
                  </div>
                  <div className="text-white/60 text-sm">{pkg.timeline}</div>
                </div>

                <p className="text-white/80 text-center mb-6">
                  {pkg.description}
                </p>

                <ul className="space-y-3 mb-8">
                  {pkg.features.map((feature, i) => (
                    <li key={i} className="flex items-center space-x-3">
                      <CheckCircle
                        size={16}
                        className="text-green-400 shrink-0"
                      />
                      <span className="text-white/80 text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  className={`w-full py-4 rounded-lg font-semibold transition-all duration-200 ${
                    pkg.popular
                      ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white hover:from-[#7C3AED] hover:to-[#3730A3]"
                      : "backdrop-blur-xl bg-white/10 border border-white/20 text-white hover:bg-white/20"
                  }`}
                >
                  Get Started
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Our E-commerce */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Why Choose Our
              <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                E-commerce Solutions?
              </span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap size={32} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">
                Fast Performance
              </h3>
              <p className="text-white/70">
                Lightning-fast loading speeds that keep customers engaged and
                improve conversion rates
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield size={32} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">
                Secure & Compliant
              </h3>
              <p className="text-white/70">
                PCI DSS compliant with SSL encryption and GDPR compliance for
                customer data protection
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp size={32} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">
                Growth Focused
              </h3>
              <p className="text-white/70">
                Built to scale with your business, from startup to
                enterprise-level requirements
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Client Testimonials */}
      {testimonials.length > 0 && <section className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              What E-commerce
              <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                {" "}
                Clients Say
              </span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6"
              >
                <div className="flex items-center space-x-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className="text-yellow-400 fill-current"
                    />
                  ))}
                </div>
                <blockquote className="text-white/80 mb-4 italic">
                  "{testimonial.text}"
                </blockquote>
                <div>
                  <div className="font-semibold text-white">
                    {testimonial.author}
                  </div>
                  <div className="text-white/60 text-sm">
                    {testimonial.company}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>}

      {/* CTA Section */}
      {ecomService && (
        <ServicePricingSection
          tiers={ecomService.tiers}
          title="E-Commerce Store Pricing"
          subtitle="From your first 50 products to a full multi-vendor marketplace. Every tier is fixed price."
        />
      )}

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 sm:p-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Ready to Launch
              <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                Your Online Store?
              </span>
            </h2>
            <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
              Join hundreds of successful businesses selling online with our
              proven e-commerce solutions.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200">
                Start Your E-commerce Journey
              </button>
              <button className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-8 py-4 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200">
                Schedule E-commerce Consultation
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
