// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import { Clock, Calendar, Search, CheckCircle, ArrowRight } from "lucide-react";

export default function SeoGuide2026Page() {
  const pillars = [
    {
      num: "1",
      title: "Technical Foundations (Get These Right First)",
      color: "#9333EA",
      body: "Search engines can't rank what they can't read. Before writing a single word of content, make sure the plumbing works: a robots.txt that welcomes crawlers, an XML sitemap listing every page, one canonical URL per page, HTTPS everywhere, and clean URLs that describe their content. These take an afternoon to set up and quietly affect every ranking for years.",
      items: [
        "robots.txt — tells crawlers what's allowed (and blocks admin/private pages)",
        "sitemap.xml — a map of every page you want indexed, submitted to Search Console",
        "Canonical tags — prevent duplicate-content confusion between URL variations",
        "HTTPS — confirmed ranking signal; browsers shame sites without it",
        "Mobile-first — Google indexes your phone layout, so it must be complete",
      ],
    },
    {
      num: "2",
      title: "Keyword Research That Finds Buyers, Not Browsers",
      color: "#4F46E5",
      body: "The biggest keyword mistake is chasing volume. 'Website' has massive search volume but zero buying intent. 'Website design cost UK' has a fraction of the volume but the searcher is weeks away from hiring someone. Map every page to one commercial-intent keyword, and use informational keywords for blog posts that feed those pages.",
      items: [
        "Commercial intent: 'cost', 'pricing', 'agency', 'company', 'near me' — target with service pages",
        "Informational intent: 'how to', 'what is', 'guide' — target with blog posts",
        "Check what actually ranks: if page 1 is all homepages, a blog post won't crack it (and vice versa)",
        "One primary keyword per page — two pages fighting for the same term cancel each other out",
      ],
    },
    {
      num: "3",
      title: "On-Page Optimisation (Where Keywords Actually Go)",
      color: "#06B6D4",
      body: "Keyword placement matters more than keyword density. Each page needs its primary keyword in exactly five places: the title tag (near the front), the meta description, the H1, the first 100 words, and one H2. Write naturally everywhere else — Google's language models understand synonyms and related concepts far better than exact-match repetition.",
      items: [
        "Title tag: 50–60 characters, keyword first, brand last",
        "Meta description: 150–160 characters written as an ad, not a summary",
        "H1: one per page, contains the keyword naturally",
        "Descriptive alt text on every meaningful image",
        "Internal links: 3–5 per page to related pages, with descriptive anchor text",
      ],
    },
    {
      num: "4",
      title: "Content Depth (Why 1,500 Words Beats 500)",
      color: "#10B981",
      body: "Thin content is the most common reason good-looking sites don't rank. A 300-word service page can't answer every question a buyer has, so Google ranks competitors who do. The fix isn't padding — it's completeness. Cover what it is, who it's for, what it costs, how long it takes, common objections, and what happens next. Answer the follow-up questions before they're asked.",
      items: [
        "Service pages: 800–1,500 words covering scope, process, pricing, FAQs",
        "Blog posts: 1,200–2,500 words with original data, examples, or frameworks",
        "Structure for scanners: H2 every 200–300 words, lists, tables, bold key facts",
        "Update quarterly — refresh dates, stats, and examples to keep content current",
      ],
    },
    {
      num: "5",
      title: "Structured Data (The Cheat Code Most Sites Skip)",
      color: "#F59E0B",
      body: "Schema markup is machine-readable context that tells search engines exactly what your content is. LocalBusiness schema gets you map results with stars. Article schema gets author and date shown in results. FAQ schema can win extra space on the results page. Most UK small business sites have none — adding it is a genuine competitive edge that takes an hour.",
      items: [
        "LocalBusiness schema: name, address, phone, hours, rating — for local pack results",
        "Article schema: author, datePublished, headline — for content credibility",
        "FAQ schema: common questions — can appear directly in search results",
        "Validate everything with Google's Rich Results Test before publishing",
      ],
    },
    {
      num: "6",
      title: "Page Speed (The Ranking Factor You Can Feel)",
      color: "#8B5CF6",
      body: "Google's Core Web Vitals are a confirmed ranking signal, and they're also what visitors feel. Largest Contentful Paint under 2.5 seconds, input delay under 200ms, layout shift under 0.1. The usual culprits: oversized images, heavy JavaScript, and slow hosting. Compress every image to WebP, load scripts only when needed, and measure with PageSpeed Insights monthly.",
      items: [
        "Images: WebP format, sized to their display dimensions, lazy-loaded below the fold",
        "Fonts: load only the weights you use, with font-display: swap",
        "Scripts: defer anything not needed for first paint",
        "Test monthly: PageSpeed Insights, aim 90+ on mobile",
      ],
    },
    {
      num: "7",
      title: "Authority Building (Links and Mentions)",
      color: "#EC4899",
      body: "Links remain one of the strongest ranking signals, but the game has changed. One link from a relevant industry site beats fifty directory listings. The sustainable approach: create things worth linking to (original data, free tools, genuinely useful guides), then tell people about them. Local press, industry publications, and partner businesses are all realistic sources for small businesses.",
      items: [
        "Create linkable assets: original statistics, free calculators, definitive guides",
        "Get listed where your customers actually look — industry bodies, local directories",
        "Partner mentions: suppliers, clients, complementary businesses",
        "Never buy links — penalties cost more than the shortcut saves",
      ],
    },
    {
      num: "8",
      title: "Measure and Iterate (The Habit That Compounds)",
      color: "#3B82F6",
      body: "SEO is a loop, not a launch. Weekly: check Search Console for pages losing clicks and queries gaining impressions. Monthly: update one underperforming page, add one internal link, fix one technical issue. Quarterly: audit content for staleness and refresh the top 10 pages. Small consistent improvements beat annual overhauls every time.",
      items: [
        "Weekly: Search Console — find queries with impressions but low clicks (improve those titles)",
        "Monthly: refresh one page, add internal links, check Core Web Vitals",
        "Quarterly: content audit — update or consolidate anything outdated",
        "Track rankings for your 10 money keywords, but judge success on leads, not positions",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="seo-guide-uk-2026"
        title="The Complete SEO Guide for UK Businesses 2026: Rank Higher Step by Step"
        description="Learn how SEO actually works in 2026 — technical setup, keyword research, on-page optimisation, structured data, page speed and link building. The complete playbook, free."
        date="2026-03-23"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>March 23, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>14 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            The Complete SEO Guide for UK Businesses (2026)
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            This is the exact SEO playbook we run on client sites — and on our
            own. Eight pillars, in the order that matters, with the specific
            actions for each. Follow it and you'll out-rank competitors who "do
            SEO" as a buzzword.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#10B981]/20 to-[#06B6D4]/20 border border-[#10B981]/30 rounded-2xl p-8 mb-12">
          <div className="flex items-baseline gap-3">
            <Search className="text-[#10B981]" size={48} />
            <div>
              <p className="text-2xl font-bold text-white mb-2">
                How SEO actually works in one paragraph
              </p>
              <p className="text-white/70 text-lg">
                Google wants to show the most helpful, trustworthy, fast result
                for every search. Your job is to prove all three: technically
                readable (pillar 1), matched to what buyers search (2–3),
                genuinely complete (4), machine-understandable (5), fast (6),
                and endorsed by others (7) — then keep improving (8).
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-8 mb-12">
          {pillars.map((p) => (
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
                  The specifics:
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

        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">
            How This Site Practices What It Preaches
          </h2>
          <p className="text-white/70 mb-4">
            Everything in this guide is live on the site you're reading right
            now — check it yourself:
          </p>
          <ul className="space-y-2">
            {[
              "robots.txt at /robots.txt — welcoming crawlers, blocking private pages",
              "sitemap.xml at /sitemap.xml — every page and post listed",
              "llms.txt at /llms.txt — structured summary for AI search engines",
              "Article schema on every blog post — author and publish date included",
              "LocalBusiness schema with address, hours and rating in the footer code",
              "Keyword-targeted titles on every page, written for buyers not browsers",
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
            5 SEO Tactics to Avoid in 2026
          </h2>
          <ul className="space-y-3">
            {[
              "Buying links — penalties cost more than the shortcut saves",
              "AI-generating pages at scale with no editing — Google's spam policies target this directly",
              "Keyword stuffing — density stopped mattering a decade ago; placement and depth matter",
              "Chasing volume over intent — 50 buyers beat 5,000 browsers",
              "Set-and-forget — rankings decay without quarterly refreshes",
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
            Want Us to Run This Playbook on Your Site?
          </h2>
          <p className="text-white/90 text-lg mb-6">
            Free SEO audit: we'll show you exactly where your site stands on all
            8 pillars, what your competitors are doing, and the fastest wins
            first.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-white text-[#0d9488] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
          >
            Get My Free SEO Audit <ArrowRight size={20} />
          </a>
        </div>
      </article>

      <Footer />
    </div>
  );
}
