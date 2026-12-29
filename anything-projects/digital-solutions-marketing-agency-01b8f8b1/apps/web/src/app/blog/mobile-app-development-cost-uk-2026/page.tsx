// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import { Clock, Calendar, Smartphone, CheckCircle } from "lucide-react";

export default function MobileAppCostUKPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="mobile-app-development-cost-uk-2026"
        title="Mobile App Development Cost UK 2026: £4,997 to £50,000+ Explained"
        description="How much does a mobile app cost in the UK in 2026? Real prices for iOS and Android apps, what drives cost, React Native vs native, and how to avoid budget blowouts."
        date="2026-02-16"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>February 16, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>10 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Mobile App Development Cost UK 2026
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            From £4,997 MVPs to £50,000+ enterprise platforms — what UK
            businesses actually pay for mobile apps, what drives the price, and
            how to get to launch without blowing the budget.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#3B82F6]/20 to-[#9333EA]/20 border border-[#3B82F6]/30 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">Quick Answer</h2>
          <div className="flex items-baseline gap-3">
            <Smartphone className="text-[#3B82F6]" size={48} />
            <div>
              <p className="text-4xl font-bold text-white mb-2">
                £4,997 – £50,000+
              </p>
              <p className="text-white/70 text-lg">
                Most UK business apps cost £5,000–£15,000 and take 8–16 weeks
              </p>
            </div>
          </div>
        </div>

        <div className="prose prose-invert max-w-none">
          <h2 className="text-3xl font-bold text-white mb-6">
            UK App Development Prices by Type (2026)
          </h2>

          <div className="space-y-6 mb-12">
            {[
              {
                type: "MVP App",
                price: "£4,997 – £7,500",
                timeline: "8–10 weeks",
                includes: [
                  "Core features only",
                  "iOS and Android (React Native)",
                  "Basic backend",
                  "App Store submission",
                ],
                bestFor: "Validating an app idea with real users",
              },
              {
                type: "Professional Business App",
                price: "£9,997 – £15,000",
                timeline: "12–16 weeks",
                includes: [
                  "Full feature set",
                  "Custom UI/UX design",
                  "API and dashboard",
                  "Push notifications",
                  "Analytics",
                ],
                bestFor: "Customer apps, booking apps, loyalty apps",
              },
              {
                type: "Enterprise Platform",
                price: "£20,000 – £50,000+",
                timeline: "4–8 months",
                includes: [
                  "Complex integrations",
                  "Advanced security",
                  "Scalable architecture",
                  "Dedicated project manager",
                  "SLA and support",
                ],
                bestFor: "Marketplaces, fintech, internal enterprise tools",
              },
            ].map((t, i) => (
              <div
                key={i}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8"
              >
                <div className="flex items-start justify-between mb-4 flex-wrap gap-4">
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">
                      {t.type}
                    </h3>
                    <div className="text-sm text-white/60">⏱️ {t.timeline}</div>
                  </div>
                  <div className="text-3xl font-bold text-[#3B82F6]">
                    {t.price}
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-white font-semibold mb-3">Includes:</h4>
                    <ul className="space-y-2">
                      {t.includes.map((f, j) => (
                        <li
                          key={j}
                          className="text-white/70 text-sm flex items-start gap-2"
                        >
                          <span className="text-green-400 mt-1">✓</span>
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold mb-3">Best for:</h4>
                    <p className="text-white/70">{t.bestFor}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <h2 className="text-3xl font-bold text-white mb-6">
            What Drives App Cost Up (and Down)
          </h2>

          <div className="grid md:grid-cols-2 gap-6 mb-12">
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6">
              <h3 className="text-lg font-bold text-red-400 mb-4">
                Costs more
              </h3>
              <ul className="space-y-2 text-white/70 text-sm">
                {[
                  "Custom animations and transitions",
                  "Real-time features (chat, tracking)",
                  "Payment processing",
                  "Third-party integrations (maps, CRM)",
                  "Offline mode",
                  "Two separate native codebases",
                ].map((x, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-red-400 mt-0.5">+</span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-6">
              <h3 className="text-lg font-bold text-green-400 mb-4">
                Costs less
              </h3>
              <ul className="space-y-2 text-white/70 text-sm">
                {[
                  "React Native (one codebase, both platforms)",
                  "Proven UI patterns over custom invention",
                  "Phased feature releases",
                  "Standard authentication",
                  "Cloud infrastructure (no custom servers)",
                ].map((x, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-green-400 mt-0.5">✓</span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <h2 className="text-3xl font-bold text-white mb-6">
            React Native vs Native: The £10,000 Question
          </h2>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-12">
            <p className="text-white/80 mb-4">
              Building natively means two codebases (Swift for iOS, Kotlin for
              Android) — roughly double the cost and timeline. React Native
              builds both from one codebase at 50–60% of the cost:
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/20">
                    <th className="text-left py-3 px-4 text-white font-semibold">
                      Approach
                    </th>
                    <th className="text-left py-3 px-4 text-white font-semibold">
                      Cost
                    </th>
                    <th className="text-left py-3 px-4 text-white font-semibold">
                      Timeline
                    </th>
                    <th className="text-left py-3 px-4 text-white font-semibold">
                      Choose When
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    [
                      "React Native",
                      "£5,000–£15,000",
                      "8–16 weeks",
                      "Most business apps — 90% of cases",
                    ],
                    [
                      "Native (both platforms)",
                      "£15,000–£50,000+",
                      "4–8 months",
                      "Heavy AR, camera, or gaming features",
                    ],
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-white/10">
                      {row.map((cell, j) => (
                        <td key={j} className="py-3 px-4 text-white/70">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-2xl p-8 mb-12">
            <h2 className="text-2xl font-bold text-white mb-4">
              Hidden App Costs to Budget For
            </h2>
            <div className="space-y-3">
              {[
                ["Apple Developer account", "£79/year"],
                ["Google Play account", "£19 one-off"],
                ["Server/hosting", "£20–£200/month"],
                ["Push notifications", "Free–£100/month"],
                ["Updates and maintenance", "10–20% of build cost/year"],
              ].map(([k, v], i) => (
                <div
                  key={i}
                  className="flex justify-between items-center bg-white/5 rounded-xl p-4"
                >
                  <span className="text-white font-medium">{k}</span>
                  <span className="text-yellow-400 font-semibold">{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-linear-to-r from-[#3B82F6] to-[#9333EA] rounded-2xl p-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              Get a Fixed-Price App Quote
            </h2>
            <p className="text-white/90 text-lg mb-6">
              Free 30-minute call: we scope your app, give you a fixed price and
              timeline, and tell you honestly if an app is the right investment.
            </p>
            <a
              href="/book-consultation"
              className="inline-block bg-white text-[#3B82F6] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
            >
              Book My Free App Consultation
            </a>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}
