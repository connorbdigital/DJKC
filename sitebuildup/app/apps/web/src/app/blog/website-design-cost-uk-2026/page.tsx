// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import {
  Clock,
  Calendar,
  CheckCircle,
  TrendingUp,
  PoundSterling,
} from "lucide-react";

export default function WebDesignCostUKPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="website-design-cost-uk-2026"
        title="Website Design Cost UK 2026: Complete Price Guide (£795–£10,000+)"
        description="How much does website design cost in the UK in 2026? Real prices from £795 to £10,000+, what affects cost, freelancer vs agency rates, and how to avoid overpaying."
        date="2026-02-02"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>February 2, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>11 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Website Design Cost UK 2026: Complete Price Guide
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            How much should you actually pay for a website in the UK in 2026?
            Real agency prices, freelancer rates, what you get for your money —
            and the traps that make businesses overpay by thousands.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">Quick Answer</h2>
          <div className="flex items-baseline gap-3">
            <PoundSterling className="text-[#9333EA]" size={48} />
            <div>
              <p className="text-4xl font-bold text-white mb-2">
                £795 – £10,000+
              </p>
              <p className="text-white/70 text-lg">
                Most UK small businesses spend £1,595–£3,995 for a professional
                custom website
              </p>
            </div>
          </div>
        </div>

        <div className="prose prose-invert max-w-none">
          <h2 className="text-3xl font-bold text-white mb-6">
            UK Website Design Prices by Type (2026)
          </h2>

          <div className="space-y-6 mb-12">
            {[
              {
                type: "Small Business Website",
                price: "£795 – £1,595",
                timeline: "1–2 weeks",
                includes: [
                  "5–10 pages",
                  "Mobile responsive design",
                  "Contact forms",
                  "Basic on-page SEO",
                  "SSL certificate",
                  "1 week delivery",
                ],
                bestFor: "Trades, local services, startups, sole traders",
              },
              {
                type: "Professional Business Website",
                price: "£1,595 – £3,995",
                timeline: "2–3 weeks",
                includes: [
                  "10–15 pages",
                  "Custom design (no templates)",
                  "Blog/CMS included",
                  "Full SEO setup",
                  "Google Analytics 4",
                  "Conversion optimisation",
                ],
                bestFor:
                  "Consultants, clinics, B2B services, established businesses",
              },
              {
                type: "E-commerce Website",
                price: "£1,995 – £7,500",
                timeline: "3–6 weeks",
                includes: [
                  "Product catalogue setup",
                  "Stripe/PayPal checkout",
                  "Inventory management",
                  "Abandoned cart emails",
                  "Shipping configuration",
                  "Sales analytics",
                ],
                bestFor:
                  "Retailers, brands selling online, subscription businesses",
              },
              {
                type: "Custom Web Application",
                price: "£10,000 – £50,000+",
                timeline: "2–6 months",
                includes: [
                  "User accounts & dashboards",
                  "Database architecture",
                  "Third-party API integrations",
                  "Admin panels",
                  "Advanced security",
                  "Scalable infrastructure",
                ],
                bestFor: "SaaS products, marketplaces, booking platforms",
              },
            ].map((range, index) => (
              <div
                key={index}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8"
              >
                <div className="flex items-start justify-between mb-4 flex-wrap gap-4">
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">
                      {range.type}
                    </h3>
                    <div className="text-sm text-white/60">
                      ⏱️ {range.timeline}
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-[#9333EA]">
                    {range.price}
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-white font-semibold mb-3">Includes:</h4>
                    <ul className="space-y-2">
                      {range.includes.map((f, i) => (
                        <li
                          key={i}
                          className="text-white/70 text-sm flex items-start gap-2"
                        >
                          <span className="text-green-400 mt-1">✓</span>
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold mb-3">Best for:</h4>
                    <p className="text-white/70">{range.bestFor}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <h2 className="text-3xl font-bold text-white mb-6">
            Freelancer vs Agency vs DIY: What UK Businesses Actually Pay
          </h2>

          <div className="overflow-x-auto mb-12">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/20">
                  <th className="text-left py-3 px-4 text-white font-semibold">
                    Option
                  </th>
                  <th className="text-left py-3 px-4 text-white font-semibold">
                    Typical Cost
                  </th>
                  <th className="text-left py-3 px-4 text-white font-semibold">
                    Timeline
                  </th>
                  <th className="text-left py-3 px-4 text-white font-semibold">
                    Best For
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  [
                    "DIY builder (Wix/Squarespace)",
                    "£10–50/month",
                    "1–2 weeks (your time)",
                    "Very simple sites, testing an idea",
                  ],
                  [
                    "Freelancer (UK)",
                    "£500–£2,500",
                    "2–6 weeks",
                    "Simple sites on a tight budget",
                  ],
                  [
                    "Small agency (like SiteBuildUp)",
                    "£795–£3,995",
                    "1–3 weeks",
                    "Businesses that need results, not just a site",
                  ],
                  [
                    "Large agency (London)",
                    "£5,000–£25,000+",
                    "6–16 weeks",
                    "Complex corporate projects",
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
            5 Factors That Change the Price
          </h2>

          <div className="space-y-4 mb-12">
            {[
              {
                title: "1. Custom design vs templates",
                body: "Template-based sites cost £500–£1,500. Fully custom design costs £1,595–£5,000+ but converts 2–3× better because it's built around your customers, not a generic layout.",
              },
              {
                title: "2. Number of pages",
                body: "Each page needs design, copy and build time. A 5-page site and a 30-page site can differ by £2,000+. Most small businesses need 5–10 pages.",
              },
              {
                title: "3. Functionality",
                body: "Contact forms are standard. Bookings, payments, member logins, calculators and CRM integrations each add £300–£2,000.",
              },
              {
                title: "4. Content",
                body: "Professional copywriting (£300–£1,500) and photography (£200–£1,500) are often forgotten. DIY content saves money but usually converts worse.",
              },
              {
                title: "5. SEO and speed",
                body: "Basic SEO is standard. Technical SEO, schema markup and Core Web Vitals optimisation add £500–£2,000 but directly affect Google rankings.",
              },
            ].map((f, i) => (
              <div
                key={i}
                className="bg-white/5 border border-white/10 rounded-xl p-6"
              >
                <h3 className="text-xl font-bold text-white mb-2">{f.title}</h3>
                <p className="text-white/70">{f.body}</p>
              </div>
            ))}
          </div>

          <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-2xl p-8 mb-12">
            <h2 className="text-2xl font-bold text-white mb-4">
              Red Flags: When You're Overpaying
            </h2>
            <ul className="space-y-3">
              {[
                "Paying £5,000+ for a 5-page brochure site with no custom functionality",
                "Monthly 'maintenance' fees over £150/month with no clear deliverables",
                "No CMS access — if you can't edit your own content, you're locked in",
                "No contract specifying who owns the design and code",
                "Quotes that don't itemise what you're paying for",
              ].map((r, i) => (
                <li key={i} className="flex items-start gap-3 text-white/80">
                  <span className="text-red-400 mt-1">✗</span>
                  {r}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-2xl p-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              Get a Fixed-Price Quote in 24 Hours
            </h2>
            <p className="text-white/90 text-lg mb-6">
              We publish our prices because we're confident they're fair. Book a
              free call and get an itemised, fixed-price quote — no hourly
              billing, no surprises.
            </p>
            <a
              href="/book-consultation"
              className="inline-block bg-white text-[#9333EA] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
            >
              Get My Free Quote
            </a>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}
