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
  title: "Answer Engine Optimisation UK — Be the Answer | SiteBuildUp",
  description:
    "AEO services: audit & roadmap £395 one-off, retainer £795/month. Win featured snippets, knowledge panels and direct answers in Google and AI Overviews.",
  alternates: { canonical: "https://sitebuildup.co.uk/services/answer-engine-optimisation" },
  keywords:
    "answer engine optimisation uk, aeo services uk, featured snippet optimisation, knowledge panel optimisation, ai overviews optimisation, direct answer optimisation, aeo vs seo, aeo agency uk",
};

const PACKAGES = [
  {
    name: "AEO Audit & Roadmap",
    price: "£395",
    period: "one-off",
    tagline: "See how you show up in answers today — and the 90-day fix",
    popular: false,
    features: [
      "Hand-checked answer visibility across Google",
      "Featured snippet & knowledge panel gaps",
      "Competitor answer analysis",
      "Schema & entity fixes, prioritised",
      "90-day answer roadmap in plain English",
    ],
  },
  {
    name: "AEO Retainer",
    price: "£795",
    period: "/month",
    tagline: "Win and hold answer positions, measured monthly",
    popular: true,
    features: [
      "Direct-answer content for snippets & panels",
      "FAQ & schema implementation",
      "Entity & knowledge panel upkeep",
      "AI Overviews & AI Mode tracking",
      "Monthly answer-visibility report",
    ],
  },
];

const FAQS = [
  {
    q: "What is answer engine optimisation?",
    a: "Answer Engine Optimisation (AEO) is making your business the answer search gives: the featured snippet at the top of Google, the knowledge panel on the right, the People Also Ask answers, and the direct answers inside AI Overviews and AI Mode. Instead of hoping someone clicks your listing, you become the source the answer is built from.",
  },
  {
    q: "AEO vs SEO vs GEO — what's the difference?",
    a: "They overlap heavily and share a foundation of useful, well-structured content. SEO earns rankings in the results list. AEO earns the answer formats themselves — snippets, panels and direct answers. GEO earns citations and recommendations inside AI engines like ChatGPT and Perplexity. Most businesses need the shared foundation first, then AEO and GEO on top. Our GEO service covers the AI-citation side; this service covers the answer formats.",
  },
  {
    q: "How long does AEO take to work?",
    a: "Technical and schema fixes can be picked up in answers within weeks once Google recrawls your pages. Snippet and panel ownership is competitive, though: there is no guaranteed timeline and no honest provider can promise a specific answer position. What we can do is fix every reason an answer engine would pass you over, then track the same set of questions every month so movement is visible either way.",
  },
  {
    q: "How do you measure AEO results?",
    a: "Three ways, with the raw evidence: (1) snippet and knowledge panel ownership for your tracked question set, checked by hand, (2) impressions and clicks on those questions in Google Search Console, and (3) your presence in AI Overviews and AI Mode answers for the same questions. You see the tracked set and the screenshots in a monthly report.",
  },
  {
    q: "Does llms.txt help with AEO?",
    a: "There's no good evidence it changes ranking or answer selection, and Google has said it doesn't use the file for Search. We maintain one on every site we look after because it is cheap and helps some AI tools read your content — but treat it as housekeeping, not a strategy. The work that moves answers is structured, factual content and the schema and entity signals around it.",
  },
  {
    q: "What does AEO cost?",
    a: "The audit and 90-day roadmap is £395 one-off. The retainer is £795/month. Both are published in our price list, include VAT, and are the same prices shown when you check this page from any country — converted into your currency at checkout.",
  },
];

