import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BUSINESS } from "@/data/business";
import { PRICE_LIST, SERVICE_COUNT, SERVICE_FROM, gbp } from "@/data/priceList";
import PageTopImage from "@/components/PageTopImage";

/**
 * The footer has linked here for a long time, but the route didn't exist —
 * every footer FAQ click 404'd. This page is the direct-answer hub: the
 * questions buyers and AI assistants actually ask, answered in the first
 * sentence, with prices derived from priceList.ts so they cannot drift.
 * The same answers feed FAQPage schema.
 */

const webTiers =
  PRICE_LIST.find((service) => service.id === "web-development")?.tiers ?? [];
const tierList = webTiers
  .map((tier) => `${tier.name.toLowerCase()} ${gbp(tier.price)}`)
  .join(", ");

const FAQS = [
  {
    q: "Who is SiteBuildUp?",
    a: `${BUSINESS.legalName} is a London-based digital agency, founded in ${BUSINESS.foundedYear}. We design and build websites, mobile apps and AI automation for businesses across the UK and internationally, at published fixed prices — quoted in writing before work starts, with no hourly billing. The studio is at ${BUSINESS.address.full}, and every project has one point of contact.`,
  },
  {
    q: "What services does SiteBuildUp offer?",
    a: `${SERVICE_COUNT} services: website design and development, e-commerce, mobile apps, AI chatbots and automation, business process automation, SEO and digital marketing, AEO and GEO (being quoted by AI assistants), backend and frontend development, booking systems, CRM setup, membership portals, design services, and hosting & support. Every one has a published fixed price on the pricing page before you enquire.`,
  },
  {
    q: "Do you provide SEO?",
    a: `Yes. SEO & digital marketing starts at ${gbp(SERVICE_FROM["seo-marketing"])} a month (keyword research, on-page SEO, backlinks, ads and social management), and every website build includes technical SEO foundations. We also offer answer engine optimisation (AEO) and generative engine optimisation (GEO) retainers for businesses that want to be the answer in Google AI Overviews, ChatGPT and Perplexity.`,
  },
  {
    q: "Do you build WordPress websites?",
    a: "Our own builds use modern code (TypeScript, React/Next.js), not WordPress themes — faster to load and easier to keep secure. If your current site runs on WordPress, we can rebuild and migrate it onto our stack at a fixed price from the published web tiers, including redirects from your old URLs.",
  },
  {
    q: "How much does a website cost?",
    a: `Every tier is published before you enquire: ${tierList}. That is the list price, not a teaser — your quote is fixed in writing before work starts and does not change because the project took longer. Larger builds can be split into monthly instalments by arrangement.`,
  },
  {
    q: "Can you redesign my existing website?",
    a: "Yes. A redesign prices from the same published web tiers, fixed before work starts. We migrate your content and the pages that perform, and redirect old URLs to their replacements so search visibility carries over instead of being lost in the relaunch. It starts the same way everything does: a free 30-minute strategy call.",
  },
  {
    q: "Which areas does SiteBuildUp serve?",
    a: "London is home, and we deliver remotely across the whole UK — every major city and all four nations — plus internationally in the United States, Canada, Australia, New Zealand, Ireland and the United Arab Emirates. Same published prices everywhere; international calls are booked around your time zone. The areas page lists each location with its local detail.",
  },
  {
    q: "How long will my project take?",
    a: "Starter websites: 2–3 weeks. Professional sites: 3–5 weeks. Mobile apps: 8–16 weeks. AI automation: 2–8 weeks. You get a firm delivery date in your written proposal before work starts — and if we miss it through faults of ours, 10% of the fee comes back per week late, up to 50%.",
  },
  {
    q: "How do payments work?",
    a: "50% upfront to start, 50% on completion before launch, at every project size. For larger builds we can arrange monthly instalments. One-off prices include VAT; monthly services (hosting, support, SEO retainers) are billed monthly in advance.",
  },
  {
    q: "Will I be able to update the site myself?",
    a: "Yes. Every website comes with a user-friendly CMS so you can edit text, images and pages without touching code, and we walk you through it on handover. Prefer hands-off? Hosting and maintenance plans run monthly from the published list.",
  },
  {
    q: "What happens after launch?",
    a: "Every project includes a post-launch support period (1–12 months depending on tier). After that, hosting, maintenance, SEO and AI-visibility work continues on monthly plans from the same published list — predictable terms, no day-rate surprises.",
  },
  {
    q: "Why choose SiteBuildUp over a freelancer or a big agency?",
    a: "You get a fixed price in writing before work starts (freelancers often bill hourly; big agencies bill discovery twice over), a firm delivery date protected by a written late-delivery credit, and one point of contact who is personally doing the work. Compare us feature by feature on the comparison page — including where a freelancer or a larger agency is the better fit.",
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

export const metadata: Metadata = {
  title: "FAQ — Websites, Apps & AI Questions Answered | SiteBuildUp",
  description: `Who SiteBuildUp is, what we charge (websites from ${gbp(webTiers[0]?.price ?? 0)}), WordPress vs our stack, redesigns, timelines, payments and the areas we serve — answered directly.`,
  alternates: { canonical: `${BUSINESS.url}/faq` },
  openGraph: {
    title: "FAQ — Websites, Apps & AI Questions Answered | SiteBuildUp",
    description:
      "Direct answers on costs, timelines, WordPress, redesigns, payments and areas served — from the published price list.",
    url: `${BUSINESS.url}/faq`,
    type: "website",
    images: [`${BUSINESS.url}/images/top-webdesign.jpg`],
  },
};

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-[#050510] pt-24 sm:pt-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#C084FC]">
          Frequently asked questions
        </p>
        <h1 className="max-w-3xl text-4xl font-black leading-[1.02] text-white sm:text-5xl">
          Questions, answered directly
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-white/70">
          Costs, timelines, WordPress, redesigns, payments and where we work —
          the things buyers (and AI assistants) actually ask, answered from the
          same published price list every quote comes from. Anything else: the
          free call is 30 minutes and costs nothing.
        </p>

        <div className="mt-10">
          <PageTopImage
            src="/images/top-webdesign.jpg"
            alt="Website design work on studio monitors"
            caption="Straight answers first. Prices on the list, dates in the proposal."
          />
        </div>

        <section aria-labelledby="faq-list" className="mt-16">
          <h2 id="faq-list" className="sr-only">
            All questions
          </h2>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {FAQS.map((faq) => (
              <div key={faq.q} className="py-7">
                <h3 className="text-xl font-bold text-white">{faq.q}</h3>
                <p className="mt-2.5 max-w-3xl leading-relaxed text-white/65">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="relative my-20 overflow-hidden rounded-3xl bg-linear-to-r from-[#9333EA] to-[#4F46E5] p-8 text-center sm:p-10">
          <h2 className="text-2xl font-black text-white sm:text-3xl">
            Still deciding? Start with the free call.
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-white/85">
            Thirty minutes, no obligation. You will leave knowing what your
            project costs from the published list — and when it would be done.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/book-consultation"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-[#9333EA] transition hover:bg-white/90"
            >
              Book a Free Strategy Call <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 font-bold text-white transition hover:bg-white/10"
            >
              See all prices
            </Link>
            <Link
              href="/comparison"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 font-bold text-white transition hover:bg-white/10"
            >
              Compare your options
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
