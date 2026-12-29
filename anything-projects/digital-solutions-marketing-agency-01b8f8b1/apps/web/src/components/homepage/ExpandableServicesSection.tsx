// Pricing is always read from the canonical catalogue; avoid duplicate amounts
// and unverified outcome claims in this homepage section.
import Link from "next/link";
import { ALL_SERVICES, formatPrice } from "@/data/allServicesPricing";

export default function ExpandableServicesSection() {
  const featured = (ALL_SERVICES.filter(Boolean) as NonNullable<(typeof ALL_SERVICES)[number]>[]).filter((service) =>
    ["web", "mobile", "ai", "ecommerce", "seo"].includes(service.category),
  );

  return (
    <section className="py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Services and catalogue pricing</h2>
          <p className="mt-3 text-white/70">Prices shown are taken from the current service catalogue. Final scope is confirmed in a written proposal.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((service) => (
            <article key={service.id} className="rounded-2xl border border-white/15 bg-white/5 p-6">
              <h3 className="text-xl font-semibold text-white">{service.name}</h3>
              <p className="mt-2 text-white/70">{service.tagline}</p>
              <ul className="mt-4 space-y-2 text-sm text-white/70">
                {service.tiers.map((tier: { name: string; price: number; priceNote?: string }) => (
                  <li key={tier.name} className="flex justify-between gap-3">
                    <span>{tier.name}</span>
                    <span className="whitespace-nowrap font-medium text-white">{formatPrice(tier.price, tier.priceNote)}</span>
                  </li>
                ))}
              </ul>
              <Link className="mt-5 inline-flex text-white underline" href={service.href}>View service</Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
