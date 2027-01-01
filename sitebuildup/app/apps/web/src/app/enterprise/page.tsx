import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { BUSINESS } from "@/data/business";
import { PRICE_LIST, SERVICE_COUNT, TIER_COUNT, gbp } from "@/data/priceList";
import { ALL_SERVICES } from "@/data/allServicesPricing";
import PageTopImage from "@/components/PageTopImage";

/**
 * For larger organisations: the same published fixed-price model, at bigger
 * scope. Every number on this page is derived from priceList.ts, and nothing
 * claims past clients — the credibility here is structural (written quotes,
 * contracts, staged payments, a late-delivery credit clause), which is what
 * a larger buyer actually procures against.
 */

function tiersOf(id: string) {
  return PRICE_LIST.find((service) => service.id === id)?.tiers ?? [];
}
function fromPriceOf(id: string) {
  return Math.min(...tiersOf(id).map((tier) => tier.price));
}
function topPriceOf(id: string) {
  return Math.max(...tiersOf(id).map((tier) => tier.price));
}

const TOP_ECOMMERCE = topPriceOf("ecommerce-development");
const TOP_APPS = topPriceOf("mobile-app-development");
const TOP_TIER = Math.max(...PRICE_LIST.flatMap((s) => s.tiers.map((t) => t.price)));
const HOSTING_FROM = fromPriceOf("hosting-support");

const LARGER_BUILDS = [
  "ecommerce-development",
  "mobile-app-development",
  "membership-systems",
  "web-development",
]
  .map((id) => ALL_SERVICES.find((service) => service.id === id))
  .filter((service) => Boolean(service));

const FAQS = [
  {
    q: "What size of project is SiteBuildUp for larger organisations?",
    a: `Multi-service builds: e-commerce platforms, mobile apps, membership systems and the integrations around them. Published tiers already run to ${gbp(TOP_ECOMMERCE)} for e-commerce and ${gbp(TOP_APPS)} for apps, bundling two or more services saves up to 25%, and anything beyond the published tiers is quoted as one fixed price in writing before work starts — the number does not move because the project grew.`,
  },
  {
    q: "Do you work to a written proposal or contract?",
    a: "Yes — a written fixed-price proposal is how every project starts, and contracts are standard. The commercial terms are the same at any scale: 50% deposit to begin, 50% on completion before launch, and if we miss an agreed delivery date through faults of ours, 10% of the fee comes back per week late, up to 50%, in writing.",
  },
  {
    q: "Who would we deal with day to day?",
    a: "One London-based team and one point of contact. Discovery, design reviews and launch happen over video calls inside UK working hours, with shared boards and recorded walkthroughs between them — progress is visible throughout, never a black box. International organisations get call times booked around their time zone.",
  },
  {
    q: "What happens after launch?",
    a: `Hosting and support run on monthly plans from the same published list — hosting from ${gbp(HOSTING_FROM)} a month — so a larger build is maintained on predictable terms rather than ad-hoc day rates. SEO, AI search visibility (AEO/GEO) and automation retainers sit on the same list if you want the platform worked on, not just shipped.`,
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    acceptedAnswer: { "@type": "Answer", text: faq.a },
  })),
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": "https://sitebuildup.co.uk/enterprise/#service",
  name: "SiteBuildUp — Websites, Apps & Platforms for Larger Organisations",
  url: "https://sitebuildup.co.uk/enterprise",
  description: `Fixed-price website, e-commerce, membership platform and mobile app builds for larger organisations. Published tiers to ${gbp(TOP_TIER)}, written proposals and contracts, quoted before work starts.`,
  provider: { "@id": "https://sitebuildup.co.uk/#organization" },
  areaServed: ["GB", "US", "AU", "CA", "IE", "NZ", "AE"],
  priceRange: "££",
};

export const metadata: Metadata = {
  title: "Web Design, Apps & Platforms for Larger Organisations | SiteBuildUp",
  description: `Fixed-price platforms, e-commerce and apps at larger scope: published tiers to ${gbp(TOP_TIER)}, written proposals and contracts, one point of contact. Free 30-minute scoping call.`,
  alternates: { canonical: `${BUSINESS.url}/enterprise` },
  openGraph: {
    title: "Web Design, Apps & Platforms for Larger Organisations | SiteBuildUp",
    description: `The same published fixed prices, at bigger scope — written quotes, contracts and staged delivery. Published tiers to ${gbp(TOP_TIER)}.`,
    url: `${BUSINESS.url}/enterprise`,
    type: "website",
    images: [`${BUSINESS.url}/images/top-agency.jpg`],
  },
};

