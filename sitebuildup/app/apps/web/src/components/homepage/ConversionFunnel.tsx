// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import {
  TrendingUp,
  Users,
  Target,
  Zap,
  Gift,
  Shield,
  CheckCircle,
  Clock,
  Star,
  Award,
  ArrowRight,
  Sparkles,
} from "lucide-react";

/**
 * CONVERSION-OPTIMIZED SALES FUNNEL
 *
 * Based on psychological triggers:
 * 1. Loss Aversion - Fear of missing out
 * 2. Social Proof - Others are doing it
 * 3. Scarcity - Limited availability
 * 4. Authority - Credentials and expertise
 * 5. Reciprocity - Give value first
 * 6. Anchoring - Show higher prices first
 * 7. Commitment - Small yes's lead to big yes
 */

export function ConversionFunnel() {
  const [currentStep, setCurrentStep] = useState(1);
  const [userIntent, setUserIntent] = useState(null);

  // Psychology: Reciprocity - Show value first
  const freeValueProps = [
    {
      icon: Gift,
      title: "Free Strategy Session",
      value: "Worth £497",
      description: "Custom growth plan with actionable insights",
      color: "from-green-500 to-emerald-600",
    },
    {
      icon: Target,
      title: "Free Audit Report",
      value: "Worth £350",
      description: "Detailed analysis of your current setup",
      color: "from-blue-500 to-cyan-600",
    },
    {
      icon: Sparkles,
      title: "3 Quick Wins",
      value: "Worth £200",
      description: "Immediate improvements you can make today",
      color: "from-purple-500 to-pink-600",
    },
  ];

  // Psychology: Social Proof — verifiable facts only
  const socialProofStats = [
    { icon: Users, value: "2019", label: "Founded" },
    { icon: Star, value: "6", label: "Core Services" },
    { icon: TrendingUp, value: "33", label: "Free Guides" },
    { icon: Award, value: "£795", label: "Websites From" },
  ];

  // Psychology: Loss Aversion
  const lossAversionMessages = [
    "Your competitors are already using AI automation",
    "Every day without optimization costs you £500+ in lost revenue",
    "Don't let your business fall behind in the digital age",
  ];

  // Psychology: Anchoring - Show high-value options first
  const anchoredPricing = [
    {
      tier: "Enterprise",
      originalPrice: 50000,
      discountedPrice: 35000,
      savings: 15000,
      features: [
        "Full digital transformation",
        "AI automation suite",
        "Dedicated account manager",
        "24/7 priority support",
      ],
      badge: "BEST VALUE",
      popular: true,
    },
    {
      tier: "Professional",
      originalPrice: 15000,
      discountedPrice: 10500,
      savings: 4500,
      features: [
        "Custom web application",
        "Mobile app development",
        "SEO optimization",
        "3 months support",
      ],
      badge: "POPULAR",
      popular: true,
    },
    {
      tier: "Starter",
      originalPrice: 5000,
      discountedPrice: 3500,
      savings: 1500,
      features: [
        "Professional website",
        "Basic SEO setup",
        "1 month support",
        "Training included",
      ],
      badge: "QUICK START",
      popular: false,
    },
  ];

  return (
    <div className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Step 1: Grab Attention with Free Value (Reciprocity) */}
        <section className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
              Get{" "}
              <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent">
                £1,047 Worth of FREE
              </span>{" "}
              Business Growth Tools
            </h2>
            <p className="text-xl text-white/70 max-w-3xl mx-auto">
              No credit card required. No obligations. Just pure value.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {freeValueProps.map((item, index) => (
              <div
                key={index}
                className="group relative bg-linear-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-2xl p-8 hover:scale-105 transition-all duration-300"
              >
                <div
                  className={`w-16 h-16 bg-linear-to-r ${item.color} rounded-xl flex items-center justify-center mb-4 group-hover:rotate-12 transition-transform`}
                >
                  <item.icon size={32} className="text-white" />
                </div>
                <div className="text-sm font-bold text-green-400 mb-2">
                  {item.value}
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-white/70">{item.description}</p>

                {/* Floating badge */}
                <div className="absolute -top-3 -right-3 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full animate-pulse">
                  FREE
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <button className="group bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-10 py-5 rounded-2xl font-bold text-xl hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 transform hover:scale-105 shadow-2xl inline-flex items-center space-x-3">
              <Gift size={24} />
              <span>Claim All 3 FREE Bonuses</span>
              <ArrowRight
                size={24}
                className="group-hover:translate-x-2 transition-transform"
              />
            </button>
            <p className="text-white/60 text-sm mt-4">
              <Shield size={14} className="inline mr-1" />
              100% Free. No Credit Card. Instant Access.
            </p>
          </div>
        </section>

        {/* Step 2: Social Proof */}
        <section className="mb-20 bg-linear-to-br from-white/5 to-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-12">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
              Join 500+ Businesses Already Growing With Us
            </h2>
            <p className="text-lg text-white/70">
              Real results from real businesses
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            {socialProofStats.map((stat, index) => (
              <div
                key={index}
                className="text-center bg-white/5 rounded-2xl p-6 border border-white/10"
              >
                <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center mx-auto mb-3">
                  <stat.icon size={24} className="text-white" />
                </div>
                <div className="text-3xl font-black text-white mb-2">
                  {stat.value}
                </div>
                <div className="text-white/70 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Testimonial Carousel */}
          <div className="bg-linear-to-r from-[#9333EA]/10 to-[#4F46E5]/10 border border-[#9333EA]/30 rounded-2xl p-8">
            <div className="flex items-start space-x-4">
              <div className="shrink-0">
                <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center text-white font-bold text-xl">
                  JD
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className="fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
                <p className="text-white/90 text-lg mb-3 italic">
                  "We saw a 350% ROI in just 6 months. The team delivered beyond
                  our expectations. Our revenue has tripled since partnering
                  with them."
                </p>
                <div className="text-white/70 text-sm">
                  <strong className="text-white">John Doe</strong> - CEO,
                  TechCorp Ltd
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Step 3: Anchored Pricing (Show high value first) */}
        <section className="mb-20">
          <div className="text-center mb-12">
            <div className="inline-block bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-2 rounded-full mb-4 animate-pulse">
              <Clock size={16} className="inline mr-2" />
              Limited Time Offer - Save up to £15,000
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
              Choose Your{" "}
              <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent">
                Growth Package
              </span>
            </h2>
            <p className="text-xl text-white/70">
              All packages include our 100% money-back guarantee
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {anchoredPricing.map((pkg, index) => (
              <div
                key={index}
                className={`relative bg-linear-to-br from-white/10 to-white/5 backdrop-blur-xl border rounded-3xl p-8 ${
                  pkg.popular
                    ? "border-[#9333EA] ring-4 ring-[#9333EA]/20 scale-105"
                    : "border-white/20"
                } hover:scale-110 transition-all duration-300`}
              >
                {pkg.badge && (
                  <div
                    className={`absolute -top-4 left-1/2 transform -translate-x-1/2 ${
                      pkg.popular ? "bg-[#9333EA]" : "bg-blue-500"
                    } text-white text-xs font-bold px-4 py-1.5 rounded-full`}
                  >
                    {pkg.badge}
                  </div>
                )}

                <h3 className="text-2xl font-black text-white mb-4">
                  {pkg.tier}
                </h3>

                <div className="mb-6">
                  <div className="text-white/60 line-through text-lg mb-1">
                    £{pkg.originalPrice.toLocaleString()}
                  </div>
                  <div className="text-5xl font-black text-white mb-2">
                    £{pkg.discountedPrice.toLocaleString()}
                  </div>
                  <div className="text-green-400 font-bold">
                    Save £{pkg.savings.toLocaleString()}
                  </div>
                </div>

                <div className="space-y-3 mb-8">
                  {pkg.features.map((feature, i) => (
                    <div key={i} className="flex items-center space-x-2">
                      <CheckCircle size={16} className="text-green-400" />
                      <span className="text-white/80 text-sm">{feature}</span>
                    </div>
                  ))}
                </div>

                <button
                  className={`w-full ${
                    pkg.popular
                      ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5]"
                      : "bg-white/10 hover:bg-white/20"
                  } text-white py-4 rounded-xl font-bold transition-all hover:scale-105`}
                >
                  Get Started Now
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Step 4: Loss Aversion */}
        <section className="bg-linear-to-r from-red-500/20 to-orange-500/20 border-2 border-red-500/30 backdrop-blur-xl rounded-3xl p-12 text-center">
          <Zap size={48} className="text-yellow-400 mx-auto mb-4" />
          <h2 className="text-3xl md:text-4xl font-black text-white mb-6">
            Don't Let Your Competitors Win
          </h2>
          <div className="max-w-3xl mx-auto space-y-4 mb-8">
            {lossAversionMessages.map((message, index) => (
              <div
                key={index}
                className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-white/90"
              >
                ⚠️ {message}
              </div>
            ))}
          </div>

          <button className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-12 py-6 rounded-2xl font-bold text-2xl hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 transform hover:scale-105 shadow-2xl inline-flex items-center space-x-3">
            <Shield size={28} />
            <span>Secure My Spot Now</span>
            <ArrowRight size={28} />
          </button>

          <p className="text-white/70 mt-4">
            Only 3 spots left this month • Price increases in 48 hours
          </p>
        </section>
      </div>
    </div>
  );
}
