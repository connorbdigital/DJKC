// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import {
  Clock,
  Calendar,
  User,
  Smartphone,
  Globe,
  CheckCircle,
  X,
} from "lucide-react";

export default function BlogPost() {
  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="mobile-app-vs-web-app-2025"
        title="Mobile App vs Web App in 2025: Which Should You Build First?"
        description="Should you build a mobile app or web app first? Comprehensive comparison of cost, time to market, and user experience for 2025."
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>December 7, 2025</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>10 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Mobile App vs Web App in 2025: Which Should You Build First?
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            One of the most common questions we get: "Should I build a mobile
            app or web app first?" The answer isn't always
            straightforward—here's our comprehensive guide for 2025.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-2xl p-12 mb-12 text-center">
          <div className="flex justify-center gap-8 mb-4">
            <Smartphone className="text-[#9333EA]" size={64} />
            <span className="text-white text-4xl">VS</span>
            <Globe className="text-[#4F46E5]" size={64} />
          </div>
          <p className="text-white/60">The Ultimate Showdown</p>
        </div>

        <div className="prose prose-invert max-w-none">
          <h2 className="text-3xl font-bold text-white mb-6">
            Quick Decision Framework
          </h2>

          <div className="grid md:grid-cols-2 gap-6 mb-12">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <Smartphone className="text-[#9333EA]" size={32} />
                <h3 className="text-2xl font-bold text-white">
                  Choose Mobile App If:
                </h3>
              </div>
              <ul className="space-y-3">
                {[
                  "You need device features (camera, GPS, push notifications)",
                  "Offline functionality is critical",
                  "High-performance gaming or graphics",
                  "Your audience primarily uses smartphones",
                  "You want an app store presence",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle
                      className="text-green-400 shrink-0 mt-1"
                      size={16}
                    />
                    <span className="text-white/80">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <Globe className="text-[#4F46E5]" size={32} />
                <h3 className="text-2xl font-bold text-white">
                  Choose Web App If:
                </h3>
              </div>
              <ul className="space-y-3">
                {[
                  "You need broad accessibility across all devices",
                  "Budget is limited (one codebase for all platforms)",
                  "SEO and discoverability are important",
                  "Frequent updates and iterations",
                  "Content-heavy application",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle
                      className="text-green-400 shrink-0 mt-1"
                      size={16}
                    />
                    <span className="text-white/80">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <h2 className="text-3xl font-bold text-white mb-6">
            Detailed Comparison
          </h2>

          <div className="space-y-8 mb-12">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
              <h3 className="text-2xl font-bold text-white mb-4">
                Development Cost
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Smartphone className="text-[#9333EA]" size={20} />
                    <h4 className="text-white font-semibold">Mobile App</h4>
                  </div>
                  <p className="text-white/70 mb-2">£15,000 - £100,000+</p>
                  <p className="text-white/60 text-sm">
                    Higher initial cost. Need separate development for iOS and
                    Android (unless using React Native/Flutter).
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Globe className="text-[#4F46E5]" size={20} />
                    <h4 className="text-white font-semibold">Web App</h4>
                  </div>
                  <p className="text-white/70 mb-2">£5,000 - £50,000+</p>
                  <p className="text-white/60 text-sm">
                    Lower initial cost. One codebase works across all devices
                    and browsers.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
              <h3 className="text-2xl font-bold text-white mb-4">
                Time to Market
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Smartphone className="text-[#9333EA]" size={20} />
                    <h4 className="text-white font-semibold">Mobile App</h4>
                  </div>
                  <p className="text-white/70 mb-2">3-9 months</p>
                  <p className="text-white/60 text-sm">
                    Includes app store review process (7-14 days). Each update
                    requires review.
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Globe className="text-[#4F46E5]" size={20} />
                    <h4 className="text-white font-semibold">Web App</h4>
                  </div>
                  <p className="text-white/70 mb-2">1-4 months</p>
                  <p className="text-white/60 text-sm">
                    Instant deployment. Push updates anytime without approval
                    process.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
              <h3 className="text-2xl font-bold text-white mb-4">
                User Experience
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Smartphone className="text-[#9333EA]" size={20} />
                    <h4 className="text-white font-semibold">Mobile App</h4>
                  </div>
                  <div className="space-y-2 mb-3">
                    {[
                      "Faster performance",
                      "Native look and feel",
                      "Offline access",
                      "Push notifications",
                    ].map((pro, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <CheckCircle className="text-green-400" size={14} />
                        <span className="text-white/70 text-sm">{pro}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Globe className="text-[#4F46E5]" size={20} />
                    <h4 className="text-white font-semibold">Web App</h4>
                  </div>
                  <div className="space-y-2 mb-3">
                    {[
                      "No download required",
                      "Works on any device",
                      "Always up-to-date",
                      "Shareable URLs",
                    ].map((pro, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <CheckCircle className="text-green-400" size={14} />
                        <span className="text-white/70 text-sm">{pro}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-2xl p-8 mb-12">
            <h2 className="text-3xl font-bold text-white mb-6">
              The Hybrid Approach (Best of Both Worlds)
            </h2>
            <p className="text-white/80 text-lg leading-relaxed mb-6">
              Can't decide? Many successful businesses start with a Progressive
              Web App (PWA) — a web app that feels like a native mobile app.
            </p>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-white font-semibold mb-3">PWA Benefits:</h4>
                <ul className="space-y-2">
                  {[
                    "Works on all platforms",
                    "Can be installed like an app",
                    "Offline functionality",
                    "Push notifications (on supported browsers)",
                    "70% cheaper than native apps",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle
                        className="text-green-400 shrink-0 mt-0.5"
                        size={16}
                      />
                      <span className="text-white/80">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-3">
                  Success Stories:
                </h4>
                <div className="space-y-3">
                  <div className="bg-white/5 rounded-lg p-3">
                    <p className="text-white font-medium">Twitter Lite</p>
                    <p className="text-white/60 text-sm">
                      65% increase in pages per session
                    </p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <p className="text-white font-medium">Pinterest</p>
                    <p className="text-white/60 text-sm">
                      60% increase in core engagements
                    </p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <p className="text-white font-medium">Starbucks</p>
                    <p className="text-white/60 text-sm">
                      2x daily active users
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 mb-12">
            <h2 className="text-3xl font-bold text-white mb-6">
              Our Recommendation
            </h2>
            <p className="text-white/80 text-lg leading-relaxed mb-6">
              For most businesses in 2025, we recommend this approach:
            </p>

            <ol className="space-y-4">
              <li className="flex gap-4">
                <div className="shrink-0 w-8 h-8 bg-[#9333EA] rounded-full flex items-center justify-center text-white font-bold">
                  1
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-2">
                    Start with a Progressive Web App (PWA)
                  </h4>
                  <p className="text-white/70">
                    Reach maximum audience with minimum investment. Test your
                    concept and gather user feedback.
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <div className="shrink-0 w-8 h-8 bg-[#9333EA] rounded-full flex items-center justify-center text-white font-bold">
                  2
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-2">
                    Validate Your Business Model
                  </h4>
                  <p className="text-white/70">
                    Use analytics to understand how users interact. Identify
                    which features they use most.
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <div className="shrink-0 w-8 h-8 bg-[#9333EA] rounded-full flex items-center justify-center text-white font-bold">
                  3
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-2">
                    Build Native Apps When Ready
                  </h4>
                  <p className="text-white/70">
                    Once you've proven demand, invest in platform-specific apps
                    for enhanced performance and features.
                  </p>
                </div>
              </li>
            </ol>
          </div>

          <div className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-2xl p-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              Need Help Deciding?
            </h2>
            <p className="text-white/90 text-lg mb-6">
              Book a free consultation and we'll analyze your specific needs to
              recommend the best approach.
            </p>
            <a
              href="/book-consultation"
              className="inline-block bg-white text-[#9333EA] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
            >
              Schedule Free Strategy Call
            </a>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}
