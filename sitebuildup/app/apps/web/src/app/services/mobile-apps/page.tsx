// @ts-nocheck
"use client";
import ServiceSchema from "@/components/seo/ServiceSchema";
import PageTopImage from "@/components/PageTopImage";


import PricingCalculator from "@/components/PricingCalculator";
import ServicePricingSection from "@/components/Pricing/ServicePricingSection";
import { ALL_SERVICES } from "@/data/allServicesPricing";
import {
  calculatorServices,
  technologies,
  appDemos,
  developmentProcess,
} from "./data";

import HeroSection from "@/components/mobile-apps/HeroSection";
import AppDemosSection from "@/components/mobile-apps/AppDemosSection";
import PlatformStrategySection from "@/components/mobile-apps/PlatformStrategySection";
import DevelopmentProcessSection from "@/components/mobile-apps/DevelopmentProcessSection";
import TechnologyShowcaseSection from "@/components/mobile-apps/TechnologyShowcaseSection";


import CtaSection from "@/components/mobile-apps/CtaSection";
import { ProofSection } from "@/components/case-studies/ProofSection";

export default function MobileAppsPage() {
  const mobileService = ALL_SERVICES.find((s) => s.id === "mobile-app-development");
  const pwaService = ALL_SERVICES.find((s) => s.id === "pwa");

  return (
    <div className="min-h-screen bg-[#050510] pt-20">
      <div className="mx-auto w-full max-w-6xl px-5 pt-4 sm:px-8">
        <PageTopImage src="/images/top-apps.jpg" alt="Smartphones showing mobile app designs" />
      </div>
      <ServiceSchema serviceId="mobile-app-development" url="https://sitebuildup.co.uk/services/mobile-apps" />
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
      <ProofSection service="app development" />
      <CtaSection />
    </div>
  );
}
