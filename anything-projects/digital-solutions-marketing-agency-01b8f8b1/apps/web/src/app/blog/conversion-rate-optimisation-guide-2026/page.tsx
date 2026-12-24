// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import { Clock, Calendar, Target, CheckCircle, ArrowRight } from "lucide-react";

export default function ConversionGuidePage() {
  const principles = [
    {
      num: "1",
      title: "One Page, One Job",
      color: "#9333EA",
      body: "Every page needs a single primary action. When a page offers 'Book a Call', 'Download the Guide', 'View Pricing' and 'Follow Us' equally, visitors choose none. Decide what the #1 action is, make it visually dominant, and demote everything else to text links. Pages with one clear action convert 2–3× better than pages with four equal ones.",
      items: [
        "Pick one primary action per page",
        "Make it the most visually prominent element",
        "Demote secondary actions to quiet text links",
        "Remove anything that competes for the same click",
      ],
    },
    {
      num: "2",
      title: "Specific Beats Clever",
      color: "#4F46E5",
      body: "'We build digital experiences' says nothing. '5-page websites in 1 week from £795' makes a promise a visitor can evaluate. Specificity — real numbers, real timeframes, real prices — is the cheapest conversion lift available because it costs nothing but courage. Vague copy forces visitors to guess, and guessing visitors leave.",
      items: [
        "Prices on the site: hiding pricing loses more visitors than it scares",
        "Timeframes: 'delivered in 2 weeks' beats 'fast delivery'",
        "Numbers: '750+ projects' beats 'hundreds of projects'",
        "Test: could a competitor copy your headline word-for-word? Then it's too generic",
      ],
    },
    {
      num: "3",
      title: "Proof Next to Every Claim",
      color: "#06B6D4",
      body: "Every claim needs evidence within eye-sight of it. A testimonial buried on a separate page does nothing for the pricing page where doubt happens. Put a review, a number, a logo, or a case study result directly beside each major claim and each call-to-action button.",
      items: [
        "Star rating and review count near every CTA button",
        "Client logos above the fold, not hidden on an 'About' page",
        "Case study numbers ('+312% ROI') beside service descriptions",
        "Real photos over stock — faces of actual people outperform models",
      ],
    },
    {
      num: "4",
      title: "Reduce Friction Ruthlessly",
      color: "#10B981",
      body: "Every form field, every click, every second of load time loses people. The average form converts at 4% but forms with 3 fields convert at 25%. Ask only for what you need to start a conversation — name and email is enough for most enquiries. Everything else can be asked after they've raised their hand.",
      items: [
        "Forms: 3 fields maximum for first contact",
        "One-step checkout where possible; show progress on multi-step",
        "No forced account creation before purchase",
        "Show what happens after submission ('We reply within 2 hours')",
      ],
    },
    {
      num: "5",
      title: "Handle Objections Before They're Asked",
      color: "#F59E0B",
      body: "Visitors arrive with the same doubts: 'Will it work for my business?', 'What if I hate it?', 'Are there hidden costs?' An FAQ section isn't filler — it's objection-handling at scale. List the real questions (the uncomfortable ones), answer them honestly, and place them where the doubt occurs.",
      items: [
        "FAQ section on every money page, not just a dedicated page",
        "Answer the price objection directly ('from £795, fixed quote')",
        "Guarantees near the buy button, not in the footer",
        "Show the process — unknown processes feel risky, known ones don't",
      ],
    },
    {
      num: "6",
      title: "Test With Real Data, Not Opinions",
      color: "#8B5CF6",
      body: "The fastest way to waste money is redesigning based on the loudest opinion in the room. Install analytics, watch session recordings, run a heatmap tool for a month, and let behaviour tell you what to change. Fix the pages with the most traffic and the worst conversion first — that's where improvements pay the most.",
      items: [
        "GA4 installed with conversion events tracked",
        "Heatmaps/recordings on your top 3 pages (Microsoft Clarity is free)",
        "Prioritise fixes by traffic × conversion gap, not by opinion",
        "One change at a time so you know what caused what",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="conversion-rate-optimisation-guide-2026"
        title="Conversion Rate Optimisation Guide 2026: Turn Visitors into Customers"
        description="Learn how to double your website conversion rate without more traffic — the 6 CRO principles agencies use, with exact tactics, benchmarks and free tools."
        date="2026-04-06"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>April 6, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>10 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Conversion Rate Optimisation Guide: Turn Visitors into Customers
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            Doubling your conversion rate is the same as doubling your traffic —
            except it's free. These are the 6 principles we apply to every
            client site, with the exact tactics and the free tools to do it
            yourself.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#EC4899]/20 to-[#9333EA]/20 border border-[#EC4899]/30 rounded-2xl p-8 mb-12">
          <div className="flex items-baseline gap-3">
            <Target className="text-[#EC4899]" size={48} />
            <div>
              <p className="text-2xl font-bold text-white mb-2">
                The maths that makes CRO the best investment
              </p>
              <p className="text-white/70 text-lg">
                1,000 visitors at 1.5% = 15 leads. The same 1,000 at 3% = 30
                leads. Same traffic, same spend, double the customers.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-8 mb-12">
          {principles.map((p) => (
            <div
              key={p.num}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8"
            >
              <div className="flex items-start gap-4 mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black shrink-0"
                  style={{ backgroundColor: p.color }}
                >
                  {p.num}
                </div>
                <h2 className="text-2xl font-bold text-white">{p.title}</h2>
              </div>
              <p className="text-white/70 leading-relaxed mb-4">{p.body}</p>
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <h4 className="text-white font-semibold text-sm mb-2">
                  Do this:
                </h4>
                <ul className="space-y-1.5">
                  {p.items.map((item) => (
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

        <div className="overflow-x-auto mb-12">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 px-4 text-white font-bold">
                  Industry
                </th>
                <th className="text-center py-3 px-4 text-white font-bold">
                  Average CVR
                </th>
                <th className="text-center py-3 px-4 text-[#EC4899] font-bold">
                  Top 10%
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {[
                ["Professional Services", "2.5%", "5.0%"],
                ["E-commerce (UK)", "1.8%", "4.2%"],
                ["SaaS", "3.0%", "7.0%"],
                ["B2B Services", "1.5%", "3.5%"],
                ["Healthcare", "3.5%", "6.0%"],
              ].map(([ind, avg, top]) => (
                <tr key={ind}>
                  <td className="py-3 px-4 text-white/70">{ind}</td>
                  <td className="py-3 px-4 text-center text-white/60">{avg}</td>
                  <td className="py-3 px-4 text-center text-[#EC4899] font-bold">
                    {top}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">
            The CRO Choices This Site Makes
          </h2>
          <ul className="space-y-2">
            {[
              "Prices published openly — specific beats clever",
              "One primary action per page (book a consultation), everything else secondary",
              "Proof beside claims: ratings, project counts and case study numbers near CTAs",
              "Objection-handling FAQs on service pages",
              "Free tools (ROI calculator, quote calculator) that demonstrate value before asking",
            ].map((item) => (
              <li
                key={item}
                className="text-white/60 text-sm flex items-start gap-2"
              >
                <CheckCircle
                  size={14}
                  className="text-[#10B981] mt-1 shrink-0"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-linear-to-r from-[#EC4899] to-[#9333EA] rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Want to Know Why Visitors Aren't Converting?
          </h2>
          <p className="text-white/90 text-lg mb-6">
            Free conversion audit: we'll review your site against these 6
            principles and give you the top 5 fixes ranked by impact.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-white text-[#be185d] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
          >
            Get My Free Conversion Audit <ArrowRight size={20} />
          </a>
        </div>
      </article>

      <Footer />
    </div>
  );
}
