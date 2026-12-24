// @ts-nocheck
"use client";

import React, { useState } from "react";
import {
  Brain,
  MessageCircle,
  TrendingUp,
  Zap,
  Calculator,
  CheckCircle,
  ArrowRight,
  Play,
  Star,
  Clock,
  DollarSign,
  Lightbulb,
  Workflow,
  BarChart3,
  Shield,
  Sparkles,
} from "lucide-react";
import {
  aiServices,
  caseStudies,
  packages,
  benefits,
  testimonials,
} from "./data";
import { HeroSection } from "../../../components/ai-automation/HeroSection";
import { ServicesOverview } from "../../../components/ai-automation/ServicesOverview";
import { CaseStudiesSection } from "../../../components/ai-automation/CaseStudiesSection";
import { TestimonialsSection } from "../../../components/ai-automation/TestimonialsSection";
import { CtaSection } from "../../../components/ai-automation/CtaSection";
import ServicePricingSection from "@/components/Pricing/ServicePricingSection";
import { ALL_SERVICES } from "@/data/allServicesPricing";

export default function AIAutomationPage() {
  const [selectedService, setSelectedService] = useState("chatbot");
  const aiService = ALL_SERVICES.find((s) => s.id === "ai");
  const bizAutoService = ALL_SERVICES.find(
    (s) => s.id === "business-automation",
  );
  const [selectedCalculatorOption, setSelectedCalculatorOption] =
    useState("chatbot");
  const [calculatorInputs, setCalculatorInputs] = useState({
    complexity: "basic",
    integrations: 1,
    users: "small",
    features: [],
  });

  // Interactive Pricing Calculator Data
  const calculatorOptions = {
    chatbot: {
      name: "AI Chatbot",
      basePrice: 495,
      features: [
        { name: "FAQ Automation", price: 0 },
        { name: "Lead Qualification", price: 200 },
        { name: "Appointment Booking", price: 300 },
        { name: "E-commerce Support", price: 400 },
        { name: "Multi-language Support", price: 250 },
      ],
      complexity: {
        basic: { multiplier: 1, description: "Simple Q&A bot" },
        intermediate: {
          multiplier: 1.5,
          description: "Context-aware conversations",
        },
        advanced: { multiplier: 2.2, description: "AI reasoning & learning" },
      },
      users: {
        small: {
          multiplier: 1,
          description: "Up to 1,000 conversations/month",
        },
        medium: {
          multiplier: 1.3,
          description: "Up to 10,000 conversations/month",
        },
        large: { multiplier: 1.8, description: "Unlimited conversations" },
      },
    },
    automation: {
      name: "Business Automation",
      basePrice: 1495,
      features: [
        { name: "Document Processing", price: 0 },
        { name: "Email Automation", price: 300 },
        { name: "Data Analysis", price: 500 },
        { name: "Workflow Integration", price: 600 },
        { name: "Custom AI Models", price: 1000 },
      ],
      complexity: {
        basic: { multiplier: 1, description: "Simple task automation" },
        intermediate: { multiplier: 1.4, description: "Multi-step workflows" },
        advanced: { multiplier: 2, description: "Intelligent decision making" },
      },
      users: {
        small: { multiplier: 1, description: "Up to 10 team members" },
        medium: { multiplier: 1.2, description: "Up to 50 team members" },
        large: { multiplier: 1.6, description: "Enterprise scale" },
      },
    },
  };

  // Technology Showcase
  const technologies = [
    {
      name: "OpenAI GPT-4o & Claude",
      icon: Brain,
      description: "Latest language models for intelligent conversations",
      useCase: "AI agents, chatbots, content generation, complex reasoning",
    },
    {
      name: "n8n & Zapier",
      icon: Workflow,
      description:
        "Workflow automation platforms connecting 500+ business apps",
      useCase: "CRM sync, lead routing, invoice processing, notifications",
    },
    {
      name: "Machine Learning",
      icon: TrendingUp,
      description: "Custom ML models trained on your specific data",
      useCase: "Predictive analytics, pattern recognition, forecasting",
    },
    {
      name: "Natural Language Processing",
      icon: MessageCircle,
      description: "Advanced text analysis and understanding",
      useCase: "Document processing, sentiment analysis, extraction",
    },
    {
      name: "Stripe & PostgreSQL",
      icon: Sparkles,
      description: "Payments and data infrastructure for AI products",
      useCase: "Billing automation, customer data pipelines, reporting",
    },
  ];

  // Calculate price based on selections
  const calculatePrice = () => {
    const option = calculatorOptions[selectedCalculatorOption];
    if (!option) return 0;

    let price = option.basePrice;

    // Add feature costs
    calculatorInputs.features.forEach((feature) => {
      const featureData = option.features.find((f) => f.name === feature);
      if (featureData) price += featureData.price;
    });

    // Apply multipliers
    price *= option.complexity[calculatorInputs.complexity].multiplier;
    price *= option.users[calculatorInputs.users].multiplier;

    // Add integration costs
    price += (calculatorInputs.integrations - 1) * 200;

    return Math.round(price);
  };

  const handleFeatureToggle = (feature) => {
    setCalculatorInputs((prev) => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter((f) => f !== feature)
        : [...prev.features, feature],
    }));
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20">
      <HeroSection />
      <ServicesOverview
        aiServices={aiServices}
        selectedService={selectedService}
        setSelectedService={setSelectedService}
      />



      {/* Technology Showcase */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Cutting-Edge
              <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                AI Technologies
              </span>
            </h2>
            <p className="text-lg text-white/80 max-w-2xl mx-auto">
              We leverage the latest AI technologies to deliver exceptional
              results
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {technologies.map((tech, index) => {
              const IconComponent = tech.icon;
              return (
                <div
                  key={index}
                  className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all duration-300 text-center"
                >
                  <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center mx-auto mb-4">
                    <IconComponent size={28} className="text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-3">
                    {tech.name}
                  </h3>
                  <p className="text-white/70 text-sm mb-3 leading-relaxed">
                    {tech.description}
                  </p>
                  <div className="text-[#9333EA] text-xs font-medium">
                    {tech.useCase}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {caseStudies.length > 0 && <CaseStudiesSection caseStudies={caseStudies} />} 
      {aiService && (
        <ServicePricingSection
          tiers={aiService.tiers}
          title="AI & Automation Pricing"
          subtitle="From a simple chatbot to full enterprise AI transformation — we have a package for every stage."
        />
      )}
      {bizAutoService && (
        <ServicePricingSection
          tiers={bizAutoService.tiers}
          title="Business Process Automation Pricing"
          subtitle="Eliminate repetitive tasks and free your team to focus on growth."
        />
      )}

      {testimonials.length > 0 && <TestimonialsSection testimonials={testimonials} />} 
      <CtaSection />
    </div>
  );
}
