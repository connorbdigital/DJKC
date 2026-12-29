// @ts-nocheck
"use client";
import ServicePricingSection from "@/components/Pricing/ServicePricingSection";
import { ALL_SERVICES } from "@/data/allServicesPricing";
import HeroSection from "@/components/seo-marketing/HeroSection";
import SeoProcessSection from "@/components/seo-marketing/SeoProcessSection";
import TechnologyStack from "@/components/seo-marketing/TechnologyStack";
import CtaSection from "@/components/seo-marketing/CtaSection";
import {
  marketingTech,
  seoProcess,
} from "./data";

export default function SEOMarketingPage() {
  const seoService = ALL_SERVICES.find((s) => s.id === "seo");

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20">
      <HeroSection />
      <SeoProcessSection seoProcess={seoProcess} />
      <TechnologyStack marketingTech={marketingTech} />
      {seoService && (
        <ServicePricingSection
          tiers={seoService.tiers}
          title="SEO & Marketing Pricing"
          subtitle="Current catalogue price and included service features. Your reporting cadence and scope are confirmed in the proposal."
        />
      )}
      <CtaSection />
    </div>
  );
}
