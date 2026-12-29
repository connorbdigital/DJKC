// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import {
  Clock,
  Calendar,
  BarChart3,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export default function AnalyticsGuidePage() {
  const steps = [
    {
      num: "1",
      title: "Set Up GA4 Properly (Most Installations Are Half-Done)",
      color: "#9333EA",
      body: "Installing the GA4 tag is step one of ten. Without conversion events, GA4 shows traffic but not outcomes — like a shop counter that counts visitors but never sales. Define what a 'conversion' means for your business (enquiry submitted, consultation booked, phone clicked) and configure each as an event marked as a key conversion.",
      items: [
        "Install via Google Tag Manager for flexibility without code changes",
        "Mark key events as conversions: form submissions, bookings, phone clicks",
        "Enable enhanced conversions for better attribution",
        "Connect GA4 to Search Console for query data",
      ],
    },
    {
      num: "2",
      title: "Track the Events That Matter",
      color: "#4F46E5",
      body: "Default analytics track pageviews; businesses run on actions. The events worth tracking: every form start AND completion (abandonment points show where to fix), phone and email clicks, chat opens, quote calculator completions, and scroll depth on key pages. Each event answers a specific question about visitor behaviour.",
      items: [
        "Form events: start, complete, abandon — find your leak points",
        "Click-to-call and email clicks — for businesses where phones drive revenue",
        "Tool interactions: calculators, configurators, chat opens",
        "Video and scroll depth on landing pages — engagement signals",
      ],
    },
    {
      num: "3",
      title: "Search Console: Your Free SEO Data Source",
      color: "#06B6D4",
      body: "Search Console shows exactly which queries display your site, how often you're clicked, and your average position — data no other tool provides. The gold is in the gaps: queries with high impressions but low clicks mean your title isn't compelling; pages with positions 5–15 are your quickest ranking wins.",
      items: [
        "Weekly: queries with impressions but CTR under 2% — rewrite those titles",
        "Pages ranking 5–15: improve content depth and internal links to push to page 1",
        "Coverage report: any 'Discovered – not indexed' pages need attention",
        "Core Web Vitals report: real user speed data, not lab scores",
      ],
    },
    {
      num: "4",
      title: "Understand Conversion Paths (Not Just Last Clicks)",
      color: "#10B981",
      body: "Most conversions happen after multiple touches: a blog post read on Tuesday, a pricing page on Thursday, a booking on Saturday. GA4's conversion paths report shows this journey. Businesses that judge every channel on last-click attribution systematically under-invest in the content that starts journeys — usually blogs and SEO.",
      items: [
        "GA4 → Advertising → Conversion paths: see the real journey",
        "Expect organic search and direct to dominate first-touch",
        "Don't cut 'low performing' channels before checking their assist role",
        "Compare paths by conversion value, not just count",
      ],
    },
    {
      num: "5",
      title: "Build a Simple Weekly Dashboard",
      color: "#F59E0B",
      body: "Analytics only works if someone looks at it. A single dashboard with five numbers, checked weekly, beats a complex report nobody opens: sessions, conversions, conversion rate, top landing pages, and search impressions. Look for direction of travel, not daily noise — week-over-week trends are what matter.",
      items: [
        "Five metrics: sessions, conversions, CVR, top pages, impressions",
        "Look at 4-week trends, not daily fluctuations",
        "GA4's 'Reports snapshot' email or a Looker Studio dashboard (free)",
        "Same day each week — the habit is the point",
      ],
    },
    {
      num: "6",
      title: "Turn Data Into Decisions (The Only Point of Analytics)",
      color: "#8B5CF6",
      body: "Data without decisions is decoration. The loop: find the biggest gap (traffic without conversions, impressions without clicks, drop-offs in forms), form one hypothesis, make one change, measure for two weeks. This monthly rhythm — gap, hypothesis, change, measure — is how sites improve continuously instead of being redesigned expensively every three years.",
      items: [
        "Monthly: identify the single biggest gap in your funnel",
        "One hypothesis, one change, two weeks of measurement",
        "Keep what works, revert what doesn't — document both",
        "Quarterly: review the year's changes to see which improvements held",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="website-analytics-guide-2026"
        title="Website Analytics Guide 2026: GA4, Search Console & Data-Driven Decisions"
        description="Learn how to use website analytics properly — GA4 conversion events, Search Console insights, conversion paths, dashboards and turning data into decisions. The complete measurement guide."
        date="2026-06-08"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>June 8, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>10 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Website Analytics Guide: Turn Data Into Decisions
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            Most businesses have analytics; few use them. The difference is a
            system: the right events tracked, the right reports checked weekly,
            and a rhythm of turning gaps into changes. Here's that system, end
            to end.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#3B82F6]/20 to-[#06B6D4]/20 border border-[#3B82F6]/30 rounded-2xl p-8 mb-12">
          <div className="flex items-baseline gap-3">
            <BarChart3 className="text-[#3B82F6]" size={48} />
            <div>
              <p className="text-2xl font-bold text-white mb-2">
                The only analytics rule that matters
              </p>
              <p className="text-white/70 text-lg">
                Track outcomes, not activity. 100 visitors who convert beat
                10,000 who bounce — and only event tracking shows the
                difference.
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
            The Free Analytics Stack (Everything You Need Costs Nothing)
          </h2>
          <ul className="space-y-2">
            {[
              "GA4 — traffic, events, conversions, conversion paths",
              "Google Search Console — queries, positions, indexation, Core Web Vitals",
              "Google Tag Manager — event tracking without code changes",
              "Microsoft Clarity — free heatmaps and session recordings",
              "Looker Studio — free dashboards that pull all of it together",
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

        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">
            Analytics Mistakes That Mislead
          </h2>
          <ul className="space-y-3">
            {[
              "Judging channels on last-click attribution — kills investment in content and SEO",
              "Tracking pageviews as success metrics",
              "Reacting to daily noise instead of weekly trends",
              "No conversion events — traffic data with no outcome data",
              "Dashboards nobody opens — data without a habit changes nothing",
            ].map((m, i) => (
              <li key={i} className="flex items-start gap-3 text-white/80">
                <span className="text-red-400 mt-1">✗</span>
                {m}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-linear-to-r from-[#3B82F6] to-[#06B6D4] rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Not Sure What Your Data Is Telling You?
          </h2>
          <p className="text-white/90 text-lg mb-6">
            Free analytics review: we'll check your GA4 setup, find the gaps in
            your funnel, and show you the three changes most likely to grow
            revenue.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-white text-[#1d4ed8] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
          >
            Get My Free Analytics Review <ArrowRight size={20} />
          </a>
        </div>
      </article>

      <Footer />
    </div>
  );
}
