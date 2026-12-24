// @ts-nocheck
import HeroSection from "@/components/business-automation/HeroSection";
import ServicesOverview from "@/components/business-automation/ServicesOverview";
import CtaSection from "@/components/business-automation/CtaSection";
import Footer from "@/components/Footer";
import ServicePricingSection from "@/components/Pricing/ServicePricingSection";
import { ALL_SERVICES } from "@/data/allServicesPricing";

export default function BusinessAutomationPage() {
  const automationPricing = ["crm-setup", "automation-workflows", "booking-system-integration"]
    .map((id) => ALL_SERVICES.find((service) => service.id === id))
    .filter(Boolean);
  const aiService = ALL_SERVICES.find((s) => s.id === "ai");

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-indigo-900 to-slate-900">
      <HeroSection />
      <ServicesOverview />
      {automationPricing.map((service) => (
        <ServicePricingSection
          key={service.id}
          tiers={service.tiers}
          title={`${service.name} Pricing`}
          subtitle="Catalogue pricing shown here; final scope is confirmed in a written proposal."
        />
      ))}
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
    "Business automation, CRM and workflow integration services tailored to your processes. See catalogue pricing and request a written project proposal.",
  keywords:
    "business automation, CRM, workflow automation, AI integration, business process automation, UK automation services",
};
