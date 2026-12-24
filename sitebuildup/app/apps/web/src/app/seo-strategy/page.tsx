// @ts-nocheck
"use client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  Search,
  Globe,
  TrendingUp,
  Target,
  Link2,
  FileText,
  BarChart3,
  CheckCircle,
  ArrowRight,
  Clock,
  Star,
  Zap,
  Shield,
  MapPin,
} from "lucide-react";

// This is a sellable SEO strategy page — both for prospects AND as a service you can sell
const PILLARS = [
  {
    icon: Search,
    title: "Technical SEO",
    color: "from-[#4F46E5] to-[#06B6D4]",
    priority: "Foundation",
    items: [
      "Core Web Vitals (LCP, CLS, FID) — Google ranking factor",
      "Site speed under 2 seconds on mobile",
      "Mobile-first indexing compliance",
      "Canonical URLs — no duplicate content penalties",
      "XML sitemap + robots.txt configuration",
      "Structured data (Schema.org) for rich results",
      "HTTPS + SSL certificate",
      "Crawl budget optimisation",
      "404 error resolution",
      "Hreflang tags for international sites",
    ],
  },
  {
    icon: FileText,
    title: "On-Page SEO",
    color: "from-[#9333EA] to-[#4F46E5]",
    priority: "High Impact",
    items: [
      "Keyword research (intent-driven, not volume-chasing)",
      "Title tags under 60 characters with primary keyword",
      "Meta descriptions that drive click-through rate",
      "H1/H2/H3 heading hierarchy",
      "Internal linking strategy",
      "Image alt text + WebP compression",
      "URL structure: short, descriptive, keyword-rich",
      "Content freshness — update signals to Google",
      "Featured snippet optimisation",
      "FAQ schema for voice search",
    ],
  },
  {
    icon: Globe,
    title: "International / Global SEO",
    color: "from-[#10B981] to-[#06B6D4]",
    priority: "Growth",
    items: [
      "Hreflang tags for UK/US/AU/CA/IE variants",
      "Country-specific subdirectories (e.g. /us/, /au/)",
      "Local currency + pricing per market",
      "Geotargeted content (US: 'agency', UK: 'agency')",
      "Google Search Console — property per country",
      "Time zone-aware content (holidays, events)",
      "Local phone numbers per country",
      "International link building (country-specific domains)",
    ],
  },
  {
    icon: Link2,
    title: "Off-Page SEO & Authority",
    color: "from-[#F59E0B] to-[#EF4444]",
    priority: "Long-term",
    items: [
      "Link building: quality over quantity (DR50+ sites)",
      "Guest posting on industry publications",
      "Digital PR — get featured in news",
      "Local citations (Google Business, Yell, Bing Places)",
      "Social signals (shares, mentions)",
      "Brand mentions (even unlinked ones help)",
      "Competitor backlink analysis + gap filling",
      "Broken link building",
    ],
  },
  {
    icon: MapPin,
    title: "Local SEO",
    color: "from-[#EF4444] to-[#9333EA]",
    priority: "Quick Wins",
    items: [
      "Google Business Profile — fully optimised",
      "Consistent NAP (Name, Address, Phone) everywhere",
      "Service area pages (city + county targeting)",
      "Local keyword targeting ('web design Manchester')",
      "Google Reviews strategy — get 50+ 5-star reviews",
      "Local schema markup",
      "Apple Maps + Bing Places listings",
    ],
  },
  {
    icon: BarChart3,
    title: "Content & Authority",
    color: "from-[#8B5CF6] to-[#EC4899]",
    priority: "Ongoing",
    items: [
      "Pillar content strategy (1 big guide per service)",
      "Supporting blog posts (cluster content)",
      "2 blog posts per week minimum",
      "Video content (YouTube + site embed)",
      "Infographics for backlink bait",
      "Case studies with specific metrics",
      "Industry statistics / data posts",
      "E-E-A-T signals (Experience, Expertise, Authority, Trust)",
    ],
  },
];

