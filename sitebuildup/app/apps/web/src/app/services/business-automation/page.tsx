// @ts-nocheck
import HeroSection from "@/components/business-automation/HeroSection";
import ServicesOverview from "@/components/business-automation/ServicesOverview";
import BenefitsSection from "@/components/business-automation/BenefitsSection";
import CaseStudiesSection from "@/components/business-automation/CaseStudiesSection";
import PackagesSection from "@/components/business-automation/PackagesSection";
import TestimonialsSection from "@/components/business-automation/TestimonialsSection";
import CtaSection from "@/components/business-automation/CtaSection";
import Footer from "@/components/Footer";
import ServicePricingSection from "@/components/Pricing/ServicePricingSection";
import { ALL_SERVICES } from "@/data/allServicesPricing";

export default function BusinessAutomationPage() {
  const bizAutoService = ALL_SERVICES.find(
    (s) => s.id === "business-automation",
  );
  const aiService = ALL_SERVICES.find((s) => s.id === "ai");

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-indigo-900 to-slate-900">
      <HeroSection />
      <ServicesOverview />
      <BenefitsSection />
      <CaseStudiesSection />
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
      <TestimonialsSection />
      <CtaSection />
      <Footer />
    </div>
  );
}

export const metadata = {
  title:
    "Business Automation Services | CRM, Workflow & AI Integration | SiteBuildUp",
  description:
    "Transform your business with intelligent automation. CRM systems, workflow optimisation, and AI integrations. From £895. Save up to 70% on manual tasks.",
  keywords:
    "business automation, CRM, workflow automation, AI integration, business process automation, UK automation services",
};
