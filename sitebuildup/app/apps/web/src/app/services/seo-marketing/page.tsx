// @ts-nocheck
"use client";
import { useState } from "react";
import PricingCalculator from "@/components/PricingCalculator";
import ServicePricingSection from "@/components/Pricing/ServicePricingSection";
import { ALL_SERVICES } from "@/data/allServicesPricing";
import HeroSection from "@/components/seo-marketing/HeroSection";
import ServicesOverview from "@/components/seo-marketing/ServicesOverview";
import RoiCalculatorSection from "@/components/seo-marketing/RoiCalculatorSection";
import SeoProcessSection from "@/components/seo-marketing/SeoProcessSection";
import TechnologyStack from "@/components/seo-marketing/TechnologyStack";
import CaseStudiesSection from "@/components/seo-marketing/CaseStudiesSection";
import CtaSection from "@/components/seo-marketing/CtaSection";
import {
  calculatorServices,
  marketingTech,
  seoProcess,
  marketingResults,
  serviceCategories,
} from "./data";

export default function SEOMarketingPage() {
  const [selectedService, setSelectedService] = useState("seo");
  const seoService = ALL_SERVICES.find((s) => s.id === "seo");

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20">
      <HeroSection />
      <ServicesOverview
        serviceCategories={serviceCategories}
        selectedService={selectedService}
        setSelectedService={setSelectedService}
      />
      <RoiCalculatorSection />
      <SeoProcessSection seoProcess={seoProcess} />
      <TechnologyStack marketingTech={marketingTech} />
      {seoService && (
        <ServicePricingSection
          tiers={seoService.tiers}
          title="SEO & Marketing Pricing"
          subtitle="Monthly plans from starter to full-service enterprise marketing. No long contracts for starter tiers."
        />
      )}
      <PricingCalculator
        services={calculatorServices}
        title="Digital Marketing Pricing Calculator"
      />
      <CaseStudiesSection marketingResults={marketingResults} />
      <CtaSection />
    </div>
  );
}