const TIMELINE = [
  {
    month: "Month 1–2",
    title: "Foundation",
    tasks: [
      "Technical audit & fixes",
      "Keyword mapping",
      "Google Business setup",
      "Schema markup implementation",
    ],
    color: "from-[#4F46E5] to-[#06B6D4]",
  },
  {
    month: "Month 3–4",
    title: "On-Page Optimisation",
    tasks: [
      "Meta tags & headings",
      "Content audit & refresh",
      "Internal linking",
      "URL structure fixes",
    ],
    color: "from-[#9333EA] to-[#4F46E5]",
  },
  {
    month: "Month 5–6",
    title: "Content & Links",
    tasks: [
      "Blog publishing (2/week)",
      "Link outreach starts",
      "Local citations built",
      "PR campaign begins",
    ],
    color: "from-[#10B981] to-[#9333EA]",
  },
  {
    month: "Month 7–12",
    title: "Scale & Dominate",
    tasks: [
      "Advanced link building",
      "International expansion",
      "Conversion optimisation",
      "Competitor gap attacks",
    ],
    color: "from-[#F59E0B] to-[#10B981]",
  },
];

/* Facts about the offer, not invented outcomes — the traffic/ranking/lead
   percentages that stood here were never measured. */
const RESULTS = [
  { metric: "£499", label: "SEO retainer from", timeframe: "per month" },
  { metric: "30 min", label: "Free strategy call", timeframe: "no obligation" },
  { metric: "2019", label: "Founded", timeframe: "UK based" },
  { metric: "37", label: "Published prices", timeframe: "no hourly billing" },
];

