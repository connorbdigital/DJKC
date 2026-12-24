// @ts-nocheck
import { PRICE_LIST, findService, gbp, basisWords } from "@/data/priceList";
import { masterServices } from "@/data/masterServices";
import { BUSINESS } from "@/data/business";

/**
 * Service + FAQ structured data (schema.org JSON-LD) for a service page.
 *
 * Built from the same files the page renders - priceList.ts for prices and
 * masterServices.ts for the description - so the structured data can never
 * quote a different price than the page does. The FAQ answers are generated
 * from the price list too: cost, contents, how to start, and working
 * worldwide in your currency. No results are claimed.
 */
/** The four buyer questions, answered from the price list itself. */
export function buildServiceFaqs(service) {
  const tierList = service.tiers
    .map((t) => `${t.name} ${gbp(t.price)} ${basisWords(t.basis)}`)
    .join("; ");
  return [
    {
      q: `How much does ${service.name} cost?`,
      a: `Our published ${service.name} prices are: ${tierList}. Prices include VAT and are set in GBP; visitors see the same prices converted into their own currency, and checkout charges that currency.`,
    },
    {
      q: `What is included in ${service.name}?`,
      a: `The ${service.tiers.length} options are ${service.tiers.map((t) => t.name).join(", ")}. Each is itemised with features and timelines on our services page, and we confirm a fixed scope and price before any work starts.`,
    },
    {
      q: `How do I start with ${service.name}?`,
      a: `Book a free 30-minute strategy call, or build your own bundle online and check out with Stripe, PayPal or bank transfer. We confirm the fixed price and timeline before work begins.`,
    },
    {
      q: `Do you work with clients outside the UK?`,
      a: `Yes. SiteBuildUp is based in the UK and serves clients worldwide. Prices are set in GBP and shown in your currency wherever you are.`,
    },
  ];
}

export default function ServiceSchema({ serviceId, url, faqOnly = false }) {
  const service = findService(serviceId);
  if (!service) return null;
  const master = masterServices.find((s) => s.id === serviceId);
  const canonicalUrl = url || `${BUSINESS.url}/services`;
  const tierList = service.tiers
    .map((t) => `${t.name} ${gbp(t.price)} ${basisWords(t.basis)}`)
    .join("; ");

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.summary || master?.description || service.name,
    url: canonicalUrl,
    serviceType: service.name,
    provider: {
      "@type": "Organization",
      name: "SiteBuildUp",
      url: BUSINESS.url,
    },
    areaServed: ["United Kingdom", "Worldwide"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: service.name,
      itemListElement: service.tiers.map((tier) => ({
        "@type": "Offer",
        name: tier.name,
        price: tier.price,
        priceCurrency: "GBP",
        availability: "https://schema.org/InStock",
        url: canonicalUrl,
      })),
    },
  };

  const faqs = buildServiceFaqs(service);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      {!faqOnly && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}
