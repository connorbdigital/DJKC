import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Globe } from "lucide-react";
import { AREA_GROUPS } from "@/data/locations";
import { BUSINESS } from "@/data/business";
import { SERVICE_COUNT, TIER_COUNT, WEBSITE_FROM, gbp } from "@/data/priceList";
import PageTopImage from "@/components/PageTopImage";

export const metadata: Metadata = {
  title: "Areas We Serve — UK & International | SiteBuildUp",
  description: `SiteBuildUp delivers fixed-price websites (from ${gbp(WEBSITE_FROM)}), apps and AI automation across the UK and internationally — ${SERVICE_COUNT} services, ${TIER_COUNT} published prices, one remote team.`,
  alternates: { canonical: `${BUSINESS.url}/locations` },
  openGraph: {
    title: "Areas We Serve — UK & International | SiteBuildUp",
    description:
      "Fixed-price websites, apps and AI automation, delivered remotely from London to businesses across the UK and worldwide. Published prices, no hourly billing.",
    url: `${BUSINESS.url}/locations`,
    type: "website",
    images: [`${BUSINESS.url}/images/top-agency.jpg`],
  },
};

const FAQS = [
  {
    q: "Which areas does SiteBuildUp serve?",
    a: "Everywhere, remotely. We are based in London and deliver across the whole UK — every city and nation on this page — plus international clients in the United States, Canada, Australia, New Zealand, Ireland and the United Arab Emirates. The process, prices and guarantees are identical wherever you are.",
  },
  {
    q: "Are your prices the same outside London?",
    a: `Yes. Every service is quoted from one published price list: websites from ${gbp(WEBSITE_FROM)} inc VAT, ${SERVICE_COUNT} services and ${TIER_COUNT} tiers in total. The price is agreed in writing before work starts and does not depend on your distance from our studio.`,
  },
  {
    q: "How do we work together if you are not local?",
    a: "Discovery, design reviews and launch all happen over video calls and shared boards, with recorded walkthroughs for anything you would rather watch than attend live. UK clients share our time zone; international clients get call times booked into the overlap with theirs (stated on each area page).",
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

export default function LocationsIndexPage() {
  return (
    <div className="min-h-screen bg-[#050510] pt-24 sm:pt-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#C084FC]">
          Areas we serve
        </p>
        <h1 className="max-w-3xl text-4xl font-black leading-[1.02] text-white sm:text-5xl">
          Websites, apps &amp; AI — delivered anywhere
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-white/70">
          SiteBuildUp is based in London and works remotely with businesses
          across the UK and internationally. Every area gets the same deal:{" "}
          {SERVICE_COUNT} services at published fixed prices, quoted before work
          starts (starter websites from {gbp(WEBSITE_FROM)} inc VAT), with a free
          30-minute strategy call to begin. Pick your area for the local
          detail — or skip straight to the call.
        </p>

        <div className="mt-10">
          <PageTopImage
            src="/images/top-agency.jpg"
            alt="The SiteBuildUp studio team collaborating on laptops in a dark, violet-lit office"
            caption="Based in London. Delivering across the UK and worldwide."
          />
        </div>

        {AREA_GROUPS.map((group) => (
          <section key={group.title} className="mt-16" aria-labelledby={`areas-${group.title}`}>
            <h2
              id={`areas-${group.title}`}
              className="mb-6 flex items-center gap-2 text-2xl font-black text-white"
            >
              <Globe className="h-5 w-5 text-[#C084FC]" aria-hidden="true" />
              {group.title}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {group.areas.map((area) => (
                <Link
                  key={area.slug}
                  href={`/locations/${area.slug}`}
                  className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-purple-400/40 hover:bg-white/[0.06]"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="text-lg font-bold text-white">
                      Sites, apps &amp; AI in {area.name}
                    </span>
                    <ArrowUpRight
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#C084FC] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="mt-2 block text-sm leading-relaxed text-white/60">
                    {area.industries.slice(0, 3).join(" · ")}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}

        <section className="mt-20" aria-labelledby="areas-faq">
          <h2 id="areas-faq" className="mb-8 text-3xl font-black text-white">
            Working with us from anywhere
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
            Not sure where you fit? Start with the free call.
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-white/85">
            Thirty minutes, no obligation. We will tell you what your project
            should cost — from the published list — before you spend anything.
          </p>
          <Link
            href="/book-consultation"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-[#9333EA] transition hover:bg-white/90"
          >
            Book a Free Strategy Call <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
