// @ts-nocheck
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ServiceSchema from "@/components/seo/ServiceSchema";
import {
  CheckCircle,
  ArrowRight,
  Bot,
  Search,
  TrendingUp,
  MessageSquare,
  BarChart3,
  FileText,
  Globe,
  Sparkles,
} from "lucide-react";

export const metadata = {
  title: "Generative Engine Optimisation UK — Get Cited by AI | SiteBuildUp",
  description:
    "GEO services: audit & roadmap £395 one-off, retainer £795/month. Get your business cited by ChatGPT, Gemini, Perplexity and Google AI Overviews, tracked with real prompt evidence.",
  alternates: { canonical: "https://sitebuildup.co.uk/services/generative-engine-optimisation" },
  keywords:
    "generative engine optimisation uk, geo services uk, aeo agency uk, generative engine optimization agency, get cited by chatgpt, ai search visibility, llm optimisation uk, ai overviews optimisation, answer engine optimisation uk, geo vs seo",
};

const PACKAGES = [
  {
    name: "GEO Audit & Roadmap",
    price: "£395",
    period: "one-off",
    tagline: "See exactly what AI engines say about you today",
    popular: false,
    features: [
      "AI visibility audit: ChatGPT, Gemini, Perplexity, AI Overviews",
      "Current AI descriptions of your business, checked by hand",
      "llms.txt, robots & AI-crawler setup review",
      "Citation gaps vs competitors",
      "90-day AI visibility roadmap",
    ],
  },
  {
    name: "GEO Retainer",
    price: "£795",
    period: "/month",
    tagline: "Earn citations month by month, measured weekly",
    popular: true,
    features: [
      "Factual content written to be cited by AI",
      "llms.txt & structured-data upkeep",
      "Third-party citation & mention building",
      "Monthly AI citation-share report",
      "Competitor AI visibility tracking",
    ],
  },
];

const FAQS = [
  {
    q: "What is generative engine optimisation?",
    a: "Generative Engine Optimisation (GEO) is the practice of getting your business mentioned and cited in AI-generated answers — ChatGPT, Perplexity, Gemini and Google's AI Overviews. Instead of ranking a blue link, you're becoming one of the sources the AI quotes when someone asks a question about your category.",
  },
  {
    q: "Does llms.txt help with GEO?",
    a: "There's no good evidence it does. Having an llms.txt file has no meaningful relationship with how often ChatGPT cites a site, and Google has said it doesn't use the file for Search. We include one because it's free, but we don't pretend it's a strategy.",
  },
  {
    q: "How long does GEO take to work?",
    a: "On-page changes can show up in AI answers within weeks once pages are recrawled — especially on engines that search the web live, like Perplexity and ChatGPT search. Off-site reputation changes (reviews, mentions, directories) take 2–3 months. We re-run the same prompt set weekly so you can see exactly which changes moved what.",
  },
  {
    q: "GEO vs SEO — which do I need?",
    a: "Both, and they overlap heavily. Many of the pages cited in Google's AI Overviews also rank in the organic top 10, so strong SEO is the foundation GEO builds on. If your site has no organic visibility yet, fix SEO first. GEO then adds: evidence-rich content, answers placed early on the page, and mentions on the third-party sites AI engines trust.",
  },
  {
    q: "What actually improves AI citations?",
    a: "The published GEO research points the same way: content that adds quotations, statistics and credible sources gets cited more, and keyword stuffing makes visibility worse. Branded mentions across the web correlate strongly with AI visibility. That's why our packages combine content rewrites with digital PR.",
  },
  {
    q: "How do you measure GEO results?",
    a: "We track four levels: (1) mention and citation rate across your fixed prompt set, (2) impressions in Google Search Console's AI reports, (3) referral sessions from ChatGPT, Gemini, Perplexity and Google AI Overviews in your analytics, and (4) branded search growth — because people who get an AI recommendation often search your name next. You see the raw prompt evidence every month.",
  },
];

