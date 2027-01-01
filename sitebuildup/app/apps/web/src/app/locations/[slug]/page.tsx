import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { AREA_GROUPS, SERVICE_AREAS, areaBySlug, type ServiceArea } from "@/data/locations";
import { BUSINESS } from "@/data/business";
import {
  PRICE_LIST,
  SERVICE_COUNT,
  SERVICE_FROM,
  TIER_COUNT,
  WEBSITE_FROM,
  gbp,
} from "@/data/priceList";
import { ALL_SERVICES } from "@/data/allServicesPricing";
import PageTopImage from "@/components/PageTopImage";

/**
 * One page per area SiteBuildUp serves. The structure is the same everywhere
 * on purpose — direct answer first (the AEO shape: a question, answered in
 * the first paragraph with the price in it), then the local context, the
 * full priced service list, how delivery works from here, and FAQs that
 * double as FAQPage schema. What changes per area is the truthful local
 * detail in data/locations.ts; nothing on these pages claims local clients,
 * reviews or results, because there are none to claim yet.
 */

const TOP_IMAGES = [
  { src: "/images/top-agency.jpg", alt: "digital agency team collaborating in a violet-lit studio" },
  { src: "/images/top-webdesign.jpg", alt: "website designs on studio monitors" },
  { src: "/images/top-apps.jpg", alt: "smartphones showing mobile app designs" },
  { src: "/images/top-ai.jpg", alt: "AI automation dashboard on a studio screen" },
];

function imageFor(area: ServiceArea) {
  const index = SERVICE_AREAS.findIndex((entry) => entry.slug === area.slug);
  return TOP_IMAGES[Math.abs(index) % TOP_IMAGES.length];
}

function faqsFor(area: ServiceArea) {
  const isInternational = area.kind === "country";
  return [
    {
      q: `How much does a website cost in ${area.name}?`,
      a: `The same as anywhere we work: a starter website is ${gbp(WEBSITE_FROM)} inc VAT, and every one of our ${SERVICE_COUNT} services (${TIER_COUNT} published tiers) is priced on the same list before you enquire. There is no hourly billing and no location premium — the price is agreed in writing before work starts, wherever your business is.`,
    },
    {
      q: `Do you work with businesses in ${area.name}?`,
      a: `Yes — remotely, from our London studio. Discovery, design reviews and launch happen over video calls and shared boards, with recorded walkthroughs for anything you would rather watch than attend live. ${area.deliveryNote}`,
    },
    {
      q: `What do ${area.name} businesses usually need first?`,
      a: `Most often a credible website that explains the offer and shows a price: in ${area.name} that usually means serving ${area.industries.join(", ").toLowerCase()} well — fast on mobile, clear on what things cost, and easy to contact. From there, the common next steps are online booking or payments, SEO for local search, and AI tools that capture enquiries out of hours. All of it is on the published price list.`,
    },
    {
      q: `How does the process work from ${area.name}?`,
      a: "It starts with a free 30-minute strategy call. You receive a fixed-price quote before any work begins; projects run 50% deposit to start and 50% on completion before launch, and if we miss an agreed delivery date through faults of ours, 10% of the fee comes back per week late, up to 50% — in writing, in your proposal.",
    },
    isInternational
      ? {
          q: `How do time zones work with ${area.name}?`,
          a: `${area.deliveryNote} Between calls, everything is visible in writing: shared project boards, recorded design walkthroughs and message threads, so a handover never depends on catching us live.`,
        }
      : {
          q: `Can we meet in person${area.slug === "london" ? "?" : ` if you are travelling near ${area.name}?`}`,
          a:
            area.slug === "london"
              ? "Yes — we are based at 71–75 Shelton Street, London WC2H, and in-person meetings in central London can be arranged around a booked call. Everything else runs over video, exactly as it does for clients anywhere else."
              : `Our studio is in London, and the whole process is designed to run remotely: video calls inside UK hours, shared boards and recorded walkthroughs between them. If you are passing through London, an in-person session can be arranged around a booked call — most clients in ${area.name} never need one.`,
        },
  ];
}

