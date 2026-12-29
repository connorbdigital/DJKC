// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import {
  Clock,
  Calendar,
  BrainCircuit,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export default function AiSearchVisibilityGuidePage() {
  const steps = [
    {
      num: "1",
      title: "Understand How AI Search Picks Sources",
      color: "#9333EA",
      body: "AI search engines (ChatGPT search, Perplexity, Google AI Overviews, Claude) don't rank pages the way Google does — they retrieve pages, extract facts, and cite sources they can trust. They favour content with clear structure, unambiguous facts, visible authorship, and dates. A page that's vague about who wrote it or when it was updated gets skipped in favour of one that isn't.",
      items: [
        "AI engines extract answers, not just links — write extractable facts",
        "Clear authorship and dates are trust signals for citation",
        "Structured content (headings, lists, tables) is easier to parse than walls of text",
        "Being cited in AI answers is the new 'position 1' — users often don't click further",
      ],
    },
    {
      num: "2",
      title: "Allow AI Crawlers in robots.txt",
      color: "#4F46E5",
      body: "Most sites accidentally block AI crawlers because default robots.txt templates only consider Googlebot. GPTBot, ClaudeBot, PerplexityBot and Google-Extended each need explicit permission. If you want to appear in AI answers, welcome them — each has its own user-agent line in robots.txt.",
      items: [
        "Explicitly allow: GPTBot, ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended",
        "Also consider: Applebot-Extended (Siri/Apple Intelligence), cohere-ai",
        "Keep blocking private/admin areas for all crawlers equally",
        "Check your robots.txt renders correctly at yoursite.com/robots.txt",
      ],
    },
    {
      num: "3",
      title: "Create an llms.txt File (The New Standard)",
      color: "#06B6D4",
      body: "llms.txt is an emerging standard — a markdown file at yoursite.com/llms.txt that gives AI systems a clean summary of your business: what you do, key pages, pricing, and contact details. Think of it as robots.txt for AI comprehension. Early adopters gain visibility while most competitors don't know it exists.",
      items: [
        "Start with a one-paragraph company summary",
        "List key pages with URLs and one-line descriptions",
        "Include pricing, service areas, and contact details as plain facts",
        "Add FAQs in plain text — AI engines extract these directly",
        'Link it from your site\'s head: <link rel="llms" href="/llms.txt">',
      ],
    },
    {
      num: "4",
      title: "Structure Content for Extraction",
      color: "#10B981",
      body: "AI engines parse structure, not prose. A pricing table beats a paragraph about 'competitive pricing'. A bulleted process beats a flowing description. Every section heading should be a question or clear topic. The easier your content is to extract cleanly, the more likely it gets cited accurately.",
      items: [
        "Answer-first paragraphs: state the fact, then explain it",
        "Tables for pricing, comparisons and specs",
        "Lists for processes, features and requirements",
        "One topic per section with descriptive H2s",
        "Avoid burying key facts inside long paragraphs",
      ],
    },
    {
      num: "5",
      title: "Build Entity Clarity (Who Are You, Exactly?)",
      color: "#F59E0B",
      body: "AI engines build knowledge graphs of entities — companies, people, services. If your brand name, services and location are stated inconsistently across your site ('SiteBuildUp' vs 'Site Build Up' vs 'we're a digital agency in the UK'), the entity stays fuzzy. Consistency makes you a clean, citable entity.",
      items: [
        "One consistent brand name everywhere",
        "Consistent service names and descriptions across pages",
        "Same NAP (name, address, phone) in footer, contact page and schema",
        "About page that states plainly: who, what, where, since when",
      ],
    },
    {
      num: "6",
      title: "Measure AI Visibility",
      color: "#8B5CF6",
      body: "AI citations are measurable. Monthly, ask the major AI engines questions your customers would ask ('who builds websites for small UK businesses?', 'how much does AI automation cost UK?') and note whether you're cited. Track which competitors appear instead — their content structure shows you what to improve.",
      items: [
        "Test 5 buyer questions monthly across ChatGPT, Perplexity and Gemini",
        "Log when you're cited and which page was used",
        "When competitors appear instead, study their page structure",
        "Watch referral traffic from AI engines in analytics (perplexity.ai, chat.openai.com referrals)",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="ai-search-visibility-guide-2026"
        title="AI Search Visibility Guide 2026: How to Get Cited by ChatGPT, Perplexity & AI Overviews"
        description="Learn how to make your website visible to AI search engines — robots.txt for AI crawlers, llms.txt, content structure for extraction, and entity clarity. The complete GEO guide."
        date="2026-05-11"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>May 11, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>11 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            AI Search Visibility: Get Cited by ChatGPT &amp; Perplexity
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            A growing share of searches now end in an AI answer, not a click.
            Being cited by AI engines is the new top of page one — and the
            optimisation for it (GEO: Generative Engine Optimisation) is
            different from classic SEO. Here's the complete playbook.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#8B5CF6]/20 to-[#EC4899]/20 border border-[#8B5CF6]/30 rounded-2xl p-8 mb-12">
          <div className="flex items-baseline gap-3">
            <BrainCircuit className="text-[#8B5CF6]" size={48} />
            <div>
              <p className="text-2xl font-bold text-white mb-2">
                The shift in one sentence
              </p>
              <p className="text-white/70 text-lg">
                Google ranks pages; AI engines cite sources. Optimising for
                citation means being unambiguous, structured and verifiable.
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
            This Site's AI Visibility Setup (Check It Yourself)
          </h2>
          <p className="text-white/70 mb-4">
            Everything in this guide is live on this site right now:
          </p>
          <ul className="space-y-2">
            {[
              "llms.txt at /llms.txt — full company summary, services, pricing, FAQs in plain text",
              "robots.txt explicitly welcoming GPTBot, ClaudeBot, PerplexityBot, Google-Extended and more",
              "Article schema on every post — author and dates AI engines need for citation",
              "Answer-first content structure with tables and lists throughout the blog",
              "Consistent entity: one brand name, one NAP, one service vocabulary site-wide",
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
            What Blocks AI Visibility
          </h2>
          <ul className="space-y-3">
            {[
              "Default robots.txt files that accidentally block GPTBot and ClaudeBot",
              "Key facts locked inside images or JavaScript-rendered widgets",
              "Inconsistent brand details that keep your entity fuzzy",
              "No dates or authorship — unverifiable content gets skipped",
              "Walls of text with no extractable structure",
            ].map((m, i) => (
              <li key={i} className="flex items-start gap-3 text-white/80">
                <span className="text-red-400 mt-1">✗</span>
                {m}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-linear-to-r from-[#8B5CF6] to-[#EC4899] rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Want Your Site Cited by AI Engines?
          </h2>
          <p className="text-white/90 text-lg mb-6">
            We implement complete AI visibility — llms.txt, AI crawler access,
            citation-ready structure and schema — as standard in every build.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-white text-[#7c3aed] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
          >
            Get My Free Visibility Audit <ArrowRight size={20} />
          </a>
        </div>
      </article>

      <Footer />
    </div>
  );
}
