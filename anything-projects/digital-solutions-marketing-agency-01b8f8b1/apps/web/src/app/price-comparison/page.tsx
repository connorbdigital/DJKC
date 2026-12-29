// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CheckCircle, XCircle, ArrowRight, Scale } from "lucide-react";

export default function PriceComparisonPage() {
  const comparisons = [
    {
      service: "Small Business Website",
      marketRange: "£1,200 – £5,000",
      ourPrice: "£795 – £1,595",
      marketAvg: "£2,500",
      ourAvg: "£1,195",
      savings: "52%",
      notes:
        "UK freelancers charge £500–£2,000; agencies £2,000–£5,000+. We deliver agency quality at freelancer prices because our process is productised.",
      included: [
        "5 pages, mobile responsive",
        "On-page SEO setup",
        "1 week delivery",
        "30-day support",
      ],
    },
    {
      service: "Professional Business Website",
      marketRange: "£3,000 – £10,000",
      ourPrice: "£1,595 – £3,995",
      marketAvg: "£5,500",
      ourAvg: "£2,795",
      savings: "49%",
      notes:
        "Mid-tier agency builds in the UK average £5,500. We include the same deliverables — premium design, blog, advanced SEO — without the agency overhead.",
      included: [
        "10 pages, premium design",
        "Blog + advanced SEO",
        "2–3 week delivery",
        "90-day support",
      ],
    },
    {
      service: "E-commerce Store",
      marketRange: "£5,000 – £15,000",
      ourPrice: "£1,995 – £7,500",
      marketAvg: "£8,000",
      ourAvg: "£4,750",
      savings: "41%",
      notes:
        "E-commerce builds carry hidden costs at most agencies (apps, themes, setup). Our quotes are fixed and all-inclusive.",
      included: [
        "Full store setup",
        "Payment integration",
        "Abandoned cart recovery",
        "Training included",
      ],
    },
    {
      service: "Mobile App (MVP)",
      marketRange: "£15,000 – £40,000",
      ourPrice: "£4,997 – £9,997",
      marketAvg: "£25,000",
      ourAvg: "£7,497",
      savings: "70%",
      notes:
        "Native development requires two codebases. Our React Native approach halves the cost with no user-visible difference for 90% of apps.",
      included: [
        "iOS + Android, one codebase",
        "App Store submission",
        "8–10 week delivery",
        "30 days support",
      ],
    },
    {
      service: "AI Automation (per workflow)",
      marketRange: "£3,000 – £12,000",
      ourPrice: "£1,497 – £5,997",
      marketAvg: "£6,500",
      ourAvg: "£3,747",
      savings: "42%",
      notes:
        "AI consultancies typically charge enterprise rates. Our productised workflows deliver the same outcomes for SME budgets.",
      included: [
        "Workflow audit included",
        "Custom AI build",
        "Team training",
        "Payback guarantee",
      ],
    },
    {
      service: "SEO (monthly)",
      marketRange: "£800 – £2,500/mo",
      ourPrice: "£499 – £1,997/mo",
      marketAvg: "£1,400/mo",
      ourAvg: "£997/mo",
      savings: "29%",
      notes:
        "SEO pricing varies wildly. We publish ours openly — most agencies hide theirs until after the sales call.",
      included: [
        "Technical SEO",
        "Content strategy",
        "Monthly reporting",
        "No lock-in contracts",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <Header />

      <div className="max-w-6xl mx-auto px-4 py-16">
        {/* Hero */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-[#10B981]/10 border border-[#10B981]/20 rounded-full px-4 py-2 mb-6">
            <Scale size={16} className="text-[#10B981]" />
            <span className="text-[#10B981] text-sm font-semibold">
              Transparent Pricing
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-white mb-4">
            Our Prices vs UK Market Rates
          </h1>
          <p className="text-lg text-white/60 max-w-2xl mx-auto">
            We publish our prices openly and compare them against typical UK
            agency and freelancer rates. No sales calls required to find out
            what things cost.
          </p>
        </div>

        {/* Comparison cards */}
        <div className="space-y-6 mb-14">
          {comparisons.map((c) => (
            <div
              key={c.service}
              className="bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-8"
            >
              <div className="flex flex-col lg:flex-row lg:items-start gap-6">
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-white mb-2">
                    {c.service}
                  </h2>
                  <p className="text-white/60 text-sm mb-4">{c.notes}</p>
                  <div className="flex flex-wrap gap-2">
                    {c.included.map((i) => (
                      <span
                        key={i}
                        className="flex items-center gap-1.5 text-xs text-white/60 bg-white/5 border border-white/10 rounded-full px-3 py-1"
                      >
                        <CheckCircle size={12} className="text-green-400" />
                        {i}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="lg:w-80 shrink-0">
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="bg-white/3 border border-white/8 rounded-xl p-3 text-center">
                      <div className="text-white/40 text-xs mb-1">
                        UK Market Average
                      </div>
                      <div className="text-white/70 font-bold line-through text-sm">
                        {c.marketAvg}
                      </div>
                      <div className="text-white/30 text-[10px] mt-1">
                        {c.marketRange}
                      </div>
                    </div>
                    <div
                      className="rounded-xl p-3 text-center border"
                      style={{
                        background: "rgba(16,185,129,0.08)",
                        borderColor: "rgba(16,185,129,0.25)",
                      }}
                    >
                      <div className="text-green-400 text-xs mb-1">
                        SiteBuildUp
                      </div>
                      <div className="text-white font-bold text-sm">
                        {c.ourAvg}
                      </div>
                      <div className="text-white/40 text-[10px] mt-1">
                        {c.ourPrice}
                      </div>
                    </div>
                  </div>
                  <div className="text-center bg-green-500/10 border border-green-500/25 rounded-xl py-2">
                    <span className="text-green-400 font-black text-lg">
                      Save {c.savings}
                    </span>
                    <span className="text-white/40 text-xs ml-2">
                      vs market average
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Why we're cheaper */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-14">
          <h2 className="text-2xl font-bold text-white mb-6">
            Why We're Cheaper (Without Being Cheap)
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {[
              {
                title: "Productised delivery",
                body: "Fixed-scope packages with proven processes are faster to deliver than bespoke quoting for every enquiry. We pass that efficiency on.",
              },
              {
                title: "No London office overhead",
                body: "Our team is UK-based but distributed. You don't pay for a Soho office or account managers who don't build anything.",
              },
              {
                title: "React Native, not native",
                body: "One codebase for iOS and Android halves app costs. For 90% of business apps, users can't tell the difference.",
              },
              {
                title: "AI-accelerated workflow",
                body: "We use AI tooling internally for scaffolding, testing and documentation — the savings show up in your quote.",
              },
            ].map(({ title, body }) => (
              <div key={title} className="flex items-start gap-3">
                <CheckCircle
                  size={20}
                  className="text-[#10B981] shrink-0 mt-0.5"
                />
                <div>
                  <h3 className="text-white font-bold mb-1">{title}</h3>
                  <p className="text-white/60 text-sm">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="bg-linear-to-r from-[#10B981]/20 to-[#06B6D4]/20 border border-[#10B981]/30 rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold text-white mb-3">
            Get a Fixed Quote in 24 Hours
          </h2>
          <p className="text-white/70 mb-6">
            Tell us what you need and we'll send a fixed-price quote — no hourly
            billing, no surprises, no obligation.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-linear-to-r from-[#10B981] to-[#06B6D4] text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-opacity"
          >
            Get My Fixed Quote <ArrowRight size={20} />
          </a>
        </div>
      </div>

      <Footer />
    </div>
  );
}
