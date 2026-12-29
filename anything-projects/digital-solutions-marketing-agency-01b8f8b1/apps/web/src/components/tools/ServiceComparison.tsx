// @ts-nocheck
"use client";
import { useState } from "react";
import { Check, X, HelpCircle, ArrowRight, Sparkles } from "lucide-react";

export default function ServiceComparison() {
  const [selectedCategory, setSelectedCategory] = useState("websites");

  const comparisons = {
    websites: {
      title: "Website Development",
      tiers: [
        {
          name: "Starter",
          price: 995,
          best: "Small Businesses",
          features: [
            { name: "5-page website", included: true },
            { name: "Mobile responsive", included: true },
            { name: "Basic SEO", included: true },
            { name: "Contact form", included: true },
            { name: "3 months support", included: true },
            { name: "E-commerce", included: false },
            { name: "Blog system", included: false },
            { name: "Advanced animations", included: false },
            { name: "CMS training", included: false },
          ],
        },
        {
          name: "Professional",
          price: 2495,
          best: "Growing Businesses",
          popular: true,
          features: [
            { name: "15-page website", included: true },
            { name: "Mobile responsive", included: true },
            { name: "Advanced SEO", included: true },
            { name: "Multiple contact forms", included: true },
            { name: "6 months support", included: true },
            { name: "E-commerce (up to 50 products)", included: true },
            { name: "Blog system", included: true },
            { name: "Advanced animations", included: true },
            { name: "CMS training", included: true },
          ],
        },
        {
          name: "Enterprise",
          price: 5995,
          best: "Large Organizations",
          features: [
            { name: "Unlimited pages", included: true },
            { name: "Mobile responsive", included: true },
            { name: "Premium SEO + Content", included: true },
            { name: "Custom forms & workflows", included: true },
            { name: "12 months support", included: true },
            { name: "E-commerce (unlimited)", included: true },
            { name: "Blog + Multi-author", included: true },
            { name: "Custom animations", included: true },
            { name: "Dedicated training", included: true },
          ],
        },
      ],
    },
    mobileApps: {
      title: "Mobile App Development",
      tiers: [
        {
          name: "Starter",
          price: 6995,
          best: "Simple Apps",
          features: [
            { name: "iOS OR Android", included: true },
            { name: "5 key features", included: true },
            { name: "Push notifications", included: true },
            { name: "Basic analytics", included: true },
            { name: "6 months support", included: true },
            { name: "Both platforms", included: false },
            { name: "In-app payments", included: false },
            { name: "Offline mode", included: false },
          ],
        },
        {
          name: "Professional",
          price: 14995,
          best: "Full-Featured Apps",
          popular: true,
          features: [
            { name: "iOS AND Android", included: true },
            { name: "15 key features", included: true },
            { name: "Push notifications", included: true },
            { name: "Advanced analytics", included: true },
            { name: "12 months support", included: true },
            { name: "Both platforms", included: true },
            { name: "In-app payments", included: true },
            { name: "Offline mode", included: true },
          ],
        },
        {
          name: "Enterprise",
          price: 29995,
          best: "Complex Apps",
          features: [
            { name: "iOS, Android, Web", included: true },
            { name: "Unlimited features", included: true },
            { name: "Advanced push + deep links", included: true },
            { name: "Custom analytics dashboard", included: true },
            { name: "24 months support", included: true },
            { name: "All platforms", included: true },
            { name: "Payment + subscriptions", included: true },
            { name: "Full offline functionality", included: true },
          ],
        },
      ],
    },
    automation: {
      title: "AI & Business Automation",
      tiers: [
        {
          name: "Starter",
          price: 2995,
          best: "Basic Automation",
          features: [
            { name: "1 automation workflow", included: true },
            { name: "Email automation", included: true },
            { name: "Basic chatbot", included: true },
            { name: "Simple integrations (2)", included: true },
            { name: "3 months support", included: true },
            { name: "Advanced AI", included: false },
            { name: "Multi-channel chatbot", included: false },
          ],
        },
        {
          name: "Professional",
          price: 6995,
          best: "Advanced Automation",
          popular: true,
          features: [
            { name: "5 automation workflows", included: true },
            { name: "Email + SMS automation", included: true },
            { name: "AI chatbot with NLP", included: true },
            { name: "Complex integrations (5)", included: true },
            { name: "6 months support", included: true },
            { name: "Advanced AI models", included: true },
            { name: "Multi-channel chatbot", included: true },
          ],
        },
        {
          name: "Enterprise",
          price: 14995,
          best: "Complete Automation",
          features: [
            { name: "Unlimited workflows", included: true },
            { name: "Omnichannel automation", included: true },
            { name: "Custom AI training", included: true },
            { name: "Unlimited integrations", included: true },
            { name: "12 months support", included: true },
            { name: "Custom AI models", included: true },
            { name: "White-label solutions", included: true },
          ],
        },
      ],
    },
  };

  const current = comparisons[selectedCategory];

  return (
    <div className="bg-linear-to-br from-[#0a0a1e] to-[#1a1a3e] border border-white/10 rounded-3xl p-6 sm:p-8 md:p-10">
      <div className="text-center mb-8">
        <h2 className="text-3xl sm:text-4xl font-black text-white mb-3">
          Compare Our{" "}
          <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent">
            Service Tiers
          </span>
        </h2>
        <p className="text-white/70 text-lg">
          Find the perfect package for your needs
        </p>
      </div>

      {/* Category Selector */}
      <div className="flex flex-wrap justify-center gap-3 mb-8">
        {Object.entries(comparisons).map(([key, comp]) => (
          <button
            key={key}
            onClick={() => setSelectedCategory(key)}
            className={`px-6 py-3 rounded-xl font-semibold transition-all ${
              selectedCategory === key
                ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white shadow-xl"
                : "bg-white/5 text-white/70 hover:bg-white/10 border border-white/10"
            }`}
          >
            {comp.title}
          </button>
        ))}
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          <div className="grid grid-cols-4 gap-4">
            {/* Header Column */}
            <div className="space-y-4">
              <div className="h-32"></div>
              {current.tiers[0].features.map((feature, idx) => (
                <div
                  key={idx}
                  className="h-12 flex items-center text-white/90 font-medium text-sm"
                >
                  {feature.name}
                </div>
              ))}
              <div className="h-16"></div>
            </div>

            {/* Tier Columns */}
            {current.tiers.map((tier, tierIdx) => (
              <div
                key={tierIdx}
                className={`rounded-2xl ${
                  tier.popular
                    ? "bg-linear-to-br from-[#9333EA]/20 to-[#4F46E5]/20 border-2 border-[#9333EA]/50"
                    : "bg-white/5 border border-white/10"
                } p-4 space-y-4`}
              >
                {/* Tier Header */}
                <div className="text-center h-32 flex flex-col justify-center">
                  {tier.popular && (
                    <div className="inline-flex items-center gap-1 bg-[#9333EA] text-white text-xs px-3 py-1 rounded-full mb-2 mx-auto">
                      <Sparkles size={12} />
                      <span>Most Popular</span>
                    </div>
                  )}
                  <h3 className="text-xl font-black text-white mb-1">
                    {tier.name}
                  </h3>
                  <div className="text-3xl font-black text-white mb-1">
                    £{tier.price.toLocaleString()}
                  </div>
                  <p className="text-white/60 text-xs">{tier.best}</p>
                </div>

                {/* Features */}
                {tier.features.map((feature, idx) => (
                  <div
                    key={idx}
                    className="h-12 flex items-center justify-center"
                  >
                    {feature.included ? (
                      <Check size={24} className="text-green-400" />
                    ) : (
                      <X size={24} className="text-red-400/50" />
                    )}
                  </div>
                ))}

                {/* CTA */}
                <div className="h-16 flex items-center">
                  <a
                    href="/book-consultation"
                    className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold transition-all ${
                      tier.popular
                        ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white hover:scale-105 shadow-xl"
                        : "bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    <span className="text-sm">Get Started</span>
                    <ArrowRight size={16} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Help Text */}
      <div className="mt-8 bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 flex items-start gap-3">
        <HelpCircle size={20} className="text-blue-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-white/90 text-sm">
            <strong className="text-white">
              Not sure which tier is right for you?
            </strong>{" "}
            Book a free consultation and we'll help you choose the perfect
            package based on your specific needs and budget.
          </p>
        </div>
      </div>
    </div>
  );
}
