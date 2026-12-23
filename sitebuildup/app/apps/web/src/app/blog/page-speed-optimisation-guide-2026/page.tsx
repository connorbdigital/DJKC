// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import { Clock, Calendar, Zap, CheckCircle, ArrowRight } from "lucide-react";

export default function PageSpeedGuidePage() {
  const fixes = [
    {
      num: "1",
      title: "Measure First — Know Your Real Numbers",
      color: "#9333EA",
      body: "You can't fix what you haven't measured. Run your site through Google PageSpeed Insights (it's free) and note three numbers: Performance score, Largest Contentful Paint (LCP), and Total Blocking Time (TBT). LCP under 2.5s is the target Google rewards. Screenshot your score before you start — the improvement is your proof.",
      items: [
        "PageSpeed Insights: run both mobile and desktop — mobile is what Google judges",
        "LCP (Largest Contentful Paint): how long the main content takes — target under 2.5s",
        "TBT (Total Blocking Time): how long the page ignores clicks — target under 200ms",
        "CLS (layout shift): how much things jump around — target under 0.1",
      ],
    },
    {
      num: "2",
      title: "Images: The #1 Cause of Slow Sites",
      color: "#4F46E5",
      body: "On most slow websites, images are 60–80% of the page weight. A photo straight from a phone camera is 3–8MB; the same image properly compressed is 100–200KB. Fix every image and most sites double their speed without touching any code.",
      items: [
        "Convert to WebP — 25–35% smaller than JPG at the same quality (Squoosh.app is free)",
        "Size images to their display dimensions — a 400px-wide slot doesn't need a 4000px file",
        'Lazy-load everything below the fold: loading="lazy" on the img tag',
        "Always set width and height attributes — prevents layout jump while loading",
        "Hero images are the exception: load those eagerly, they're your LCP element",
      ],
    },
    {
      num: "3",
      title: "JavaScript: The Silent Killer",
      color: "#06B6D4",
      body: "Every script a page loads blocks the main thread — the thing that responds to clicks. Chat widgets, analytics, animation libraries, and third-party embeds stack up until the page freezes. The rule: if a script isn't needed for the first thing a visitor sees, it shouldn't load until after.",
      items: [
        "Defer or async every script that isn't critical for first paint",
        "Audit third-party widgets — each chat widget, tracker and embed costs 50–300KB",
        "Remove unused libraries — old sites accumulate scripts nobody remembers adding",
        "Pause heavy animations until after the page loads (or remove them — they rarely convert)",
      ],
    },
    {
      num: "4",
      title: "Fonts: Load Only What You Show",
      color: "#10B981",
      body: "A full font family download is 1–2MB. Most sites use four weights of two families — that's fine — but many load twelve weights and use three. Each font weight is a separate file download, and fonts block text from appearing until loaded.",
      items: [
        "Load only the weights you actually use (400, 500, 700 is plenty)",
        "Use font-display: swap — text shows immediately in a fallback font, then upgrades",
        "Preconnect to font hosts (fonts.googleapis.com) to shave connection time",
        "Consider system fonts for body text — instant, zero download",
      ],
    },
    {
      num: "5",
      title: "Hosting and Delivery",
      color: "#F59E0B",
      body: "Time to First Byte (TTFB) is how long the server takes to start responding. Shared hosting overloaded with other sites can add 1–2 seconds before anything even starts loading. Modern platforms with edge delivery serve pages from data centres near the visitor, typically under 200ms.",
      items: [
        "TTFB target: under 800ms (under 200ms is excellent)",
        "Static pages or edge-rendered pages beat database-heavy page loads",
        "Enable caching headers — repeat visitors should load near-instantly",
        "Use a CDN for anything static — images, fonts, scripts",
      ],
    },
    {
      num: "6",
      title: "The 90+ Score Maintenance Habit",
      color: "#8B5CF6",
      body: "Speed isn't a one-time fix — sites get slower as content, plugins and scripts accumulate. The habit that keeps scores high: run PageSpeed Insights monthly, investigate any new script or image before adding it, and re-test after every significant site change. A 90+ score maintained monthly is worth more than a 100 score that decays.",
      items: [
        "Monthly: PageSpeed Insights on your top 5 pages",
        "Before adding any widget or script: check its size and defer it",
        "After every redesign or content batch: re-test and compare to baseline",
        "Watch real-user data in Search Console's Core Web Vitals report",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="page-speed-optimisation-guide-2026"
        title="Page Speed Optimisation Guide 2026: How to Score 90+ on Google PageSpeed"
        description="Learn how to make any website fast — image compression, JavaScript deferring, font loading, hosting and the maintenance habit. The complete page speed playbook with exact targets."
        date="2026-03-30"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>March 30, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>11 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Page Speed Optimisation Guide: How to Score 90+
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            A 1-second delay cuts conversions by 7%, and Google ranks fast sites
            higher. This is the complete playbook we use to take slow sites to
            90+ scores — with the exact targets and tools for each fix.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#F59E0B]/20 to-[#EF4444]/20 border border-[#F59E0B]/30 rounded-2xl p-8 mb-12">
          <div className="flex items-baseline gap-3">
            <Zap className="text-[#F59E0B]" size={48} />
            <div>
              <p className="text-2xl font-bold text-white mb-2">
                The targets that matter
              </p>
              <p className="text-white/70 text-lg">
                LCP under 2.5s · Blocking time under 200ms · Layout shift under
                0.1 · PageSpeed score 90+ on mobile
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-8 mb-12">
          {fixes.map((f) => (
            <div
              key={f.num}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8"
            >
              <div className="flex items-start gap-4 mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black shrink-0"
                  style={{ backgroundColor: f.color }}
                >
                  {f.num}
                </div>
                <h2 className="text-2xl font-bold text-white">{f.title}</h2>
              </div>
              <p className="text-white/70 leading-relaxed mb-4">{f.body}</p>
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <h4 className="text-white font-semibold text-sm mb-2">
                  Do this:
                </h4>
                <ul className="space-y-1.5">
                  {f.items.map((item) => (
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
            The Speed Techniques This Site Uses
          </h2>
          <p className="text-white/70 mb-4">
            This site practices its own advice — here's what's under the hood:
          </p>
          <ul className="space-y-2">
            {[
              "Fonts limited to 7 weights total, loaded with display=swap and preconnect",
              "Images lazy-loaded below the fold with explicit dimensions",
              "Analytics and pixel scripts load conditionally, never blocking first paint",
              "Deferred third-party widgets — chat and popups load after content",
              "Minimal animation on initial load — nothing blocks the main thread at paint time",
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
            What Doesn't Work
          </h2>
          <ul className="space-y-3">
            {[
              "Speed 'boost' plugins that minify one CSS file while images stay 5MB",
              "Removing all images — conversion drops faster than speed gains",
              "Testing only desktop — mobile is slower and it's what Google judges",
              "Optimising once and never again — sites accumulate weight over time",
            ].map((m, i) => (
              <li key={i} className="flex items-start gap-3 text-white/80">
                <span className="text-red-400 mt-1">✗</span>
                {m}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-linear-to-r from-[#F59E0B] to-[#EF4444] rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Is Your Site Slow? Find Out Free
          </h2>
          <p className="text-white/90 text-lg mb-6">
            We'll run a full performance audit on your site, show you exactly
            what's slowing it down, and quote a fixed price to fix it.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-white text-[#b45309] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
          >
            Get My Free Speed Audit <ArrowRight size={20} />
          </a>
        </div>
      </article>

      <Footer />
    </div>
  );
}