export default function SEOStrategyPage() {
  return (
    <div className="min-h-screen bg-[#070714]">
      <Header />
      <main className="pt-24">
        {/* Hero */}
        <section className="py-20 px-4 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-linear-to-b from-[#10B981]/10 via-[#9333EA]/5 to-transparent pointer-events-none" />
          <div className="max-w-5xl mx-auto relative">
            <div className="inline-flex items-center gap-2 bg-[#10B981]/20 border border-[#10B981]/30 rounded-full px-4 py-2 mb-6">
              <TrendingUp size={16} className="text-[#10B981]" />
              <span className="text-white/80 text-sm font-medium">
                Complete SEO & Global Strategy
              </span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
              The SEO Playbook
              <br />
              <span className="bg-linear-to-r from-[#10B981] to-[#06B6D4] bg-clip-text text-transparent">
                That Actually Works
              </span>
            </h1>
            <p className="text-white/60 text-xl max-w-3xl mx-auto mb-10 leading-relaxed">
              The exact strategy we use to rank clients #1 on Google — covering
              UK, US, Australia, and every global market. From technical
              foundations to content that converts.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a
                href="/book-consultation"
                className="inline-flex items-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-opacity shadow-xl"
              >
                Get This Strategy For My Business <ArrowRight size={18} />
              </a>
              <a
                href="/services/seo-marketing"
                className="inline-flex items-center gap-2 bg-white/10 text-white px-8 py-4 rounded-xl font-bold hover:bg-white/15 transition-colors"
              >
                View SEO Packages
              </a>
            </div>
          </div>
        </section>

        {/* Results */}
        <section className="py-8 px-4 border-y border-white/5">
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
            {RESULTS.map((r) => (
              <div key={r.label} className="text-center">
                <div className="text-4xl font-black text-white mb-1">
                  {r.metric}
                </div>
                <div className="text-[#9333EA] font-semibold text-sm">
                  {r.label}
                </div>
                <div className="text-white/40 text-xs">{r.timeframe}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 6 Pillars */}
        <section className="py-20 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-black text-white mb-4">
                The 6 Pillars of SEO Domination
              </h2>
              <p className="text-white/60 text-lg max-w-2xl mx-auto">
                Miss any one of these and you leave money on the table. Get all
                6 right and you become untouchable.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-all"
                  >
                    <div className="flex items-start gap-3 mb-5">
                      <div
                        className={`w-10 h-10 rounded-xl bg-linear-to-br ${pillar.color} flex items-center justify-center shrink-0`}
                      >
                        <Icon size={20} className="text-white" />
                      </div>
                      <div>
                        <h3 className="text-white font-black text-lg">
                          {pillar.title}
                        </h3>
                        <span
                          className={`text-xs font-semibold bg-linear-to-r ${pillar.color} bg-clip-text text-transparent`}
                        >
                          {pillar.priority}
                        </span>
                      </div>
                    </div>
                    <ul className="space-y-2">
                      {pillar.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-sm text-white/70"
                        >
                          <CheckCircle
                            size={13}
                            className="text-green-400 shrink-0 mt-0.5"
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Global SEO section */}
        <section className="py-16 px-4 border-t border-white/10">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-black text-white mb-4">
                🌍 Global SEO — Ranking Worldwide
              </h2>
              <p className="text-white/60 text-lg max-w-2xl mx-auto">
                Targeting multiple countries isn't twice the work — it's a
                multiplier on your traffic.
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <h3 className="text-white font-black text-xl mb-4">
                  Top Global Markets for UK Agencies
                </h3>
                <div className="space-y-3">
                  {[
                    {
                      flag: "🇬🇧",
                      market: "United Kingdom",
                      term: "/uk/ or .co.uk",
                      note: "Home market, highest intent",
                    },
                    {
                      flag: "🇺🇸",
                      market: "United States",
                      term: "/us/ subdirectory",
                      note: "10x larger search volume",
                    },
                    {
                      flag: "🇦🇺",
                      market: "Australia",
                      term: "/au/ subdirectory",
                      note: "Strong demand, lower competition",
                    },
                    {
                      flag: "🇨🇦",
                      market: "Canada",
                      term: "/ca/ subdirectory",
                      note: "Similar culture, easy wins",
                    },
                    {
                      flag: "🇮🇪",
                      market: "Ireland",
                      term: "/ie/ subdirectory",
                      note: "Tech hub, high budgets",
                    },
                    {
                      flag: "🇦🇪",
                      market: "UAE / Dubai",
                      term: "/ae/ subdirectory",
                      note: "Premium clients, high prices",
                    },
                  ].map((m) => (
                    <div
                      key={m.market}
                      className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0"
                    >
                      <span className="text-2xl">{m.flag}</span>
                      <div className="flex-1">
                        <div className="text-white font-medium text-sm">
                          {m.market}
                        </div>
                        <div className="text-white/40 text-xs">{m.term}</div>
                      </div>
                      <div className="text-[#9333EA] text-xs font-medium">
                        {m.note}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                  <h3 className="text-white font-bold mb-3">
                    Hreflang Setup (Done Right)
                  </h3>
                  <div className="bg-black/40 rounded-xl p-4 font-mono text-xs text-green-400 overflow-x-auto">
                    {`<link rel="alternate" hreflang="en-gb" href="https://sitebuildup.co.uk/" />
<link rel="alternate" hreflang="en-us" href="https://sitebuildup.co.uk/us/" />
<link rel="alternate" hreflang="en-au" href="https://sitebuildup.co.uk/au/" />
<link rel="alternate" hreflang="en-ca" href="https://sitebuildup.co.uk/ca/" />
<link rel="alternate" hreflang="x-default" href="https://sitebuildup.co.uk/" />`}
                  </div>
                  <p className="text-white/40 text-xs mt-3">
                    Tells Google which version to show each country. Missing
                    this = losing 40%+ of international traffic.
                  </p>
                </div>
                <div className="bg-[#9333EA]/10 border border-[#9333EA]/20 rounded-2xl p-6">
                  <h3 className="text-white font-bold mb-2">
                    🎯 Our Global SEO Service
                  </h3>
                  <p className="text-white/60 text-sm mb-4">
                    We handle the full international setup — hreflang,
                    country-specific content, local link building, and Google
                    Search Console for each market.
                  </p>
                  <a
                    href="/book-consultation"
                    className="inline-flex items-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:opacity-90 transition-opacity"
                  >
                    Get Global SEO Package <ArrowRight size={16} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="py-16 px-4 border-t border-white/10">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-black text-white text-center mb-12">
              SEO Timeline — What to Expect
            </h2>
            <div className="grid md:grid-cols-4 gap-6">
              {TIMELINE.map((phase, i) => (
                <div key={phase.month} className="relative">
                  {i < TIMELINE.length - 1 && (
                    <div className="hidden md:block absolute top-6 left-full w-full h-px bg-linear-to-r from-white/20 to-transparent z-10" />
                  )}
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                    <div
                      className={`inline-block bg-linear-to-r ${phase.color} text-white text-xs font-bold px-3 py-1.5 rounded-full mb-3`}
                    >
                      {phase.month}
                    </div>
                    <h3 className="text-white font-black text-lg mb-3">
                      {phase.title}
                    </h3>
                    <ul className="space-y-2">
                      {phase.tasks.map((task) => (
                        <li
                          key={task}
                          className="flex items-start gap-2 text-sm text-white/60"
                        >
                          <CheckCircle
                            size={12}
                            className="text-green-400 shrink-0 mt-0.5"
                          />
                          {task}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Future tips */}
        <section className="py-16 px-4 border-t border-white/10">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-black text-white text-center mb-12">
              🚀 Future SEO Tips You Should Know
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  icon: "🤖",
                  tip: "AI Overviews (SGE)",
                  desc: "Google's AI-generated answers now appear above organic results. Optimise for these with structured FAQ content, clear answers to questions, and authoritative sources.",
                },
                {
                  icon: "🎙️",
                  tip: "Voice Search Optimisation",
                  desc: "30% of searches are voice. Target conversational queries like 'how much does a website cost in the UK' — full questions, not just keywords.",
                },
                {
                  icon: "📹",
                  tip: "Video SEO",
                  desc: "YouTube is the world's second-largest search engine. A 3-minute explainer video can rank for keywords that take 12 months via blog content.",
                },
                {
                  icon: "📊",
                  tip: "E-E-A-T (Experience)",
                  desc: "Google now values first-hand experience. Add your face, credentials, case studies, and personal story to every page you want to rank.",
                },
                {
                  icon: "🌐",
                  tip: "Zero-Click SEO",
                  desc: "50%+ of searches end without a click. Win featured snippets, People Also Ask boxes, and Knowledge Panels to build brand awareness anyway.",
                },
                {
                  icon: "📱",
                  tip: "Mobile Page Experience",
                  desc: "Google uses mobile performance as the primary ranking signal. Every 1-second improvement in mobile speed = 7% improvement in conversions.",
                },
                {
                  icon: "🔗",
                  tip: "Topical Authority",
                  desc: "In 2026, Google rewards sites that cover topics comprehensively. Build 10-20 articles per service area, not just one page.",
                },
                {
                  icon: "⭐",
                  tip: "Reviews as Ranking Signal",
                  desc: "Google Business Profile reviews now influence organic rankings, not just Maps. A strategy to get 100+ reviews = SEO advantage.",
                },
              ].map((tip) => (
                <div
                  key={tip.tip}
                  className="bg-white/5 border border-white/10 rounded-xl p-5 hover:border-white/20 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl shrink-0">{tip.icon}</span>
                    <div>
                      <h3 className="text-white font-bold text-sm mb-1">
                        {tip.tip}
                      </h3>
                      <p className="text-white/60 text-sm leading-relaxed">
                        {tip.desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 px-4">
          <div className="max-w-3xl mx-auto bg-linear-to-r from-[#10B981]/20 to-[#9333EA]/20 border border-[#10B981]/30 rounded-3xl p-12 text-center">
            <h2 className="text-4xl font-black text-white mb-4">
              Ready to dominate search?
            </h2>
            <p className="text-white/60 text-lg mb-8">
              We implement this entire strategy for you. Book a free SEO audit
              and see exactly where you stand and what to fix first.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/book-consultation"
                className="inline-flex items-center justify-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-opacity"
              >
                Free SEO Audit <ArrowRight size={18} />
              </a>
              <a
                href="/services/seo-marketing"
                className="inline-flex items-center justify-center gap-2 bg-white/10 text-white px-8 py-4 rounded-xl font-bold hover:bg-white/15 transition-colors"
              >
                View SEO Packages
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
