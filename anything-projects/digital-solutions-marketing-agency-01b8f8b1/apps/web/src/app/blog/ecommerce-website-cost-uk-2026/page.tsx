// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import { Clock, Calendar, ShoppingCart, CheckCircle } from "lucide-react";

export default function EcommerceCostUKPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="ecommerce-website-cost-uk-2026"
        title="E-commerce Website Cost UK 2026: Shopify vs Custom Pricing Guide"
        description="How much does an e-commerce website cost in the UK in 2026? Shopify vs WooCommerce vs custom build pricing, transaction fees compared, and which platform fits your budget."
        date="2026-03-02"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>March 2, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>10 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            E-commerce Website Cost UK 2026: Shopify vs Custom
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            Shopify, WooCommerce or fully custom? The platform you choose
            changes your costs by thousands — upfront AND forever. Here's the
            honest maths for UK businesses.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#F59E0B]/20 to-[#EF4444]/20 border border-[#F59E0B]/30 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">Quick Answer</h2>
          <div className="flex items-baseline gap-3">
            <ShoppingCart className="text-[#F59E0B]" size={48} />
            <div>
              <p className="text-4xl font-bold text-white mb-2">
                £1,995 – £15,000
              </p>
              <p className="text-white/70 text-lg">
                Most UK stores launch for £2,500–£5,000 on Shopify; custom
                builds start at £7,500
              </p>
            </div>
          </div>
        </div>

        <div className="prose prose-invert max-w-none">
          <h2 className="text-3xl font-bold text-white mb-6">
            Platform Cost Comparison (2026)
          </h2>

          <div className="overflow-x-auto mb-12">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/20">
                  <th className="text-left py-3 px-4 text-white font-semibold">
                    Platform
                  </th>
                  <th className="text-left py-3 px-4 text-white font-semibold">
                    Build Cost
                  </th>
                  <th className="text-left py-3 px-4 text-white font-semibold">
                    Monthly Fees
                  </th>
                  <th className="text-left py-3 px-4 text-white font-semibold">
                    Transaction Fees
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Shopify", "£1,995–£5,000", "£25–£230", "2.0%–0.5%"],
                  [
                    "WooCommerce (WordPress)",
                    "£2,500–£6,000",
                    "£10–£30 hosting",
                    "2.9% + 25p (Stripe)",
                  ],
                  [
                    "Custom build",
                    "£7,500–£15,000+",
                    "£20–£100 hosting",
                    "1.4% + 20p (Stripe)",
                  ],
                ].map((row, i) => (
                  <tr key={i} className="border-b border-white/10">
                    {row.map((cell, j) => (
                      <td key={j} className="py-3 px-4 text-white/70">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="text-3xl font-bold text-white mb-6">
            Which Platform Is Right for You?
          </h2>

          <div className="space-y-6 mb-12">
            {[
              {
                platform: "Shopify",
                verdict: "Best for most UK businesses",
                pros: [
                  "Fastest to launch (3–4 weeks)",
                  "Handles security, hosting, updates for you",
                  "Huge app ecosystem",
                  "Reliable checkout that converts",
                ],
                cons: [
                  "Monthly fees",
                  "Transaction fees unless using Shopify Payments",
                  "Less design flexibility than custom",
                ],
                chooseIf:
                  "You want to sell quickly without managing technology",
              },
              {
                platform: "WooCommerce",
                verdict: "Best for content-heavy stores",
                pros: [
                  "No monthly platform fee",
                  "Full ownership and control",
                  "WordPress content powers SEO",
                ],
                cons: [
                  "You manage updates and security",
                  "Slower without expert optimisation",
                  "Plugin conflicts need maintenance",
                ],
                chooseIf: "You blog heavily and want content to drive traffic",
              },
              {
                platform: "Custom build",
                verdict: "Best for unique business models",
                pros: [
                  "Any feature you can imagine",
                  "No platform limitations",
                  "Optimised for your exact conversion path",
                ],
                cons: [
                  "Highest upfront cost",
                  "Longer build (8–16 weeks)",
                  "You own all maintenance",
                ],
                chooseIf:
                  "Subscriptions, marketplaces, custom pricing logic, or unique checkout flows",
              },
            ].map((p, i) => (
              <div
                key={i}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8"
              >
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <h3 className="text-2xl font-bold text-white">
                    {p.platform}
                  </h3>
                  <span className="text-sm font-semibold text-[#F59E0B]">
                    {p.verdict}
                  </span>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                  <div>
                    <h4 className="text-white font-semibold mb-2 text-sm">
                      Pros
                    </h4>
                    <ul className="space-y-1">
                      {p.pros.map((x, j) => (
                        <li
                          key={j}
                          className="text-white/70 text-sm flex items-start gap-2"
                        >
                          <span className="text-green-400 mt-0.5">✓</span>
                          {x}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold mb-2 text-sm">
                      Cons
                    </h4>
                    <ul className="space-y-1">
                      {p.cons.map((x, j) => (
                        <li
                          key={j}
                          className="text-white/70 text-sm flex items-start gap-2"
                        >
                          <span className="text-red-400 mt-0.5">✗</span>
                          {x}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold mb-2 text-sm">
                      Choose if
                    </h4>
                    <p className="text-white/70 text-sm">{p.chooseIf}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <h2 className="text-3xl font-bold text-white mb-6">
            Features That Pay for Themselves
          </h2>

          <div className="space-y-4 mb-12">
            {[
              {
                feature: "Abandoned cart recovery",
                body: "70% of carts are abandoned. Automated recovery emails recover 10–15% of them. On a £10k/month store, that's £1,000–£1,500/month from one feature.",
              },
              {
                feature: "One-page checkout",
                body: "Every extra checkout step loses ~10% of buyers. Streamlining checkout typically lifts conversion 5–10%.",
              },
              {
                feature: "Product search with filters",
                body: "Stores with good filtering see 25–40% higher conversion. Shoppers who use search convert 2–3× more.",
              },
              {
                feature: "Reviews and user photos",
                body: "Products with reviews convert 12–15% better. Social proof is the cheapest conversion lift available.",
              },
            ].map((f, i) => (
              <div
                key={i}
                className="bg-white/5 border border-white/10 rounded-xl p-6"
              >
                <h3 className="text-lg font-bold text-white mb-2">
                  {f.feature}
                </h3>
                <p className="text-white/70">{f.body}</p>
              </div>
            ))}
          </div>

          <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-2xl p-8 mb-12">
            <h2 className="text-2xl font-bold text-white mb-4">
              Ongoing Costs Most People Forget
            </h2>
            <div className="space-y-3">
              {[
                ["Platform/hosting", "£25–£230/month"],
                ["Payment processing", "1.4–2.9% per sale"],
                ["Apps and add-ons", "£30–£200/month"],
                ["Product photography", "£500–£2,000 (one-off)"],
                ["Marketing (ads, email, SEO)", "£300–£2,000/month"],
              ].map(([k, v], i) => (
                <div
                  key={i}
                  className="flex justify-between items-center bg-white/5 rounded-xl p-4"
                >
                  <span className="text-white font-medium">{k}</span>
                  <span className="text-yellow-400 font-semibold">{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-linear-to-r from-[#F59E0B] to-[#EF4444] rounded-2xl p-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              Not Sure Which Platform Fits? Ask Us Free
            </h2>
            <p className="text-white/90 text-lg mb-6">
              30-minute call: we'll recommend the right platform for your
              products and budget, with honest pros and cons — even if the
              answer is "just use Shopify yourself".
            </p>
            <a
              href="/book-consultation"
              className="inline-block bg-white text-[#b45309] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
            >
              Book My Free E-commerce Call
            </a>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}