export default function AeoServicePage() {
  return (
    <div className="min-h-screen bg-[#050510]">
      <Header />
      <ServiceSchema
        serviceId="answer-engine-optimisation"
        url="https://sitebuildup.co.uk/services/answer-engine-optimisation"
      />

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
            Answer Engine Optimisation
            <span className="block bg-linear-to-r from-[#9333EA] via-[#6366F1] to-[#06B6D4] bg-clip-text text-transparent">
              Be the Answer, Not Just a Result
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-white/70 max-w-3xl mx-auto mb-4 leading-relaxed">
            Answer Engine Optimisation (AEO) gets your business chosen as the
            answer in featured snippets, knowledge panels and AI Overviews.
            Audit &amp; roadmap £395 one-off, then a £795/month retainer —
            measured by tracked answer visibility every month.
          </p>
          <p className="text-white/50 text-sm mb-10">
            When search answers the question inline, the brand inside the
            answer captures the click. If you&apos;re not the answer, the
            click goes to whoever is.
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
              Get My Free Answer Check <ArrowRight size={20} />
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

      {/* Facts strip */}
      <section className="pb-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { val: "£395", label: "audit & roadmap, one-off" },
            { val: "£795", label: "retainer per month" },
            { val: "4", label: "answer surfaces we optimise for" },
            { val: "Monthly", label: "answer-visibility report" },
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
            What&apos;s Included in Every AEO Package?
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Search,
                title: "Answer gap audit",
                body: "We check the questions your buyers actually ask — and record who owns the snippet, the panel and the AI Overview for each one today, including your competitors.",
              },
              {
                icon: FileText,
                title: "Direct-answer rewrites",
                body: "Key pages restructured so the answer comes first: short, factual paragraphs an answer engine can lift verbatim, with every heading a real question.",
              },
              {
                icon: MessageSquare,
                title: "FAQ & schema implementation",
                body: "FAQ and Service schema deployed properly, so machines can parse your answers instead of guessing at them. (Google has retired FAQ and HowTo rich results — schema helps engines understand your content; it never guarantees a featured answer.)",
              },
              {
                icon: Globe,
                title: "Entity & panel hygiene",
                body: "Consistent names, facts and profiles across the sources Google builds knowledge panels from — inconsistencies are a common reason good businesses get passed over.",
              },
              {
                icon: BarChart3,
                title: "Answer visibility tracking",
                body: "Your tracked question set re-checked monthly across featured snippets, knowledge panels and AI Overviews, with screenshots as evidence.",
              },
              {
                icon: TrendingUp,
                title: "Branded search lift",
                body: "Being the answer drives branded searches days later. We track branded query growth in Search Console as the commercial signal behind the answers.",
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
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-3">
            AEO Packages &amp; Pricing
          </h2>
          <p className="text-white/60 text-center mb-10 max-w-2xl mx-auto">
            Published fixed pricing, VAT included. Start with the audit to see
            exactly who owns your answers today, or go straight to the
            retainer if you already know.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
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
                  <span className="text-white/50"> {p.period}</span>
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

      {/* FAQ — every question answered directly (AEO pattern) */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-10">
            AEO Questions, Answered Honestly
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
              AEO and GEO are two halves of AI search visibility — start with
              the guides, then see both services:
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href="/services/generative-engine-optimisation"
                className="flex-1 bg-white/5 border border-white/10 rounded-xl p-4 hover:border-[#9333EA]/40 transition-all"
              >
                <div className="text-white font-semibold text-sm mb-1">
                  Generative Engine Optimisation
                </div>
                <div className="text-white/50 text-xs">
                  Get cited inside ChatGPT, Perplexity and Gemini answers
                </div>
              </a>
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
                href="/blog/schema-markup-guide-2026"
                className="flex-1 bg-white/5 border border-white/10 rounded-xl p-4 hover:border-[#9333EA]/40 transition-all"
              >
                <div className="text-white font-semibold text-sm mb-1">
                  Schema Markup Guide 2026
                </div>
                <div className="text-white/50 text-xs">
                  The structured data answer engines parse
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
            Want to See Who Owns Your Answers Today?
          </h2>
          <p className="text-white/70 mb-6">
            Book a free strategy call and we&apos;ll check your top buyer
            questions live on the call — who holds the snippet, the panel and
            the AI Overview, and what it would take to become the answer
            instead.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-linear-to-r from-[#7C3AED] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-opacity"
          >
            Book My Free Answer Check <ArrowRight size={20} />
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
}
