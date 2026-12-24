// @ts-nocheck
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ServiceSchema, { buildServiceFaqs } from "@/components/seo/ServiceSchema";
import { findService, gbp, basisWords } from "@/data/priceList";
import { masterServices } from "@/data/masterServices";
import { ALL_SERVICES } from "@/data/allServicesPricing";
import { BUSINESS } from "@/data/business";
import { CheckCircle, ArrowRight, Calendar } from "lucide-react";

/**
 * Shared detail page for the services that have published tiers but no
 * bespoke page yet. Everything rendered here - heading copy, tier names,
 * prices, features, FAQs, structured data - comes from priceList.ts and
 * masterServices.ts (the same files /services and the Bundle Builder
 * read), so this page can never quote a price the catalogue disagrees
 * with. No outcomes are claimed; what is promised is a fixed scope and
 * price, confirmed before work starts.
 */
export default function ServiceLanding({ serviceId, path }) {
  const service = findService(serviceId);
  const master = masterServices.find((s) => s.id === serviceId);
  if (!service) return null;

  const faqs = buildServiceFaqs(service);
  const related = ALL_SERVICES.filter((s) => s.id !== serviceId).slice(0, 6);
  const url = `${BUSINESS.url}${path}`;

  return (
    <div className="min-h-screen bg-[#050510]">
      <Header />
      <ServiceSchema serviceId={serviceId} url={url} />
      <main className="pt-32 pb-24 px-4">
        <div className="max-w-5xl mx-auto">
          <p className="text-[#9333EA] text-xs font-bold tracking-[0.2em] uppercase mb-4 text-center">
            {service.category}
          </p>
          <h1 className="text-4xl sm:text-5xl font-black text-white text-center mb-6">
            {master?.title || service.name}
          </h1>
          <p className="text-white/60 text-lg text-center max-w-3xl mx-auto mb-10">
            {master?.detailedDescription || service.summary}
          </p>

          {/* Published tiers, straight from the price list */}
          <div className="grid md:grid-cols-2 gap-6 mb-16">
            {service.tiers.map((tier, index) => {
              const masterTier = master?.tiers?.[index];
              return (
                <div
                  key={tier.name}
                  className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-[#9333EA]/40 transition-all"
                >
                  <h2 className="text-white font-black text-xl mb-1">{tier.name}</h2>
                  <p className="text-white/50 text-sm mb-1">
                    {masterTier?.description || service.summary}
                  </p>
                  <p className="text-3xl font-black text-white mb-1">
                    {gbp(tier.price)}
                    <span className="text-white/40 text-sm font-medium">
                      {" "}
                      {basisWords(tier.basis)}
                    </span>
                  </p>
                  {masterTier?.timeline && (
                    <p className="text-white/40 text-xs mb-4">
                      Typical timeline: {masterTier.timeline}
                    </p>
                  )}
                  {masterTier?.features?.length > 0 && (
                    <ul className="space-y-2">
                      {masterTier.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2 text-sm text-white/70"
                        >
                          <CheckCircle
                            size={14}
                            className="text-green-400 shrink-0 mt-0.5"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>

          {/* How it works */}
          <h2 className="text-3xl font-black text-white text-center mb-8">
            How it works
          </h2>
          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {[
              {
                title: "Book a free call",
                text: "A free 30-minute strategy call to talk through what you need and which tier fits.",
              },
              {
                title: "Fixed quote first",
                text: "We confirm the scope, the fixed price and the timeline before any work starts - no hourly billing surprises.",
              },
              {
                title: "Build, launch, support",
                text: "We build to the agreed scope, launch with you, and stay available for support and the next tier up when you need it.",
              },
            ].map((step) => (
              <div
                key={step.title}
                className="bg-white/5 border border-white/10 rounded-xl p-6"
              >
                <h3 className="text-white font-bold mb-2">{step.title}</h3>
                <p className="text-white/50 text-sm">{step.text}</p>
              </div>
            ))}
          </div>

          {/* FAQs - the same answers the FAQPage schema carries */}
          <h2 className="text-3xl font-black text-white text-center mb-8">
            {service.name} questions
          </h2>
          <div className="space-y-4 mb-16">
            {faqs.map((faq) => (
              <div
                key={faq.q}
                className="bg-white/5 border border-white/10 rounded-xl p-6"
              >
                <h3 className="text-white font-bold mb-2">{faq.q}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>

          {/* Related services */}
          <h2 className="text-2xl font-black text-white text-center mb-6">
            Related services
          </h2>
          <div className="flex flex-wrap justify-center gap-3 mb-16">
            {related.map((rel) => (
              <a
                key={rel.id}
                href={rel.href}
                className="bg-white/5 border border-white/10 rounded-full px-4 py-2 text-sm text-white/70 hover:border-[#9333EA]/40 hover:text-white transition-all"
              >
                {rel.name}
              </a>
            ))}
          </div>

          <div className="text-center bg-[#9333EA]/10 border border-[#9333EA]/30 rounded-3xl p-10">
            <h2 className="text-2xl font-black text-white mb-3">
              Not sure which tier fits?
            </h2>
            <p className="text-white/60 mb-6 max-w-xl mx-auto">
              Book a free 30-minute call and we will recommend the right
              option for your project, with the fixed price confirmed before
              work starts.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a
                href="/book-consultation"
                className="inline-flex items-center gap-2 bg-[#9333EA] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#7e22ce] transition-colors"
              >
                <Calendar size={18} /> Book Free Strategy Call
              </a>
              <a
                href="/services"
                className="inline-flex items-center gap-2 bg-white/10 text-white px-6 py-3 rounded-xl font-bold hover:bg-white/15 transition-colors"
              >
                See all services & prices <ArrowRight size={18} />
              </a>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
