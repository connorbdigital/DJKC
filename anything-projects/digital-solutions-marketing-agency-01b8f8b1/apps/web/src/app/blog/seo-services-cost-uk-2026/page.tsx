// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import { Clock, Calendar, TrendingUp, CheckCircle } from "lucide-react";

export default function SEOCostUKPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="seo-services-cost-uk-2026"
        title="SEO Services Cost UK 2026: Monthly Pricing & What's Worth Paying For"
        description="How much do SEO services cost in the UK in 2026? Agency vs freelancer monthly pricing, what you get at each level, red flags, and realistic timelines to page 1."
        date="2026-02-23"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>February 23, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>9 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            SEO Services Cost UK 2026: Monthly Pricing Guide
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            SEO pricing is opaque on purpose. Here's what UK businesses actually
            pay, what you should get at each price point, and how to spot the
            agencies that will waste 6 months of your budget.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#10B981]/20 to-[#06B6D4]/20 border border-[#10B981]/30 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">Quick Answer</h2>
          <div className="flex items-baseline gap-3">
            <TrendingUp className="text-[#10B981]" size={48} />
            <div>
              <p className="text-4xl font-bold text-white mb-2">
                £499 – £2,500/mo
              </p>
              <p className="text-white/70 text-lg">
                Most UK small businesses pay £500–£1,000/month for effective SEO
              </p>
            </div>
          </div>
        </div>

        <div className="prose prose-invert max-w-none">
          <h2 className="text-3xl font-bold text-white mb-6">
            UK SEO Monthly Pricing by Level (2026)
          </h2>

          <div className="space-y-6 mb-12">
            {[
              {
                tier: "Local SEO",
                price: "£499/mo",
                includes: [
                  "Google Business Profile optimisation",
                  "Local keyword targeting",
                  "Citation building (directories)",
                  "Review generation strategy",
                  "Monthly report",
                ],
                bestFor:
                  "Trades, local clinics, restaurants, single-location businesses",
                timeline: "Results in 2–4 months",
              },
              {
                tier: "Growth SEO",
                price: "£997/mo",
                includes: [
                  "Full technical SEO",
                  "Content strategy and briefs",
                  "Link building",
                  "Competitor gap analysis",
                  "Bi-weekly calls",
                ],
                bestFor:
                  "National ambitions, competitive keywords, lead generation",
                timeline: "Results in 3–6 months",
              },
              {
                tier: "Dominate SEO",
                price: "£1,997/mo",
                includes: [
                  "Enterprise technical SEO",
                  "2–4 content pieces/month produced",
                  "Digital PR and authority links",
                  "PPC management included",
                  "Custom dashboards",
                ],
                bestFor: "Established businesses in competitive niches",
                timeline: "Results in 3–6 months",
              },
            ].map((t, i) => (
              <div
                key={i}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8"
              >
                <div className="flex items-start justify-between mb-4 flex-wrap gap-4">
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">
                      {t.tier}
                    </h3>
                    <div className="text-sm text-[#10B981] font-semibold">
                      {t.timeline}
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-[#10B981]">
                    {t.price}
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-white font-semibold mb-3">Includes:</h4>
                    <ul className="space-y-2">
                      {t.includes.map((f, j) => (
                        <li
                          key={j}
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
                    <p className="text-white/70">{t.bestFor}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <h2 className="text-3xl font-bold text-white mb-6">
            How Long Until Page 1? (Honest Timelines)
          </h2>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-12">
            <div className="space-y-4">
              {[
                ["Low competition local keywords", "2–4 months"],
                ["National keywords with commercial intent", "4–8 months"],
                [
                  "Highly competitive keywords (insurance, finance, legal)",
                  "8–18 months",
                ],
                [
                  "New website (under 6 months old)",
                  "Add 2–3 months to all of the above",
                ],
              ].map(([k, v], i) => (
                <div
                  key={i}
                  className="flex justify-between items-center py-2 border-b border-white/10"
                >
                  <span className="text-white/70">{k}</span>
                  <span className="text-white font-semibold">{v}</span>
                </div>
              ))}
            </div>
            <p className="text-white/60 text-sm mt-4">
              ⚠️ Anyone promising page 1 in 30 days is either lying or using
              techniques that will get your site penalised.
            </p>
          </div>

          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-8 mb-12">
            <h2 className="text-2xl font-bold text-white mb-4">
              Red Flags: SEO You Shouldn't Pay For
            </h2>
            <ul className="space-y-3">
              {[
                "Guaranteed #1 rankings — nobody can guarantee Google results",
                "Prices under £300/month — that's 2–3 hours of work; nothing meaningful gets done",
                "No access to your own data — you should own your Analytics and Search Console",
                "Secret tactics they won't explain — you're entitled to know what you're paying for",
                "Long contracts (12+ months) with no exit clause",
                "1000 directories for £99 — these links are worthless or harmful",
              ].map((r, i) => (
                <li key={i} className="flex items-start gap-3 text-white/80">
                  <span className="text-red-400 mt-1">✗</span>
                  {r}
                </li>
              ))}
            </ul>
          </div>

          <h2 className="text-3xl font-bold text-white mb-6">
            SEO vs Google Ads: Where Should Your Budget Go?
          </h2>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-12">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/20">
                    <th className="text-left py-3 px-4 text-white font-semibold">
                      Factor
                    </th>
                    <th className="text-left py-3 px-4 text-white font-semibold">
                      SEO
                    </th>
                    <th className="text-left py-3 px-4 text-white font-semibold">
                      Google Ads
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Time to results", "3–6 months", "Days"],
                    [
                      "Cost over 12 months",
                      "£6,000–£24,000",
                      "£12,000–£60,000+ (in competitive niches)",
                    ],
                    [
                      "Stops working when you stop paying",
                      "No — compounds",
                      "Yes — immediately",
                    ],
                    [
                      "Click-through trust",
                      "Higher (users trust organic)",
                      "Lower (users see 'Ad' label)",
                    ],
                    [
                      "Best for",
                      "Long-term growth",
                      "Immediate leads, testing offers",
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
            <p className="text-white/70 mt-4">
              <strong className="text-white">The smart play:</strong> Ads for
              immediate leads while SEO compounds underneath. At month 6+ you
              can taper ads as organic takes over.
            </p>
          </div>

          <div className="bg-linear-to-r from-[#10B981] to-[#06B6D4] rounded-2xl p-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              Free SEO Audit of Your Website
            </h2>
            <p className="text-white/90 text-lg mb-6">
              We'll show you exactly why you're not ranking, what your
              competitors are doing, and the fastest path to page 1 — free, no
              obligation.
            </p>
            <a
              href="/book-consultation"
              className="inline-block bg-white text-[#0d9488] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
            >
              Get My Free SEO Audit
            </a>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}
