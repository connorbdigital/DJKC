// @ts-nocheck
import PricingCalculator from "@/components/PricingCalculator";
import { HeroSection } from "@/components/website-design/HeroSection";
import { PackagesSection } from "@/components/website-design/PackagesSection";
import { ProcessSection } from "@/components/website-design/ProcessSection";
import { TechnologySection } from "@/components/website-design/TechnologySection";
import { CaseStudiesSection } from "@/components/website-design/CaseStudiesSection";
import { TestimonialsSection } from "@/components/website-design/TestimonialsSection";
import { CtaSection } from "@/components/website-design/CtaSection";
import ServicePricingSection from "@/components/Pricing/ServicePricingSection";
import { ALL_SERVICES } from "@/data/allServicesPricing";
import {
  metadata,
  packages,
  calculatorServices,
  technologies,
  caseStudies,
  testimonials,
  process,
} from "./data";

export { metadata };

export default function WebsiteDesignPage() {
  const webService = ALL_SERVICES.find((s) => s.id === "web");
  const wordpressService = ALL_SERVICES.find((s) => s.id === "wordpress");

  // Structured Data for SEO
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Professional Website Design & Development",
    description:
      "Professional website design and development services that convert visitors into customers. Mobile-responsive, SEO-optimized websites starting from £795.",
    provider: {
      "@type": "Organization",
      name: "SiteBuildUp",
      url: "https://sitebuildup.co.uk",
    },
    serviceType: "Website Design & Development",
    areaServed: [
      { "@type": "Country", name: "United Kingdom" },
      { "@type": "Country", name: "United States" },
      { "@type": "Country", name: "Australia" },
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Website Design Packages",
      itemListElement: webService
        ? webService.tiers.map((t) => ({
            "@type": "Offer",
            name: t.name,
            price: t.price,
            priceCurrency: "GBP",
            availability: "https://schema.org/InStock",
          }))
        : [],
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: "127",
      bestRating: "5",
    },
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20">
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <HeroSection />
      <PackagesSection packages={packages} />
      {webService && (
        <ServicePricingSection
          tiers={webService.tiers}
          title="Website Design Pricing"
          subtitle="Clear, fixed pricing for every business size — from starter sites to enterprise platforms."
        />
      )}
      {wordpressService && (
        <ServicePricingSection
          tiers={wordpressService.tiers}
          title="WordPress Development Pricing"
          subtitle="Custom WordPress sites you can manage yourself."
        />
      )}
      <ProcessSection process={process} />
      <TechnologySection technologies={technologies} />
      <PricingCalculator
        services={calculatorServices}
        title="Website Design Pricing Calculator"
      />
      <CaseStudiesSection caseStudies={caseStudies} />
      <TestimonialsSection testimonials={testimonials} />
      <CtaSection />
    </div>
  );
}
