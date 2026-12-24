// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import {
  Clock,
  Calendar,
  ShoppingCart,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export default function EcommerceGuidePage() {
  const steps = [
    {
      num: "1",
      title: "Validate Before You Build",
      color: "#9333EA",
      body: "Before spending anything on a store, prove demand exists. Sell manually first — a simple order form, social media posts, even a spreadsheet. If you can't get 10 people to buy from a Google Form, a beautiful store won't fix it. The cheapest e-commerce failure is the one you avoid before building.",
      items: [
        "Pre-sell to your network — real orders, real money",
        "Check search volume for your product category",
        "Study 3 competitors: their prices, reviews, and gaps",
        "Define your edge in one sentence (price, quality, speed, niche)",
      ],
    },
    {
      num: "2",
      title: "Choose the Right Platform (Honest Version)",
      color: "#4F46E5",
      body: "For most UK businesses: Shopify. It handles security, hosting, payments and updates so you can focus on selling. WooCommerce suits content-heavy stores with WordPress skills in-house. Custom builds are for unique business models — subscriptions with complex rules, marketplaces, custom pricing logic. Don't custom-build what a platform already solves.",
      items: [
        "Shopify: fastest launch, least maintenance — best for most",
        "WooCommerce: content-driven SEO plays, WordPress familiarity",
        "Custom: unique checkout flows, marketplaces, complex pricing",
        "Budget the real totals: platform fees + apps + payment processing",
      ],
    },
    {
      num: "3",
      title: "Product Pages That Sell",
      color: "#06B6D4",
      body: "Your product page does the selling — treat it like a salesperson. The formula: benefit-led title, scannable description (benefits before features), multiple real photos including scale and use, honest reviews, and delivery/returns info visible without scrolling. Answer the questions that stop a purchase before the visitor has to ask.",
      items: [
        "Title: product + key benefit ('Organic Cotton Tee — Pre-Shrunk, UK Made')",
        "Description: benefits first, features second, specs in a table",
        "Photos: 5+ real images including in-use and scale reference",
        "Reviews with photos convert 2–3× better than text-only",
        "Delivery cost and returns visible on the product page, not buried",
      ],
    },
    {
      num: "4",
      title: "Checkout: Where Stores Bleed Money",
      color: "#10B981",
      body: "70% of carts are abandoned, and most abandonment happens at checkout. Every extra field, every surprise cost, every forced account loses buyers. Show total cost early, offer guest checkout, and put trust signals (payment logos, returns promise) directly at the payment step.",
      items: [
        "Guest checkout always — forced accounts kill conversions",
        "Show shipping costs before checkout, not at the final step",
        "One-page checkout where possible",
        "Abandoned cart emails recover 10–15% of lost carts — set them up day one",
        "Apple Pay / Google Pay — one-tap payment lifts mobile conversion significantly",
      ],
    },
    {
      num: "5",
      title: "Trust Signals (Why Buyers Hesitate)",
      color: "#F59E0B",
      body: "New stores have a trust problem: buyers can't verify you're real. Solve it visibly — real contact details with an address, clear returns policy, real reviews, secure payment badges, and an 'About' page with actual humans. Every element that proves a human is accountable reduces purchase hesitation.",
      items: [
        "Full contact details including a UK address and phone",
        "Returns policy in plain English, linked at checkout",
        "Real reviews — even 5 honest ones beat zero",
        "About page with faces and names",
        "HTTPS and recognised payment logos at payment step",
      ],
    },
    {
      num: "6",
      title: "Traffic Before Launch, Not After",
      color: "#8B5CF6",
      body: "Stores don't fail from bad products — they fail from no visitors. Start building your audience before launch: an email waitlist, social content showing the products, and outreach to communities where your customers gather. On launch day, email your list first — a warm audience converts 5–10× better than cold ads.",
      items: [
        "Email waitlist with a launch incentive (10% off first order)",
        "Social content: behind-the-scenes builds anticipation",
        "Communities: be genuinely helpful where your customers gather",
        "SEO foundations from day one: product titles and descriptions written for search",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="ecommerce-guide-uk-2026"
        title="E-commerce Guide 2026: How to Launch an Online Store That Actually Sells"
        description="Learn how to launch a profitable online store — validation, platform choice, product pages, checkout optimisation, trust signals and pre-launch traffic. The complete UK playbook."
        date="2026-04-20"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>April 20, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>11 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            E-commerce Guide: Launch a Store That Actually Sells
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            Most online stores fail for predictable reasons: no validation, a
            leaky checkout, and traffic that arrives after launch instead of
            before. This is the sequence that works — the same one behind every
            store we build.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#F59E0B]/20 to-[#EF4444]/20 border border-[#F59E0B]/30 rounded-2xl p-8 mb-12">
          <div className="flex items-baseline gap-3">
            <ShoppingCart className="text-[#F59E0B]" size={48} />
            <div>
              <p className="text-2xl font-bold text-white mb-2">
                The numbers that decide success
              </p>
              <p className="text-white/70 text-lg">
                Average UK e-commerce conversion: 1.8%. Top performers: 4.2%.
                The difference is process, not luck.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-8 mb-12">
          {steps.map((s) => (
            <div
              key={s.num}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8"
            >
              <div className="flex items-start gap-4 mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black shrink-0"
                  style={{ backgroundColor: s.color }}
                >
                  {s.num}
                </div>
                <h2 className="text-2xl font-bold text-white">{s.title}</h2>
              </div>
              <p className="text-white/70 leading-relaxed mb-4">{s.body}</p>
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <h4 className="text-white font-semibold text-sm mb-2">
                  Do this:
                </h4>
                <ul className="space-y-1.5">
                  {s.items.map((item) => (
                    <li
                      key={item}
                      className="text-white/60 text-sm flex items-start gap-2"
                    >
                      <CheckCircle
                        size={14}
                        className="text-green-400 mt-1 shrink-0"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">
            Features That Pay for Themselves
          </h2>
          <div className="space-y-3">
            {[
              [
                "Abandoned cart emails",
                "Recover 10–15% of lost carts — often the highest-ROI feature in e-commerce",
              ],
              [
                "One-page checkout",
                "Every removed step lifts conversion 5–10%",
              ],
              [
                "Product filtering & search",
                "Shoppers who use search convert 2–3× more",
              ],
              [
                "Reviews with photos",
                "Products with reviews convert 12–15% better",
              ],
              [
                "Apple Pay / Google Pay",
                "One-tap mobile payment — mobile is most of your traffic",
              ],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex flex-col sm:flex-row sm:items-center gap-2 py-3 border-b border-white/10"
              >
                <span className="text-white font-semibold sm:w-56 shrink-0">
                  {k}
                </span>
                <span className="text-white/60 text-sm">{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">
            The Mistakes That Kill New Stores
          </h2>
          <ul className="space-y-3">
            {[
              "Building for months before selling a single unit — validate first",
              "Hiding shipping costs until checkout — the #1 abandonment cause",
              "Stock photos only — buyers can't verify what they'll receive",
              "Launching with no traffic plan — 'build it and they will come' is not a strategy",
              "Ignoring mobile — most of your buyers are on phones",
            ].map((m, i) => (
              <li key={i} className="flex items-start gap-3 text-white/80">
                <span className="text-red-400 mt-1">✗</span>
                {m}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-linear-to-r from-[#F59E0B] to-[#EF4444] rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Launching a Store? Get the Platform Decision Right
          </h2>
          <p className="text-white/90 text-lg mb-6">
            Free 30-minute call: we'll recommend the right platform for your
            products and budget — honestly, even if the answer is DIY Shopify.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-white text-[#b45309] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
          >
            Book My Free E-commerce Call <ArrowRight size={20} />
          </a>
        </div>
      </article>

      <Footer />
    </div>
  );
}