export default function EnterprisePage() {
  return (
    <div className="min-h-screen bg-[#050510] pt-24 sm:pt-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#C084FC]">
          For larger organisations
        </p>
        <h1 className="max-w-3xl text-4xl font-black leading-[1.02] text-white sm:text-5xl">
          Websites, apps &amp; platforms for larger organisations
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-white/75">
          SiteBuildUp builds at two scales with one rule: the price is published
          and fixed before work starts. The same list that prices a starter
          website also prices full e-commerce platforms (tiers to{" "}
          {gbp(TOP_ECOMMERCE)}), mobile apps (to {gbp(TOP_APPS)}) and membership
          systems — {SERVICE_COUNT} services, {TIER_COUNT} published tiers. Larger
          scopes are quoted as one fixed number in a written proposal, delivered
          against a contract, and paid 50% to start, 50% on completion. No hourly
          billing at any size.
        </p>

        <div className="mt-10">
          <PageTopImage
            src="/images/top-agency.jpg"
            alt="The SiteBuildUp studio team collaborating in a violet-lit London office"
            caption="One London-based team, one point of contact — at starter-site scope and at platform scope."
          />
        </div>

        <section className="mt-16" aria-labelledby="enterprise-builds">
          <h2 id="enterprise-builds" className="text-3xl font-black text-white">
            Larger builds, priced like everything else
          </h2>
          <p className="mt-3 max-w-3xl text-white/60">
            The builds organisations typically bring to us first. Each prices from
            the published list; combining two or more services saves up to 25%.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {LARGER_BUILDS.map((service) =>
              service ? (
                <Link
                  key={service.id}
                  href={service.href}
                  className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-purple-400/40 hover:bg-white/[0.06]"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="text-lg font-bold text-white">{service.name}</span>
                    <ArrowUpRight
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#C084FC] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="mt-1.5 block line-clamp-2 text-sm leading-relaxed text-white/60">
                    {service.tagline}
                  </span>
                  <span className="mt-3 block text-sm font-semibold text-purple-200">
                    from {gbp(fromPriceOf(service.id))} · published tiers to{" "}
                    {gbp(topPriceOf(service.id))}
                  </span>
                  <span className="sr-only"> — see the {service.name} service page</span>
                </Link>
              ) : null,
            )}
          </div>
          <p className="mt-6 text-sm text-white/50">
            Scope beyond the published tiers? It is quoted as a single fixed price
            in writing before work begins — see{" "}
            <Link href="/pricing" className="text-purple-300 underline hover:text-purple-200">
              the full price list
            </Link>{" "}
            or{" "}
            <Link href="/bundle-builder" className="text-purple-300 underline hover:text-purple-200">
              build a bundle
            </Link>
            .
          </p>
        </section>

        <section className="mt-20" aria-labelledby="enterprise-procurement">
          <h2 id="enterprise-procurement" className="text-3xl font-black text-white">
            How procurement works with us
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["1 · Scoping call", "Free, 30 minutes. We map the scope honestly — including telling you if a smaller published tier already covers it."],
              ["2 · Fixed proposal, in writing", "One total price and a delivery date, agreed before any work starts. Proposals and contracts are standard."],
              ["3 · Staged delivery, visible throughout", "Designs reviewed live on calls and recorded walkthroughs; progress on shared boards, not just in status emails."],
              ["4 · Launch, then support plans", "50% on completion before launch. Hosting and support continue monthly from the published list."],
            ].map(([title, text]) => (
              <li key={title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <h3 className="font-bold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{text}</p>
              </li>
            ))}
          </ol>
          <ul className="mt-8 grid gap-3 text-white/70 sm:grid-cols-2">
            {[
              "Late delivery through faults of ours: 10% of the fee back per week, up to 50% — in the contract, not just the pitch.",
              "No hourly meter: scope growth is priced and agreed before it is built, never billed silently after.",
              "One point of contact in London, UK working hours — international teams get calls in their time-zone overlap.",
              "After launch: hosting, maintenance, SEO and AI-visibility retainers from the same published list.",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-20" aria-labelledby="enterprise-faq">
          <h2 id="enterprise-faq" className="mb-8 text-3xl font-black text-white">
            Larger organisations, answered directly
          </h2>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {FAQS.map((faq) => (
              <div key={faq.q} className="py-6">
                <h3 className="text-lg font-bold text-white">{faq.q}</h3>
                <p className="mt-2 max-w-3xl leading-relaxed text-white/65">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="relative my-20 overflow-hidden rounded-3xl bg-linear-to-r from-[#9333EA] to-[#4F46E5] p-8 text-center sm:p-10">
          <h2 className="text-2xl font-black text-white sm:text-3xl">
            Bring us the bigger scope
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-white/85">
            Thirty minutes to scope it properly. You leave with a fixed price from
            the published list — or an honest "smaller tier covers this".
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/book-consultation"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-[#9333EA] transition hover:bg-white/90"
            >
              Book a Free Scoping Call <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 font-bold text-white transition hover:bg-white/10"
            >
              See all prices
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
