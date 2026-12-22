// @ts-nocheck
"use client";

import PricingCalculator from "@/components/PricingCalculator";
import ServicePricingSection from "@/components/Pricing/ServicePricingSection";
import { ALL_SERVICES } from "@/data/allServicesPricing";
import {
  calculatorServices,
  technologies,
  appDemos,
  developmentProcess,
  caseStudies,
  testimonials,
} from "./data";

import HeroSection from "@/components/mobile-apps/HeroSection";
import AppDemosSection from "@/components/mobile-apps/AppDemosSection";
import PlatformStrategySection from "@/components/mobile-apps/PlatformStrategySection";
import DevelopmentProcessSection from "@/components/mobile-apps/DevelopmentProcessSection";
import TechnologyShowcaseSection from "@/components/mobile-apps/TechnologyShowcaseSection";
import CaseStudiesSection from "@/components/mobile-apps/CaseStudiesSection";
import TestimonialsSection from "@/components/mobile-apps/TestimonialsSection";
import CtaSection from "@/components/mobile-apps/CtaSection";

export default function MobileAppsPage() {
  const mobileService = ALL_SERVICES.find((s) => s.id === "mobile");
  const pwaService = ALL_SERVICES.find((s) => s.id === "pwa");

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20">
      <HeroSection />
      <AppDemosSection appDemos={appDemos} />
      <PlatformStrategySection />
      <DevelopmentProcessSection developmentProcess={developmentProcess} />
      <TechnologyShowcaseSection technologies={technologies} />
      {mobileService && (
        <ServicePricingSection
          tiers={mobileService.tiers}
          title="Mobile App Development Pricing"
          subtitle="iOS & Android apps from starter to enterprise-scale platforms."
        />
      )}
      {pwaService && (
        <ServicePricingSection
          tiers={pwaService.tiers}
          title="Progressive Web App (PWA) Pricing"
          subtitle="App-like experience without the app store — from £3,495."
        />
      )}
      <section id="pricing-calculator">
        <PricingCalculator
          services={calculatorServices}
          title="Mobile App Pricing Calculator"
        />
      </section>
      <CaseStudiesSection caseStudies={caseStudies} />
      <TestimonialsSection testimonials={testimonials} />
      <CtaSection />
    </div>
  );
}
