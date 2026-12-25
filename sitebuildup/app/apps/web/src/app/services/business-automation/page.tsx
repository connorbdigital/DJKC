// @ts-nocheck
import ServiceSchema from "@/components/seo/ServiceSchema";
import HeroSection from "@/components/business-automation/HeroSection";
import ServicesOverview from "@/components/business-automation/ServicesOverview";
import BenefitsSection from "@/components/business-automation/BenefitsSection";

import PackagesSection from "@/components/business-automation/PackagesSection";

import CtaSection from "@/components/business-automation/CtaSection";
import Footer from "@/components/Footer";
import ServicePricingSection from "@/components/Pricing/ServicePricingSection";
import { ALL_SERVICES } from "@/data/allServicesPricing";
import { ProofSection } from "@/components/case-studies/ProofSection";

export default function BusinessAutomationPage() {
  const bizAutoService = ALL_SERVICES.find(
    (s) => s.id === "automation-workflows",
  );
  const aiService = ALL_SERVICES.find((s) => s.id === "ai-chatbot-integration");

  return (
    <div className="min-h-screen bg-[#050510]">
      <ServiceSchema serviceId="automation-workflows" url="https://sitebuildup.co.uk/services/business-automation" />
      <HeroSection />
      <ServicesOverview />
      <BenefitsSection />
      <ProofSection service="business automation" />
      <PackagesSection />
      {bizAutoService && (
        <ServicePricingSection
          tiers={bizAutoService.tiers}
          title="Business Automation Pricing"
          subtitle="From a single workflow to a company-wide automation platform — fixed price, no surprises."
        />
      )}
      {aiService && (
        <ServicePricingSection
          tiers={aiService.tiers}
          title="AI Integration Pricing"
          subtitle="Add intelligent AI on top of your automations — chatbots, document AI, and more."
        />
      )}
      <CtaSection />
      <Footer />
    </div>
  );
}

export const metadata = {
  title:
    "Business Automation Services | CRM, Workflow & AI Integration | SiteBuildUp",
  description:
    "Business automation for UK companies: CRM setup from £555 and workflow automation from £315, plus AI integration. Fixed prices, quoted before we start.",
  keywords:
    "business automation, CRM, workflow automation, AI integration, business process automation, UK automation services",
};
