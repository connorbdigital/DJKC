// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import { Clock, Calendar, MapPin, CheckCircle, ArrowRight } from "lucide-react";

export default function LocalSeoGuidePage() {
  const steps = [
    {
      num: "1",
      title: "Google Business Profile (The Foundation)",
      color: "#9333EA",
      body: "For local searches, your Google Business Profile IS your listing — it feeds the map pack, knowledge panels and 'near me' results. Most profiles are half-complete. A fully optimised profile with categories, services, photos, posts and regular review responses outperforms most paid ads for local intent searches.",
      items: [
        "Complete every field: categories, services, attributes, description",
        "Primary category = your main service; secondary categories for the rest",
        "Add photos monthly — profiles with fresh photos get more requests",
        "Use Google Posts for offers and updates — they appear in your listing",
      ],
    },
    {
      num: "2",
      title: "NAP Consistency (Name, Address, Phone)",
      color: "#4F46E5",
      body: "Google cross-references your business details across the web. If your website says one phone number, a directory says another and your Facebook a third, Google's confidence in your data drops — and so do your local rankings. One exact format, used everywhere, is the goal.",
      items: [
        "Pick one exact format for name, address and phone",
        "Use it identically: website footer, contact page, GBP, all directories",
        "Schema markup on your site should match GBP exactly",
        "Fix inconsistencies on major directories first (Yell, Thomson, industry bodies)",
      ],
    },
    {
      num: "3",
      title: "Local Keywords and Location Pages",
      color: "#06B6D4",
      body: "Local intent searches ('website design Manchester', 'accountant near me') need pages that prove local relevance. If you serve multiple towns, a dedicated page per area — with genuinely local content, not swapped-out place names — captures searches a generic page can't.",
      items: [
        "Service + location in titles: 'Website Design in Manchester | Brand'",
        "Location pages need real local content: case studies, testimonials, area specifics",
        "Never duplicate a page and swap the town name — Google filters duplicates",
        "Embed your map and list the areas you serve in text, not just images",
      ],
    },
    {
      num: "4",
      title: "Reviews (The Local Ranking Multiplier)",
      color: "#10B981",
      body: "Reviews affect local rankings in three ways: quantity, velocity (recent reviews matter more), and your responses. A business with 40 reviews and recent replies outranks one with 120 stale ones. The system matters more than the ask — make reviewing a natural part of finishing a job.",
      items: [
        "Ask every happy customer — timing: right after a win, with a direct link",
        "Reply to every review, positive or negative, within a week",
        "Never buy or incentivise Google reviews — it violates policy and gets reviews removed",
        "Showcase reviews on your website with schema markup for star display",
      ],
    },
    {
      num: "5",
      title: "Local Citations and Directories",
      color: "#F59E0B",
      body: "Citations — your business details on other websites — are a confirmed local ranking factor. Quality beats quantity: a handful of authoritative listings (industry bodies, local chambers, major directories) outperform hundreds of spammy ones. Consistency matters more than volume.",
      items: [
        "Priority: Google Business Profile, then major directories, then industry-specific",
        "Local chambers of commerce and trade bodies carry real weight",
        "Ensure every citation matches your NAP format exactly",
        "Skip paid '500 directories' packages — low-quality links can hurt",
      ],
    },
    {
      num: "6",
      title: "Track Local Performance",
      color: "#8B5CF6",
      body: "Local SEO has its own metrics: map pack rankings, GBP views and actions (calls, direction requests, website clicks), and local landing page traffic. Check GBP insights monthly — the actions data tells you which photos, posts and services actually drive customer behaviour.",
      items: [
        "Track map pack positions for your priority 'service + location' terms",
        "GBP insights monthly: calls, direction requests, website clicks",
        "Watch which photos and posts get engagement — do more of what works",
        "Call tracking (with a tracking number) if phone leads matter to your business",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="local-seo-guide-uk-2026"
        title="Local SEO Guide UK 2026: Rank in the Map Pack and 'Near Me' Searches"
        description="Learn how local SEO works — Google Business Profile optimisation, NAP consistency, location pages, reviews and citations. The complete local search playbook for UK businesses."
        date="2026-05-25"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>May 25, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>10 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Local SEO Guide: Win the Map Pack and 'Near Me' Searches
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            76% of people who search for a local business on their phone visit
            one within a day. Local SEO puts you in front of those searches —
            and it's winnable for small businesses even against big brands.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#10B981]/20 to-[#06B6D4]/20 border border-[#10B981]/30 rounded-2xl p-8 mb-12">
          <div className="flex items-baseline gap-3">
            <MapPin className="text-[#10B981]" size={48} />
            <div>
              <p className="text-2xl font-bold text-white mb-2">
                The local ranking trio
              </p>
              <p className="text-white/70 text-lg">
                Google weighs three things for local results: relevance (do you
                match the search), distance (how close), and prominence (how
                well-known and reviewed). You control two of the three.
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
            This Site's Local Setup (Check It Yourself)
          </h2>
          <ul className="space-y-2">
            {[
              "LocalBusiness schema with full address, phone, hours and 4.9 rating",
              "Geo coordinates in schema for map relevance",
              "areaServed listing all regions covered (GB, US, AU, CA, IE)",
              "Consistent NAP in footer, contact page and schema",
              "Review count and rating marked up for star display in results",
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
            Local SEO Mistakes That Cost Rankings
          </h2>
          <ul className="space-y-3">
            {[
              "Different phone numbers on website, GBP and directories",
              "Location pages that are the same text with swapped town names",
              "Ignoring reviews — or responding defensively to negative ones",
              "Keyword stuffing the business name in GBP ('Best Cheap Web Design London Ltd')",
              "Fake addresses or virtual offices outside your real service area",
            ].map((m, i) => (
              <li key={i} className="flex items-start gap-3 text-white/80">
                <span className="text-red-400 mt-1">✗</span>
                {m}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-linear-to-r from-[#10B981] to-[#06B6D4] rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Want the Map Pack for Your Area?
          </h2>
          <p className="text-white/90 text-lg mb-6">
            Free local SEO audit: we'll check your GBP, citations and local
            rankings, and show you exactly what's holding you back.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-white text-[#0d9488] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
          >
            Get My Free Local Audit <ArrowRight size={20} />
          </a>
        </div>
      </article>

      <Footer />
    </div>
  );
}
