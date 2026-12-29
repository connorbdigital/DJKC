// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import {
  Clock,
  Calendar,
  Smartphone,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export default function MobileAppGuidePage() {
  const steps = [
    {
      num: "1",
      title: "Prove the Need Before Writing Code",
      color: "#9333EA",
      body: "Apps fail from lack of need, not lack of features. Before spending £5,000+, validate: talk to 20 potential users, check whether they currently solve this problem somehow (spreadsheets count), and pre-sell or waitlist before building. If nobody will join a free waitlist, nobody will download a paid app.",
      items: [
        "Interview 20 target users about their current workaround",
        "Build a waitlist landing page — measure sign-up rate",
        "Define the single problem your app solves in one sentence",
        "Check competitors: 0 competitors often means 0 demand",
      ],
    },
    {
      num: "2",
      title: "App vs Mobile Web (The Honest Answer)",
      color: "#4F46E5",
      body: "Most business ideas don't need an app — they need a fast mobile website. Apps earn their cost when you need device features (camera, GPS, offline), push notifications as a core loop, or daily repeat use. For booking, browsing, or occasional use, a great mobile site is cheaper and users prefer it — no download friction.",
      items: [
        "App: daily use, device features, offline, push-centric products",
        "Mobile web: information, booking, e-commerce, occasional use",
        "PWA: app-like feel without app store friction — a valid middle path",
        "When unsure, launch mobile web first, upgrade to an app when usage proves demand",
      ],
    },
    {
      num: "3",
      title: "Scope Ruthlessly (The MVP Discipline)",
      color: "#06B6D4",
      body: "Every feature adds cost, delay, and maintenance forever. The MVP discipline: list every feature you can imagine, then cut to only what solves the core problem. If your fitness app's core job is logging workouts, social feeds and meal plans are version 2 — not version 1. Most successful apps launched with a third of their current features.",
      items: [
        "List every feature imaginable, then mark the 20% that solve the core problem",
        "Version 1 = core problem only. Everything else is version 2+",
        "Each added feature costs build time AND permanent maintenance",
        "Ship small, learn fast, fund v2 with real user feedback",
      ],
    },
    {
      num: "4",
      title: "React Native vs Native (Cost Reality)",
      color: "#10B981",
      body: "Native means two codebases (Swift + Kotlin) — roughly double the cost and timeline. React Native builds iOS and Android from one codebase at 50–60% of native cost, and for 90% of business apps, users can't tell the difference. Choose native only for graphics-heavy apps, games, or deep hardware integration.",
      items: [
        "React Native: one codebase, both platforms, £5,000–£15,000 typical",
        "Native both platforms: £15,000–£50,000+, 4–8 months",
        "React Native covers 90% of business app needs",
        "Native only for: heavy AR, games, deep hardware access",
      ],
    },
    {
      num: "5",
      title: "Design the Screens Before the Build",
      color: "#F59E0B",
      body: "Design-first saves thousands. Sketch every screen on paper, then get simple mockups made before development starts. Changing a design costs an hour; changing built code costs days. Walk through the user journey on paper: sign-up → core action → repeat. If the paper journey isn't smooth, the coded one won't be.",
      items: [
        "Sketch every screen on paper first",
        "Simple mockups before any code (Figma is free)",
        "Walk the core journey end to end on paper",
        "Get 5 target users to review the mockups — cheap feedback",
      ],
    },
    {
      num: "6",
      title: "Launch, Measure, Iterate",
      color: "#8B5CF6",
      body: "Launch is the starting line. Instrument analytics from day one: downloads are vanity — retention and core-action completion are reality. Watch how many users complete the core action in week one, read every review, and ship improvements every two weeks. Apps live or die by iteration speed, not launch polish.",
      items: [
        "Track: retention (day 1/7/30), core action completion, session length",
        "Read every review — they're free user research",
        "Ship improvements every 2 weeks",
        "Budget 15–20% of build cost annually for updates and maintenance",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="mobile-app-guide-uk-2026"
        title="Mobile App Guide 2026: How to Take an App from Idea to App Store"
        description="Learn how to build a mobile app step by step — validation, app vs web, MVP scoping, React Native vs native costs, design-first workflow and launch. The complete UK guide."
        date="2026-04-27"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>April 27, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>10 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Mobile App Guide: From Idea to App Store
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            The gap between app ideas and shipped apps is process. This is the
            6-step process we use to take clients from concept to App Store —
            including the honest answers about when you shouldn't build an app
            at all.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#3B82F6]/20 to-[#9333EA]/20 border border-[#3B82F6]/30 rounded-2xl p-8 mb-12">
          <div className="flex items-baseline gap-3">
            <Smartphone className="text-[#3B82F6]" size={48} />
            <div>
              <p className="text-2xl font-bold text-white mb-2">
                The cost reality
              </p>
              <p className="text-white/70 text-lg">
                MVP app: £4,997–£7,500 · Business app: £9,997–£15,000 ·
                Timeline: 8–16 weeks · Maintenance: 15–20% of build cost/year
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
            Hidden Costs to Budget For
          </h2>
          <div className="space-y-3">
            {[
              ["Apple Developer account", "£79/year"],
              ["Google Play account", "£19 one-off"],
              ["Server / backend hosting", "£20–£200/month"],
              ["Push notifications", "Free–£100/month"],
              ["Updates & maintenance", "15–20% of build cost per year"],
              ["App store assets (screenshots, icons)", "£200–£500 one-off"],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex justify-between items-center py-3 border-b border-white/10"
              >
                <span className="text-white/70">{k}</span>
                <span className="text-white font-semibold">{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">
            Signs You Shouldn't Build an App (Yet)
          </h2>
          <ul className="space-y-3">
            {[
              "You can't get 20 people to join a free waitlist",
              "Your users would be equally served by a fast mobile website",
              "The core problem is solved by a spreadsheet plus discipline",
              "You're building it because an app 'sounds professional'",
              "There's no budget for post-launch maintenance — dead apps damage brands",
            ].map((m, i) => (
              <li key={i} className="flex items-start gap-3 text-white/80">
                <span className="text-red-400 mt-1">✗</span>
                {m}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-linear-to-r from-[#3B82F6] to-[#9333EA] rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Have an App Idea? Get an Honest Assessment
          </h2>
          <p className="text-white/90 text-lg mb-6">
            Free 30-minute call: we'll tell you whether an app is the right
            investment, scope the MVP, and give you a fixed price — no pitch.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-white text-[#3B82F6] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
          >
            Book My Free App Consultation <ArrowRight size={20} />
          </a>
        </div>
      </article>

      <Footer />
    </div>
  );
}
