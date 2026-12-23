// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import {
  Clock,
  Calendar,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from "lucide-react";

export default function BlogPost() {
  const mistakes = [
    {
      title: "Ignoring Mobile-First Indexing",
      problem:
        "Google now primarily uses the mobile version of your site for indexing and ranking. Many businesses still optimize for desktop first.",
      solution:
        "Use responsive design, test mobile page speed, ensure mobile content matches desktop, and use Google's Mobile-Friendly Test tool.",
      impact: "Can drop rankings by 30-50%",
    },
    {
      title: "Slow Page Speed",
      problem:
        "Pages that take more than 3 seconds to load lose 50% of visitors. Google uses page speed as a ranking factor.",
      solution:
        "Compress images, minimize CSS/JS, use CDN, enable browser caching, implement lazy loading for images.",
      impact: "Direct ranking penalty + high bounce rates",
    },
    {
      title: "Poor Core Web Vitals",
      problem:
        "LCP (Largest Contentful Paint), FID (First Input Delay), and CLS (Cumulative Layout Shift) are critical ranking factors often ignored.",
      solution:
        "Optimize image sizes, reduce JavaScript execution time, ensure stable layouts, use proper image dimensions.",
      impact: "Lower rankings in competitive niches",
    },
    {
      title: "Thin or Duplicate Content",
      problem:
        "Content that's too short, copied from other sources, or duplicated across pages signals low quality to Google.",
      solution:
        "Write comprehensive 1500+ word articles, create unique content, use canonical tags, consolidate similar pages.",
      impact: "Google may not index pages or penalize entire site",
    },
    {
      title: "Missing or Poor Meta Descriptions",
      problem:
        "Meta descriptions don't directly affect rankings but drastically impact click-through rates from search results.",
      solution:
        "Write compelling 150-160 character descriptions with target keywords that encourage clicks. Make each page unique.",
      impact: "Lower CTR = fewer organic visitors",
    },
    {
      title: "Neglecting Technical SEO",
      problem:
        "Broken links, missing alt text, poor URL structure, no XML sitemap, and robots.txt errors.",
      solution:
        "Regular site audits, fix 404 errors, use descriptive URLs, submit sitemap to Google Search Console, add alt text to all images.",
      impact: "Search engines can't properly crawl or understand your site",
    },
    {
      title: "Keyword Stuffing",
      problem:
        "Overusing keywords unnaturally in an attempt to rank better. Google's algorithm is sophisticated enough to penalize this.",
      solution:
        "Use keywords naturally, focus on semantic variations, write for humans first, maintain 1-2% keyword density.",
      impact: "Google penalty or complete deindexing",
    },
    {
      title: "Ignoring Local SEO",
      problem:
        "Not optimizing for local search when serving a geographic area. Missing Google Business Profile, no local citations.",
      solution:
        "Claim and optimize Google Business Profile, get listed in local directories, use location-specific keywords, encourage reviews.",
      impact: "Missing out on 'near me' searches worth 76% of mobile traffic",
    },
    {
      title: "No Internal Linking Strategy",
      problem:
        "Pages exist in silos without connecting to related content. This wastes link equity and confuses search engines.",
      solution:
        "Link related blog posts, create pillar content with topic clusters, use descriptive anchor text, maintain logical site structure.",
      impact: "Lower authority distribution across site",
    },
    {
      title: "Not Updating Old Content",
      problem:
        "Outdated content signals to Google that your site isn't maintained, hurting overall authority.",
      solution:
        "Quarterly content audits, update statistics and examples, refresh outdated information, improve underperforming posts.",
      impact: "Gradual ranking decline for all pages",
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="seo-mistakes-killing-your-rankings-2025"
        title="10 SEO Mistakes That Are Killing Your Rankings in 2025"
        description="Are you making these critical SEO mistakes? Learn what's hurting your search rankings and exactly how to fix it."
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>December 5, 2025</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>12 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            10 SEO Mistakes That Are Killing Your Rankings in 2025
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            Are you making these critical SEO mistakes? Learn what's hurting
            your search rankings and exactly how to fix it.
          </p>
        </div>

        <div className="bg-red-500/20 border border-red-500/30 rounded-2xl p-8 mb-12">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="text-red-400" size={32} />
            <h2 className="text-2xl font-bold text-white">Warning!</h2>
          </div>
          <p className="text-white/80 text-lg leading-relaxed">
            Even one of these mistakes can dramatically impact your search
            visibility. If you're making multiple mistakes, you could be losing
            thousands of potential customers to competitors.
          </p>
        </div>

        <div className="prose prose-invert max-w-none">
          <div className="space-y-8 mb-12">
            {mistakes.map((mistake, index) => (
              <div
                key={index}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="shrink-0 w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center">
                    <XCircle className="text-red-400" size={20} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-white mb-2">
                      {index + 1}. {mistake.title}
                    </h3>
                    <div className="inline-block bg-red-500/20 text-red-400 px-3 py-1 rounded-full text-sm font-semibold mb-4">
                      Impact: {mistake.impact}
                    </div>
                  </div>
                </div>

                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-4">
                  <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                    <XCircle size={16} className="text-red-400" />
                    The Problem
                  </h4>
                  <p className="text-white/70">{mistake.problem}</p>
                </div>

                <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
                  <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                    <CheckCircle size={16} className="text-green-400" />
                    The Solution
                  </h4>
                  <p className="text-white/70">{mistake.solution}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-2xl p-8 mb-12">
            <h2 className="text-3xl font-bold text-white mb-6">
              Quick SEO Checklist for 2025
            </h2>
            <div className="space-y-3">
              {[
                "Run mobile-friendly test on all pages",
                "Check Core Web Vitals in Google Search Console",
                "Audit content for quality and uniqueness",
                "Update meta descriptions for all pages",
                "Fix all broken links and 404 errors",
                "Submit XML sitemap to search engines",
                "Add alt text to all images",
                "Set up Google Business Profile (if local)",
                "Implement internal linking strategy",
                "Schedule quarterly content updates",
              ].map((item, i) => (
                <label
                  key={i}
                  className="flex items-center gap-3 cursor-pointer"
                >
                  <input type="checkbox" className="w-5 h-5 text-[#9333EA]" />
                  <span className="text-white/80">{item}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-2xl p-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              Need Expert SEO Help?
            </h2>
            <p className="text-white/90 text-lg mb-6">
              Our SEO specialists can audit your site, identify issues, and
              implement proven strategies to boost your rankings.
            </p>
            <a
              href="/services/seo-marketing"
              className="inline-block bg-white text-[#9333EA] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
            >
              Get Free SEO Audit
            </a>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}