export function generateStaticParams() {
  return SERVICE_AREAS.map((area) => ({ slug: area.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const area = areaBySlug(slug);
  if (!area) return {};
  const title = `Websites, Apps & AI in ${area.name} — Fixed Prices | SiteBuildUp`;
  const description = `SiteBuildUp builds fixed-price websites (from ${gbp(WEBSITE_FROM)} inc VAT), apps and AI automation for businesses in ${area.name}. ${SERVICE_COUNT} services, ${TIER_COUNT} published prices, free 30-minute call.`;
  return {
    title,
    description,
    alternates: { canonical: `${BUSINESS.url}/locations/${area.slug}` },
    openGraph: {
      title,
      description,
      url: `${BUSINESS.url}/locations/${area.slug}`,
      type: "website",
      images: [`${BUSINESS.url}${imageFor(area).src}`],
    },
  };
}

export default async function ServiceAreaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const area = areaBySlug(slug);
  if (!area) notFound();

  const topTierPrice = Math.max(
    ...PRICE_LIST.flatMap((service) => service.tiers.map((tier) => tier.price)),
  );
  const faqs = faqsFor(area);
  const image = imageFor(area);
  const isInternational = area.kind === "country";
  const areaServedType =
    area.kind === "city" ? "City" : area.kind === "nation" ? "AdministrativeArea" : "Country";
  const canonical = `${BUSINESS.url}/locations/${area.slug}`;

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${canonical}/#local-service`,
    name: `SiteBuildUp — Websites, Apps & AI in ${area.name}`,
    url: canonical,
    description: `Fixed-price website design, mobile app development and AI automation for businesses in ${area.name}. Websites from ${gbp(WEBSITE_FROM)} inc VAT, quoted before work starts.`,
    provider: { "@id": "https://sitebuildup.co.uk/#organization" },
    areaServed: { "@type": areaServedType, name: area.name },
    priceRange: "££",
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${BUSINESS.url}/` },
      { "@type": "ListItem", position: 2, name: "Areas we serve", item: `${BUSINESS.url}/locations` },
      { "@type": "ListItem", position: 3, name: area.name, item: canonical },
    ],
  };

  const nearby = SERVICE_AREAS.filter((entry) => entry.slug !== area.slug)
    .sort((a, b) => {
      const rank = (entry: ServiceArea) =>
        entry.country === area.country ? 0 : entry.kind === area.kind ? 1 : 2;
      return rank(a) - rank(b);
    })
    .slice(0, 8);

  return (
    <div className="min-h-screen bg-[#050510] pt-24 sm:pt-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/50">
          <Link href="/" className="hover:text-white">Home</Link>
          <span aria-hidden="true" className="mx-2">/</span>
          <Link href="/locations" className="hover:text-white">Areas we serve</Link>
          <span aria-hidden="true" className="mx-2">/</span>
          <span aria-current="page" className="text-white/80">{area.name}</span>
        </nav>

        <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#C084FC]">
          {isInternational ? `Serving ${area.name} remotely` : `Websites, apps & AI in ${area.name}`}
        </p>
        <h1 className="max-w-3xl text-4xl font-black leading-[1.02] text-white sm:text-5xl">
          Fixed-price websites, apps &amp; AI for {area.name} businesses
        </h1>

        {/* The direct answer, first: the model, the scale, then the starter price. */}
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-white/75">
          SiteBuildUp builds websites, mobile apps and AI automation for
          businesses in {area.name} at published fixed prices — {SERVICE_COUNT}{" "}
          services and {TIER_COUNT} tiers, quoted in writing before work starts
          with no hourly billing. Starter websites from {gbp(WEBSITE_FROM)} inc
          VAT; larger builds — e-commerce, apps, membership platforms — price
          from the same list, up to {gbp(topTierPrice)} at published tiers and
          fixed in writing beyond that. We are based in London and deliver
          remotely: the same process, the same price list, and{" "}
          {isInternational ? "call times booked around your time zone" : "a free 30-minute strategy call to start"}.
        </p>

        <div className="mt-10">
          <PageTopImage
            src={image.src}
            alt={`${image.alt} — SiteBuildUp, delivering to ${area.name}`}
            caption={`Based in London, delivering to ${area.name} — same fixed prices, same process.`}
          />
        </div>

        <section className="mt-16 grid gap-10 lg:grid-cols-[1.4fr_1fr]" aria-labelledby="local-context">
          <div>
            <h2 id="local-context" className="text-3xl font-black text-white">
              {area.name}, in brief
            </h2>
            <p className="mt-4 leading-relaxed text-white/70">{area.localLine}</p>
            <p className="mt-4 leading-relaxed text-white/70">
              What that means in practice: your website has to speak to{" "}
              {area.industries[0].toLowerCase()} buyers on their first visit —
              loading quickly on a phone, saying what you do and what it costs
              without making anyone fill in a form to find out. That is the
              shape of every build we ship, from the {gbp(WEBSITE_FROM)} starter
              site up.
            </p>
          </div>
          <div className="h-fit rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white/50">
              Sectors we build for in {area.name}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {area.industries.map((industry) => (
                <li key={industry} className="flex items-start gap-2 text-white/75">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                  {industry}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-20" aria-labelledby="area-services">
          <h2 id="area-services" className="text-3xl font-black text-white">
            What you can buy, at what price
          </h2>
          <p className="mt-3 max-w-3xl text-white/60">
            The full published list, identical in {area.name} to everywhere
            else. One-off prices include VAT; monthly services are billed
            monthly in advance.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ALL_SERVICES.map((service) => (
              <Link
                key={service.id}
                href={service.href}
                className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-purple-400/40 hover:bg-white/[0.06]"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="font-bold text-white">{service.name}</span>
                  <ArrowUpRight
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#C084FC] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
                <span className="mt-1.5 block line-clamp-2 text-sm leading-relaxed text-white/60">
                  {service.tagline}
                </span>
                <span className="mt-3 block text-sm font-semibold text-purple-200">
                  from {gbp(SERVICE_FROM[service.id] ?? 0)}
                </span>
                <span className="sr-only"> — see {service.name} service page</span>
              </Link>
            ))}
          </div>
          <p className="mt-6 text-sm text-white/50">
            Bundling two or more services saves up to 25% —{" "}
            <Link href="/bundle-builder" className="text-purple-300 underline hover:text-purple-200">
              build a bundle
            </Link>{" "}
            or ask on the call. The whole list with every tier is on{" "}
            <Link href="/pricing" className="text-purple-300 underline hover:text-purple-200">
              /pricing
            </Link>
            .
          </p>
        </section>

        <section className="mt-20" aria-labelledby="area-delivery">
          <h2 id="area-delivery" className="text-3xl font-black text-white">
            How delivery works from {area.name}
          </h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-white/70">{area.deliveryNote}</p>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["1 · Free strategy call", "Thirty minutes to understand the project and say, from the published list, what it should cost."],
              ["2 · Fixed quote, in writing", "The full price and delivery date agreed before work starts — 50% deposit, 50% on completion before launch."],
              ["3 · Design & build, reviewed live", "Designs reviewed with you on calls and recorded walkthroughs; progress visible throughout, never a black box."],
              ["4 · Launch & support", "We launch, hand over, and stay available on hosting and maintenance plans from the same price list."],
            ].map(([title, text]) => (
              <li key={title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <h3 className="font-bold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-20" aria-labelledby="area-faq">
          <h2 id="area-faq" className="mb-8 text-3xl font-black text-white">
            {area.name} questions, answered directly
          </h2>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {faqs.map((faq) => (
              <div key={faq.q} className="py-6">
                <h3 className="text-lg font-bold text-white">{faq.q}</h3>
                <p className="mt-2 max-w-3xl leading-relaxed text-white/65">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        <nav aria-label={`Other areas near ${area.name}`} className="mt-16">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-white/50">
            Also serving
          </h2>
          <div className="flex flex-wrap gap-2">
            {nearby.map((entry) => (
              <Link
                key={entry.slug}
                href={`/locations/${entry.slug}`}
                className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/70 transition hover:border-purple-400/40 hover:text-white"
              >
                {entry.name}
              </Link>
            ))}
            <Link
              href="/locations"
              className="rounded-full border border-purple-400/40 bg-purple-500/10 px-4 py-2 text-sm font-semibold text-purple-100 transition hover:bg-purple-500/20"
            >
              All areas
            </Link>
          </div>
        </nav>

        <div className="relative my-20 overflow-hidden rounded-3xl bg-linear-to-r from-[#9333EA] to-[#4F46E5] p-8 text-center sm:p-10">
          <h2 className="text-2xl font-black text-white sm:text-3xl">
            Start in {area.name} with a free 30-minute call
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-white/85">
            No obligation, no hourly billing. You will leave knowing what your
            project costs from the published list — and whether we are the
            right people to build it.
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
          </div>
        </div>

        <p className="sr-only">
          Areas served: {AREA_GROUPS.map((group) => group.areas.map((a) => a.name).join(", ")).join("; ")}
        </p>
      </div>
    </div>
  );
}