export default function GeoServicePage() {
  return (
    <div className="min-h-screen bg-[#050510]">
      <Header />
      <ServiceSchema serviceId="generative-engine-optimisation" url="https://sitebuildup.co.uk/services/generative-engine-optimisation" />

      {/* Hero — direct answer in the first two sentences (AEO pattern) */}
      <section className="pt-32 pb-16 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-[#9333EA]/15 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
            <Sparkles size={16} className="text-[#9333EA]" />
            <span className="text-[#9333EA] text-sm font-semibold">
              New for 2026 — AI Search Visibility
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-6 leading-tight">
            Generative Engine Optimisation
            <span className="block bg-linear-to-r from-[#9333EA] via-[#6366F1] to-[#06B6D4] bg-clip-text text-transparent">
              Get Cited by AI, Not Just Ranked
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-white/70 max-w-3xl mx-auto mb-4 leading-relaxed">
            Generative Engine Optimisation (GEO) gets your business named and
            cited when buyers ask ChatGPT, Perplexity or Google AI for
            recommendations in your category. Audit &amp; roadmap £395
            one-off, then a £795/month retainer — tracked with real prompt
            evidence every month.
          </p>
          <p className="text-white/50 text-sm mb-10">
            When an AI Overview appears, the brands it cites capture the
            click. If you&apos;re not in the answer, you can&apos;t win it at
            all.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/book-consultation"
              className="inline-flex items-center justify-center gap-2 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-2xl shadow-purple-900/40 hover:opacity-90 transition-opacity"
              style={{
                background:
                  "linear-gradient(135deg, #7C3AED 0%, #4F46E5 55%, #06B6D4 100%)",
              }}
            >
              Get My Free AI Visibility Check <ArrowRight size={20} />
            </a>
            <a
              href="#packages"
              className="inline-flex items-center justify-center gap-2 bg-white/5 border border-white/15 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-white/10 transition-all"
            >
              See Packages
            </a>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="pb-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { val: "£395", label: "audit & roadmap, one-off" },
            { val: "£795", label: "retainer per month" },
            { val: "4", label: "AI engines checked weekly" },
            { val: "Monthly", label: "citation-share report" },
          ].map(({ val, label }) => (
            <div
              key={label}
              className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center"
            >
              <div className="text-2xl sm:text-3xl font-black text-white mb-1">
                {val}
              </div>
              <div className="text-white/50 text-xs sm:text-sm">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* What you get */}
      <section className="pb-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-10">
            What&apos;s Included in Every GEO Package?
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Search,
                title: "Buyer-prompt research",
                body: "We build a fixed set of the exact questions your buyers ask AI engines — category, problem and comparison prompts — from sales calls and support tickets, not just keyword tools.",
              },
              {
                icon: FileText,
                title: "AEO content rewrites",
                body: "Your key pages restructured: direct answer in the first two sentences, every H2 a real question, evidence (quotes, stats, sources) in the top third of the page where 55% of citations come from.",
              },
              {
                icon: BarChart3,
                title: "Citation tracking",
                body: "Your prompt set re-run weekly across ChatGPT, Gemini, Perplexity and Google AI Overviews. You see mention rate, citation rate, and which competitors appear instead.",
              },
              {
                icon: Globe,
                title: "Third-party presence",
                body: "AI engines repeat what the wider web says about you. We audit and fix your presence on the review sites, directories and communities your category's answers are built from.",
              },
              {
                icon: MessageSquare,
                title: "Consensus cleanup",
                a: null,
                body: "If your site says one thing and a directory says another, AI engines treat you as unreliable. We find and fix conflicting facts across the sources that matter.",
              },
              {
                icon: TrendingUp,
                title: "Branded search lift",
                body: "AI recommendations drive branded searches days later. We track branded query growth in Search Console as the commercial signal behind the citations.",
              },
            ].map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="bg-white/5 border border-white/10 rounded-2xl p-6"
              >
                <div className="w-11 h-11 rounded-xl bg-linear-to-br from-[#9333EA] to-[#4F46E5] flex items-center justify-center mb-4">
                  <Icon size={20} className="text-white" />
                </div>
                <h3 className="text-white font-bold mb-2">{title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Packages */}
      <section id="packages" className="py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-3">
            GEO Packages &amp; Pricing
          </h2>
          <p className="text-white/60 text-center mb-10 max-w-2xl mx-auto">
            Fixed monthly pricing, no lock-in contracts. Every package includes
            the raw prompt evidence — you can verify every citation we claim.
          </p>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {PACKAGES.map((p) => (
              <div
                key={p.name}
                className={`rounded-2xl p-6 border ${
                  p.popular
                    ? "border-[#9333EA]/50 bg-linear-to-b from-[#9333EA]/10 to-transparent"
                    : "border-white/10 bg-white/5"
                }`}
              >
                {p.popular && (
                  <div className="inline-block bg-[#9333EA] text-white text-xs font-bold px-3 py-1 rounded-full mb-3">
                    MOST POPULAR
                  </div>
                )}
                <h3 className="text-xl font-bold text-white mb-1">{p.name}</h3>
                <p className="text-white/50 text-sm mb-4">{p.tagline}</p>
                <div className="mb-5">
                  <span className="text-4xl font-black text-white">
                    {p.price}
                  </span>
                  <span className="text-white/50">{p.period}</span>
                </div>
                <ul className="space-y-2.5 mb-6">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <CheckCircle
                        size={16}
                        className="text-green-400 shrink-0 mt-0.5"
                      />
                      <span className="text-white/70">{f}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href="/book-consultation"
                  className={`block text-center py-3 rounded-xl font-bold transition-all ${
                    p.popular
                      ? "text-white"
                      : "bg-white/5 border border-white/15 text-white hover:bg-white/10"
                  }`}
                  style={
                    p.popular
                      ? {
                          background:
                            "linear-gradient(135deg, #7C3AED, #4F46E5)",
                        }
                      : undefined
                  }
                >
                  Start with {p.name}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ — every H2 a question, direct answer first (AEO pattern) */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-10">
            GEO Questions, Answered Honestly
          </h2>
          <div className="space-y-4">
            {FAQS.map(({ q, a }) => (
              <div
                key={q}
                className="bg-white/5 border border-white/10 rounded-2xl p-6"
              >
                <h3 className="text-white font-bold mb-2">{q}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Internal links to supporting guides */}
      <section className="pb-16 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Bot size={20} className="text-[#9333EA]" />
              Read the Research First
            </h2>
            <p className="text-white/60 text-sm mb-4">
              We publish our full methodology — these guides show you exactly
              how GEO works and what the 2026 evidence says:
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href="/blog/ai-search-visibility-guide-2026"
                className="flex-1 bg-white/5 border border-white/10 rounded-xl p-4 hover:border-[#9333EA]/40 transition-all"
              >
                <div className="text-white font-semibold text-sm mb-1">
                  AI Search Visibility Guide 2026
                </div>
                <div className="text-white/50 text-xs">
                  How AI engines choose who to cite
                </div>
              </a>
              <a
                href="/blog/seo-guide-uk-2026"
                className="flex-1 bg-white/5 border border-white/10 rounded-xl p-4 hover:border-[#9333EA]/40 transition-all"
              >
                <div className="text-white font-semibold text-sm mb-1">
                  The Complete SEO Guide UK 2026
                </div>
                <div className="text-white/50 text-xs">
                  The foundation GEO builds on
                </div>
              </a>
              <a
                href="/services/answer-engine-optimisation"
                className="flex-1 bg-white/5 border border-white/10 rounded-xl p-4 hover:border-[#9333EA]/40 transition-all"
              >
                <div className="text-white font-semibold text-sm mb-1">
                  Answer Engine Optimisation
                </div>
                <div className="text-white/50 text-xs">
                  Be the featured snippet and the knowledge panel answer
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="pb-24 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center bg-linear-to-r from-[#9333EA]/20 to-[#06B6D4]/20 border border-[#9333EA]/30 rounded-2xl p-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
            Want to Know If AI Recommends You?
          </h2>
          <p className="text-white/70 mb-6">
            Book a free strategy call and we&apos;ll run 10 buyer prompts across
            ChatGPT, Perplexity and Google AI — live on the call — and show you
            exactly where you appear, where you don&apos;t, and what it would
            take to fix it.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-linear-to-r from-[#7C3AED] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-opacity"
          >
            Book My Free AI Visibility Check <ArrowRight size={20} />
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
}
