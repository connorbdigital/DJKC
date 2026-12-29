// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import { Clock, Calendar, Code2, CheckCircle, ArrowRight } from "lucide-react";

export default function SchemaMarkupGuidePage() {
  const types = [
    {
      num: "1",
      title: "LocalBusiness Schema (For Any Business With a Location)",
      color: "#9333EA",
      body: "This is the highest-impact schema for UK service businesses. It tells Google your name, address, phone, opening hours, service area and rating in machine-readable form — which feeds map results, the local pack, and those star ratings in search. Without it, Google guesses. With it, you control the facts.",
      items: [
        "Include: name, telephone, email, full postal address, opening hours",
        "Add priceRange (£–££££) and areaServed for the regions you cover",
        "aggregateRating (your real rating and review count) enables star display",
        "Validate with Google's Rich Results Test before going live",
      ],
    },
    {
      num: "2",
      title: "Article Schema (For Every Blog Post)",
      color: "#4F46E5",
      body: "Article schema tells search engines and AI engines who wrote a post, when it was published, and what it's about. This is what makes your content citable — AI search engines increasingly skip pages without clear authorship and dates because they can't verify freshness or authority.",
      items: [
        "headline, description, and a canonical mainEntityOfPage URL",
        "author as an Organization or Person with a real name",
        "datePublished AND dateModified — keep both current when you refresh",
        "publisher with a logo URL for brand attribution",
      ],
    },
    {
      num: "3",
      title: "FAQ Schema (Win Extra Search Results Space)",
      color: "#06B6D4",
      body: "FAQ schema can make your questions and answers appear directly under your search result — expanding your footprint on the results page and pushing competitors down. It works best on pages that genuinely answer common buyer questions: services, pricing, and product pages.",
      items: [
        "Mark up 3–8 real questions per page — ones customers actually ask",
        "Answers must be visible on the page (schema mirrors content, never hides it)",
        "Keep answers under ~50 words each for snippet display",
        "Don't mark up promotional content as FAQ — Google penalises misuse",
      ],
    },
    {
      num: "4",
      title: "WebSite Schema (Site-Wide Identity)",
      color: "#10B981",
      body: "The simplest schema — name and URL — but it anchors your site's identity across Google's knowledge graph. It takes two minutes and helps connect your brand entity to your domain, which supports branded search results and knowledge panels over time.",
      items: [
        "name and url at minimum",
        "Add SearchAction if you have on-site search (enables sitelinks search box)",
        "One WebSite schema per site, in the global layout",
      ],
    },
    {
      num: "5",
      title: "Service and Product Schema (For Money Pages)",
      color: "#F59E0B",
      body: "Service schema describes what you offer, with pricing and service area. For e-commerce, Product schema with offers, price and availability unlocks rich results showing price and stock directly in search — proven click-through boosters for commercial queries.",
      items: [
        "Service: type, provider, areaServed, offers with price or priceRange",
        "Product: name, image, description, offers with price, currency, availability",
        "Aggregate rating on products (from real reviews) shows stars in results",
        "Keep prices in schema synced with on-page prices — mismatches cause warnings",
      ],
    },
    {
      num: "6",
      title: "Validate, Monitor, Maintain",
      color: "#8B5CF6",
      body: "Broken schema is worse than no schema — it can trigger manual warnings. Validate every page type with the Rich Results Test, then monitor Search Console's Enhancements reports monthly. When you redesign or migrate, re-validate everything: schema breaks silently during rebuilds.",
      items: [
        "Rich Results Test: validate every template (home, service, blog, product)",
        "Search Console → Enhancements: check monthly for errors and warnings",
        "Re-validate after every redesign or platform change",
        "Fix warnings within a week — they often precede lost rich results",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="schema-markup-guide-2026"
        title="Schema Markup Guide 2026: Structured Data That Wins Rich Results"
        description="Learn how to add schema markup step by step — LocalBusiness, Article, FAQ, Product and Service schema with exact fields, validation and monitoring. The complete structured data guide."
        date="2026-05-04"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>May 4, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>10 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Schema Markup Guide: Structured Data That Wins Rich Results
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            Schema is the cheat code most UK business sites skip:
            machine-readable context that unlocks star ratings, FAQ expansions
            and map results. This guide covers the five types that matter, with
            the exact fields for each.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-2xl p-8 mb-12">
          <div className="flex items-baseline gap-3">
            <Code2 className="text-[#9333EA]" size={48} />
            <div>
              <p className="text-2xl font-bold text-white mb-2">
                What schema actually does
              </p>
              <p className="text-white/70 text-lg">
                It translates your content into a language search engines parse
                with zero ambiguity — who you are, what you offer, what it
                costs, and whether you're any good.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-8 mb-12">
          {types.map((t) => (
            <div
              key={t.num}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8"
            >
              <div className="flex items-start gap-4 mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black shrink-0"
                  style={{ backgroundColor: t.color }}
                >
                  {t.num}
                </div>
                <h2 className="text-2xl font-bold text-white">{t.title}</h2>
              </div>
              <p className="text-white/70 leading-relaxed mb-4">{t.body}</p>
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <h4 className="text-white font-semibold text-sm mb-2">
                  The specifics:
                </h4>
                <ul className="space-y-1.5">
                  {t.items.map((item) => (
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
            The Schema This Site Runs (Check It Yourself)
          </h2>
          <p className="text-white/70 mb-4">
            View the page source of any page on this site and search for
            "application/ld+json" — you'll find:
          </p>
          <ul className="space-y-2">
            {[
              "LocalBusiness schema in the global layout — address, phone, hours, 4.9 rating, service areas",
              "WebSite schema anchoring the brand entity",
              "Article schema on all 25+ blog posts — author, publish date, publisher logo",
              "Every post validated so AI search engines can cite authorship and freshness",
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
            Schema Mistakes That Cause Penalties
          </h2>
          <ul className="space-y-3">
            {[
              "Marking up reviews that don't exist on the page — the fastest route to a manual action",
              "FAQ schema on promotional content Google considers advertising",
              "Prices in schema that don't match on-page prices",
              "Copy-pasting another site's schema with their business details still in it (happens constantly)",
              "Adding schema once and never re-validating after redesigns",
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
            Want Rich Results for Your Site?
          </h2>
          <p className="text-white/90 text-lg mb-6">
            We implement and validate complete schema coverage — LocalBusiness,
            Article, FAQ and Service — as standard in every build and SEO
            package.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-white text-[#9333EA] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
          >
            Get My Free SEO Audit <ArrowRight size={20} />
          </a>
        </div>
      </article>

      <Footer />
    </div>
  );
}
