// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import {
  Clock,
  Calendar,
  Network,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export default function TechnicalSeoGuidePage() {
  const areas = [
    {
      num: "1",
      title: "Site Architecture (The 3-Click Rule)",
      color: "#9333EA",
      body: "Every important page should be reachable within three clicks of the homepage. Architecture is the skeleton everything else hangs on: a flat, logical structure spreads authority evenly and helps crawlers find everything. The common failure is orphaned pages — pages that exist but nothing links to them, so Google never finds them.",
      items: [
        "Homepage → main sections → detail pages: three levels maximum",
        "Every page linked from at least one other page (no orphans)",
        "Navigation mirrors your business structure, not your org chart",
        "Breadcrumbs on deep pages for users and crawlers",
      ],
    },
    {
      num: "2",
      title: "URL Structure (Boring Wins)",
      color: "#4F46E5",
      body: "URLs should be readable by humans and descriptive for machines: /services/website-design beats /services?id=42. Keep them lowercase, hyphen-separated, and stable — changing URLs breaks rankings and requires redirects. Decide your structure once, then never change it casually.",
      items: [
        "Lowercase, hyphens, no dates or random IDs",
        "Descriptive: the URL should hint at the page content",
        "Stable: avoid URL changes; if unavoidable, 301-redirect old to new",
        "One canonical version of every page (pick https + no trailing slash and stick to it)",
      ],
    },
    {
      num: "3",
      title: "Internal Linking (Your Hidden Ranking Lever)",
      color: "#06B6D4",
      body: "Internal links pass authority between your own pages and tell Google what's related. Most sites under-link: the blog is an island, service pages never reference each other. A deliberate internal linking structure is free, entirely in your control, and one of the highest-leverage SEO activities there is.",
      items: [
        "Every blog post links to 2–3 relevant service pages",
        "Service pages link to related blog posts and case studies",
        "Use descriptive anchor text ('website design pricing guide', not 'click here')",
        "Fix or redirect broken internal links monthly",
      ],
    },
    {
      num: "4",
      title: "Redirects and Error Handling",
      color: "#10B981",
      body: "Broken links and redirect chains leak authority and frustrate users. Audit quarterly: every 404 gets fixed or redirected, every redirect chain gets collapsed to a single hop. A clean redirect map is invisible when done right — and a ranking leak when done wrong.",
      items: [
        "404s: fix the link or 301-redirect to the closest relevant page",
        "Redirect chains: A→B→C becomes A→C",
        "Never redirect everything to the homepage — Google treats it as a soft 404",
        "Custom 404 page with navigation and search, so lost visitors recover",
      ],
    },
    {
      num: "5",
      title: "Crawl Budget and Indexation Control",
      color: "#F59E0B",
      body: "Google allocates each site a crawl budget — how many pages it will crawl per visit. Wasted crawl on test pages, parameter URLs and duplicates means less attention for money pages. robots.txt blocks the junk, canonicals consolidate duplicates, and sitemaps point crawlers at what matters.",
      items: [
        "robots.txt: block admin, internal search results, test and staging pages",
        "Canonicals: consolidate print versions, parameter variants, duplicates",
        "noindex: tag pages that should never appear in results (thank-you pages, internal tools)",
        "Sitemap: only include pages you actually want indexed — check it's not listing junk",
      ],
    },
    {
      num: "6",
      title: "Monitoring (Catch Problems Before Rankings Drop)",
      color: "#8B5CF6",
      body: "Technical SEO fails silently — a broken sitemap or accidental noindex can cost weeks of visibility before anyone notices. Set up monitoring so problems surface in days: Search Console for indexation and errors, monthly crawls for broken links, and alerts for significant traffic drops.",
      items: [
        "Search Console: check Coverage and Core Web Vitals reports monthly",
        "Quarterly: full crawl with a tool like Screaming Frog (free up to 500 URLs)",
        "Analytics alert on 20%+ traffic drops week-over-week",
        "After any site change: verify key pages still indexable",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="technical-seo-guide-2026"
        title="Technical SEO Guide 2026: Site Architecture, Internal Links & Crawlability"
        description="Learn technical SEO step by step — site architecture, URL structure, internal linking, redirects, crawl budget and monitoring. The complete technical playbook for UK businesses."
        date="2026-05-18"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>May 18, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>12 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Technical SEO Guide: Architecture, Links &amp; Crawlability
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            Technical SEO is the difference between a site Google can read and
            one it guesses about. These six areas cover everything — and none of
            them require writing new content.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#06B6D4]/20 to-[#3B82F6]/20 border border-[#06B6D4]/30 rounded-2xl p-8 mb-12">
          <div className="flex items-baseline gap-3">
            <Network className="text-[#06B6D4]" size={48} />
            <div>
              <p className="text-2xl font-bold text-white mb-2">
                Why technical SEO first
              </p>
              <p className="text-white/70 text-lg">
                Content and links built on broken foundations leak value. Fix
                the plumbing, then everything else compounds.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-8 mb-12">
          {areas.map((a) => (
            <div
              key={a.num}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8"
            >
              <div className="flex items-start gap-4 mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black shrink-0"
                  style={{ backgroundColor: a.color }}
                >
                  {a.num}
                </div>
                <h2 className="text-2xl font-bold text-white">{a.title}</h2>
              </div>
              <p className="text-white/70 leading-relaxed mb-4">{a.body}</p>
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <h4 className="text-white font-semibold text-sm mb-2">
                  Do this:
                </h4>
                <ul className="space-y-1.5">
                  {a.items.map((item) => (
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
            This Site's Technical Setup (Check It Yourself)
          </h2>
          <ul className="space-y-2">
            {[
              "Flat architecture: every page within 3 clicks of the homepage",
              "Descriptive, stable URLs: /services/website-design, /blog/seo-guide-uk-2026",
              "robots.txt blocking admin, API and private areas while welcoming crawlers",
              "XML sitemap listing every indexable page, submitted to Search Console",
              "Internal links from every blog post to relevant service pages",
              "Custom 404 handling with navigation back to key pages",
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
            Technical Mistakes That Quietly Kill Rankings
          </h2>
          <ul className="space-y-3">
            {[
              "Orphaned pages — published, linked from nowhere, never indexed",
              "Redirect chains left to accumulate over years of changes",
              "Test or staging pages left indexable, splitting crawl budget",
              "Sitemaps listing 404s and redirects — tells Google your data is stale",
              "Site migrations without redirect maps — the single most expensive SEO mistake",
            ].map((m, i) => (
              <li key={i} className="flex items-start gap-3 text-white/80">
                <span className="text-red-400 mt-1">✗</span>
                {m}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-linear-to-r from-[#06B6D4] to-[#3B82F6] rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Get a Full Technical SEO Audit
          </h2>
          <p className="text-white/90 text-lg mb-6">
            We crawl your site, check all six areas, and deliver a prioritised
            fix list — free, with no obligation.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-white text-[#0e7490] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
          >
            Get My Free Technical Audit <ArrowRight size={20} />
          </a>
        </div>
      </article>

      <Footer />
    </div>
  );
}
