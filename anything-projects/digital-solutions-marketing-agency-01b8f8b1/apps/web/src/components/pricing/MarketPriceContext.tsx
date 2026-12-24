import { getServiceById } from "@/data/pricingData";

const comparisons = [
  {
    title: "Website builds",
    ids: ["starter-website", "business-website", "e-commerce-website"],
    market:
      "A December 2026 UK guide reported published fixed packages from £250 to £19,500; 28 packages tracked in June had a £520 median. The same guide puts typical professionally built small-business sites around £3,000–£6,000.",
    context:
      "Those figures mix templates, bespoke work, Shopify setup and different included services. Compare page limits, product setup, content, revisions, VAT and ongoing fees—not just the headline price.",
    source: "UK package-price survey and provider comparison (Whito / Why Matters)",
    href: "https://whymatters.co.uk/blog/web-design-packages-uk",
  },
  {
    title: "Mobile app work",
    ids: ["mobile-app-addon"],
    market:
      "A UK agency guide updated 26 November 2026 reports published MVP prices of roughly £15,000–£50,000; iOS and Android apps with a backend are commonly listed higher.",
    context:
      "SiteBuildUp's catalogue item is a Mobile App Add-On that turns a website into an app; it is not presented as a full bespoke mobile-app MVP. Treat the two as different scopes.",
    source: "Pixelfield UK app-price guide (published-provider survey)",
    href: "https://pixelfield.co.uk/blog/how-much-does-an-app-cost-uk-pricing-factors-explained/",
  },
  {
    title: "Monthly SEO",
    ids: ["seo-monthly-retainer"],
    market:
      "A UK pricing survey of 45 published SEO prices reported a £799 monthly median (June 2026) and grouped budget providers at £99–£300 per month.",
    context:
      "The catalogue retainer sits in that budget band. SEO retainers vary substantially in hours, content, technical work, links, reporting and contract terms; the price alone does not imply equivalent work.",
    source: "UK SEO package research and provider-price survey (Whito / Why Matters)",
    href: "https://whymatters.co.uk/blog/seo-packages-uk",
  },
  {
    title: "AI chatbot and workflow automation",
    ids: ["ai-chatbot-integration", "automation-workflows"],
    market:
      "One UK agency's November 2026 guide gives a first-automation working range of £1,500–£5,000 plus VAT; its cited agency index is a separate source and scope varies widely.",
    context:
      "The catalogue's from-prices are entry points, not a promise that every integration or production system fits the starting amount. Confirm integrations, testing, model/tool usage, support and VAT in the written scope.",
    source: "AI Agency Plus, UK automation cost guide (agency-authored benchmark)",
    href: "https://aiagencyplus.com/ai-automation-cost-uk/",
  },
];

function formatCurrentPrice(id: string) {
  const service = getServiceById(id);
  if (!service) return null;
  const amount = `£${Number(service.price).toLocaleString("en-GB")}`;
  const suffix =
    service.period === "monthly"
      ? "/month"
      : service.period === "starting from"
        ? " from"
        : service.period === "one-time"
          ? " one-off"
          : "";
  return `${service.name}: ${amount}${suffix}`;
}

export default function MarketPriceContext() {
  return (
    <section aria-labelledby="market-pricing-title" className="px-4 pb-14">
      <div className="max-w-7xl mx-auto rounded-2xl border border-white/10 bg-white/[0.035] p-6 sm:p-8">
        <div className="max-w-3xl mb-7">
          <p className="text-sm font-semibold uppercase tracking-wide text-cyan-300">Market context · reviewed 15 December 2026</p>
          <h2 id="market-pricing-title" className="mt-2 text-2xl sm:text-3xl font-bold text-white">How our catalogue compares</h2>
          <p className="mt-3 text-sm leading-6 text-white/65">These are public UK price observations, not like-for-like quotes. The comparison points to help you judge the range—not a claim that every provider includes the same work. SiteBuildUp prices below are pulled from the canonical catalogue.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {comparisons.map((item) => (
            <article key={item.title} className="rounded-xl border border-white/10 bg-black/20 p-5">
              <h3 className="text-lg font-semibold text-white">{item.title}</h3>
              <ul className="mt-3 space-y-1 text-sm text-cyan-100">
                {item.ids.map((id) => <li key={id}>{formatCurrentPrice(id)}</li>)}
              </ul>
              <p className="mt-3 text-sm leading-6 text-white/75">{item.market}</p>
              <p className="mt-2 text-sm leading-6 text-white/55">{item.context}</p>
              <a href={item.href} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-sm text-cyan-300 underline underline-offset-4">Source: {item.source}</a>
            </article>
          ))}
        </div>
        <p className="mt-5 text-xs leading-5 text-white/45">Published prices and survey methods differ. VAT, platform subscriptions, usage fees and ongoing care can change the total cost. Ask for an itemised written scope before comparing quotes.</p>
      </div>
    </section>
  );
}
