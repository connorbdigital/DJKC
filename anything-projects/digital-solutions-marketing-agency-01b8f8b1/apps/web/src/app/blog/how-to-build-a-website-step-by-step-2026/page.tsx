// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import { Clock, Calendar, Globe, CheckCircle, ArrowRight } from "lucide-react";

export default function HowToBuildAWebsitePage() {
  const steps = [
    {
      num: "1",
      title: "Define the Goal of the Site",
      color: "#9333EA",
      body: "Before any design work, write one sentence: 'This website exists to get visitors to ___.' Fill the blank with a specific action — book a call, request a quote, buy a product. Every decision after this step gets measured against that sentence. Sites without a single primary action convert at half the rate of sites with one.",
      checklist: [
        "Write your one-sentence goal",
        "Identify the #1 action a visitor should take",
        "List the 3 pages that path requires (usually Home, Service, Contact)",
      ],
    },
    {
      num: "2",
      title: "Research Competitors Before Designing",
      color: "#4F46E5",
      body: "Open the websites of your 5 closest competitors and note: what they say in their headline, how many clicks to contact, what they hide (pricing, process). Your site wins by being clearer, not fancier. Screenshot the best element from each competitor — you are building a swipe file, not copying.",
      checklist: [
        "Audit 5 competitor sites",
        "Note their headline formulas",
        "Find what none of them show (that's your advantage)",
      ],
    },
    {
      num: "3",
      title: "Plan Pages and Structure (Sitemap)",
      color: "#06B6D4",
      body: "Most small business sites need only 5–8 pages: Home, Services (one per main service), About, Contact, and optionally Blog and Pricing. More pages isn't better — every page must have a job. Sketch each page as boxes on paper before opening any tool: header, headline, proof, call to action.",
      checklist: [
        "List every page with its single job",
        "Sketch each page layout on paper",
        "Decide the navigation order (max 6 items)",
      ],
    },
    {
      num: "4",
      title: "Write the Words Before the Design",
      color: "#10B981",
      body: "Copy first, design second — always. The headline formula that works: [Outcome] for [Audience] without [Pain]. Example: 'More qualified leads for UK trades without paying for ads.' Write each page as: headline, subheadline, 3 proof points, one call to action. If the words don't convince on paper, no design will save them.",
      checklist: [
        "Write headlines using the outcome formula",
        "Add one proof point per claim (number, review, case)",
        "One primary call to action per page",
      ],
    },
    {
      num: "5",
      title: "Choose Your Build Method",
      color: "#F59E0B",
      body: "Three honest options: a DIY builder (Wix/Squarespace — £10–50/month, fine for very simple sites), WordPress (flexible but needs maintenance), or a custom build (Next.js — fastest, best SEO, from £795 with an agency). Choose based on how important Google rankings are: the more your business depends on being found, the more a custom build pays for itself.",
      checklist: [
        "DIY builder: simple brochure needs",
        "WordPress: content-heavy sites with in-house editors",
        "Custom Next.js: rankings and speed matter",
      ],
    },
    {
      num: "6",
      title: "Build Mobile-First",
      color: "#8B5CF6",
      body: "Over 60% of UK traffic is mobile, and Google indexes the mobile version of your site first. Design the phone layout before the desktop one. Thumb rule: every button important enough to matter must be reachable with a thumb and at least 44px tall. Test on a real phone, not just by shrinking the browser window.",
      checklist: [
        "Design phone layout first",
        "Buttons 44px minimum, thumb-reachable",
        "Test on a real device before launch",
      ],
    },
    {
      num: "7",
      title: "Set Up the Technical Basics",
      color: "#EC4899",
      body: "Five things every site needs on day one: an SSL certificate (the padlock — free via Let's Encrypt), Google Analytics 4, Google Search Console verified, a sitemap.xml submitted, and page titles/descriptions written for every page. Skip these and you're invisible to Google no matter how good the site looks.",
      checklist: [
        "HTTPS enabled",
        "GA4 + Search Console connected",
        "Sitemap submitted",
        "Unique title + description per page",
      ],
    },
    {
      num: "8",
      title: "Test, Launch, Improve",
      color: "#3B82F6",
      body: "Before launch: click every link, submit every form, load the site on slow 3G (Chrome DevTools can simulate this), and run PageSpeed Insights — aim for 90+. After launch, the real work starts: check Search Console weekly, and improve one page per month based on what visitors actually do. A website is a process, not a project.",
      checklist: [
        "Test all links and forms",
        "PageSpeed score 90+",
        "Monthly improvement habit",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="how-to-build-a-website-step-by-step-2026"
        title="How to Build a Website in 2026: Complete Step-by-Step Guide for UK Businesses"
        description="Learn how to build a website step by step in 2026 — planning, copy, design, technical setup and launch. The exact 8-step process used by professional agencies, free to follow."
        date="2026-03-16"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>March 16, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>12 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            How to Build a Website in 2026: The Complete Step-by-Step Guide
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            This is the exact 8-step process we use to build client websites —
            written out so you can follow it yourself. Whether you DIY it or
            hand it to an agency, you'll know what good looks like at every
            stage.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-2xl p-8 mb-12">
          <div className="flex items-baseline gap-3">
            <Globe className="text-[#9333EA]" size={48} />
            <div>
              <p className="text-2xl font-bold text-white mb-2">
                The process in one line
              </p>
              <p className="text-white/70 text-lg">
                Goal → Research → Structure → Words → Build → Mobile → Technical
                → Launch &amp; Improve
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-8 mb-12">
          {steps.map((step) => (
            <div
              key={step.num}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8"
            >
              <div className="flex items-start gap-4 mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black shrink-0"
                  style={{ backgroundColor: step.color }}
                >
                  {step.num}
                </div>
                <h2 className="text-2xl font-bold text-white">{step.title}</h2>
              </div>
              <p className="text-white/70 leading-relaxed mb-4">{step.body}</p>
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <h4 className="text-white font-semibold text-sm mb-2">
                  Do this:
                </h4>
                <ul className="space-y-1.5">
                  {step.checklist.map((c) => (
                    <li
                      key={c}
                      className="text-white/60 text-sm flex items-start gap-2"
                    >
                      <CheckCircle
                        size={14}
                        className="text-green-400 mt-1 shrink-0"
                      />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">
            The 4 Mistakes That Kill Most DIY Websites
          </h2>
          <ul className="space-y-3">
            {[
              "Designing before writing the words — pretty sites with nothing to say don't convert",
              "Writing for yourself instead of the customer — 'we are passionate about...' says nothing",
              "Skipping the technical setup — no sitemap or titles means invisible to Google",
              "Launching and never touching it again — sites decay, rankings drop, content goes stale",
            ].map((m, i) => (
              <li key={i} className="flex items-start gap-3 text-white/80">
                <span className="text-red-400 mt-1">✗</span>
                {m}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Want This Done For You?
          </h2>
          <p className="text-white/90 text-lg mb-6">
            We build websites using exactly this process, starting from £795
            with 1-week delivery. Free consultation, fixed price, no surprises.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-white text-[#9333EA] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
          >
            Book My Free Consultation <ArrowRight size={20} />
          </a>
        </div>
      </article>

      <Footer />
    </div>
  );
}
