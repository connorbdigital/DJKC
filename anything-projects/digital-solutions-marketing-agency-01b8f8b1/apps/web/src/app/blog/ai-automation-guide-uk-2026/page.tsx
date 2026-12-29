// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import { Clock, Calendar, Bot, CheckCircle, ArrowRight } from "lucide-react";

export default function AiAutomationGuidePage() {
  const steps = [
    {
      num: "1",
      title: "Audit Your Repetitive Work (Find the Candidates)",
      color: "#9333EA",
      body: "List every task your team does more than twice a week. For each, note: hours per week it consumes, and whether it follows clear rules. The best automation candidates are high-hours AND rule-based — things like lead follow-up, quote generation, invoice chasing, and answering the same ten customer questions.",
      items: [
        "List every task done 2+ times per week",
        "Score each: hours/week × hourly cost = annual cost",
        "Mark which ones follow clear rules (automatable) vs need judgement (not yet)",
        "Rank by annual cost — start at the top of the automatable list",
      ],
    },
    {
      num: "2",
      title: "Start With One Workflow (Not Ten)",
      color: "#4F46E5",
      body: "The businesses that fail with automation try to automate everything at once, end up with half-configured tools, and blame the technology. Pick the single highest-cost workflow from your audit. Automate it fully, measure it for a month, then expand. One working automation beats five half-finished ones.",
      items: [
        "Choose ONE workflow — the top of your ranked list",
        "Document the current process step by step before automating it",
        "Define success: hours saved, response time, or leads captured",
        "Set a review date 30 days out",
      ],
    },
    {
      num: "3",
      title: "The Quick Wins (Automate These First)",
      color: "#06B6D4",
      body: "Across hundreds of UK businesses, the same five automations deliver the fastest payback. They're unglamorous, rule-based, and eat 20+ hours a week in most small businesses. If you're wondering where to start, start here.",
      items: [
        "Lead capture → instant personalised response → CRM logging → follow-up scheduled",
        "Quote/proposal generation from your price list (3 hours → 10 minutes)",
        "Invoice creation + polite escalating payment reminders",
        "FAQ answering: AI chatbot trained on your actual questions and answers",
        "Weekly reporting: numbers pulled from your systems into one dashboard automatically",
      ],
    },
    {
      num: "4",
      title: "AI Chatbots: Train on Your Real Content",
      color: "#10B981",
      body: "A generic chatbot is a gimmick. A useful one is trained on your actual business: your services, your pricing, your process, your FAQs, and the last 100 real customer questions. Feed it your website content, service documents and email templates — then test it with the awkward questions real customers ask, not the polite ones you'd like them to ask.",
      items: [
        "Feed it: service pages, pricing, FAQs, process docs, past email replies",
        "Test with real customer questions from your inbox",
        "Always give an escape hatch to a human",
        "Review its answers weekly for the first month — correct and retrain",
      ],
    },
    {
      num: "5",
      title: "The Human Handoff (Design It Deliberately)",
      color: "#F59E0B",
      body: "Automation should handle the routine 80% and route the critical 20% to humans with full context. Define the handoff triggers clearly: complaint keywords, deals above a value, questions the bot can't answer confidently. A customer should never feel trapped talking to a machine that doesn't understand them.",
      items: [
        "Handoff triggers: complaints, high-value enquiries, low AI confidence",
        "The human receives the full conversation history — customers never repeat themselves",
        "Response time promise for handoffs (and keep it)",
        "Review handoffs weekly — they show where your automation needs training",
      ],
    },
    {
      num: "6",
      title: "Measure Payback, Then Scale",
      color: "#8B5CF6",
      body: "After 30 days, compare against your baseline: hours actually saved, response times, leads captured. Calculate payback: if a £2,997 automation saves 15 hours a week at £25/hour, it pays for itself in 8 weeks and returns ~£19,000 over a year. Once one workflow proves ROI, scaling to the next is easy — and funded by the savings.",
      items: [
        "Compare 30-day metrics against your documented baseline",
        "Calculate payback period in weeks",
        "Reinvest savings into the next workflow on your list",
        "Quarterly: re-audit — new repetitive work always appears as you grow",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="ai-automation-guide-uk-2026"
        title="AI Automation Guide 2026: How UK Businesses Implement AI That Actually Pays Back"
        description="Learn how to implement AI automation step by step — auditing tasks, choosing first workflows, training chatbots, human handoffs and measuring payback. The practical playbook."
        date="2026-04-13"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>April 13, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>11 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            AI Automation Guide: How to Implement AI That Pays Back
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            Most AI projects fail because businesses buy tools before finding
            problems. This is the sequence that works: audit, pick one, automate
            fully, measure, scale. The same approach behind the AI systems we
            build for clients.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#10B981]/20 to-[#06B6D4]/20 border border-[#10B981]/30 rounded-2xl p-8 mb-12">
          <div className="flex items-baseline gap-3">
            <Bot className="text-[#10B981]" size={48} />
            <div>
              <p className="text-2xl font-bold text-white mb-2">
                The rule that prevents expensive mistakes
              </p>
              <p className="text-white/70 text-lg">
                Automate processes that follow rules. Assist processes that need
                judgement. Never automate what you don't understand.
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
            The ROI Maths (Real Example)
          </h2>
          <div className="space-y-2">
            {[
              ["Admin hours automated", "15 hrs/week"],
              ["Effective hourly cost", "£25"],
              ["Monthly saving", "£1,625"],
              ["Typical automation investment", "£2,997 one-off"],
              ["Payback period", "7.4 weeks"],
              ["12-month net gain", "£16,503"],
            ].map(([k, v], i) => (
              <div
                key={k}
                className="flex justify-between py-2 border-b border-white/10"
              >
                <span className="text-white/60">{k}</span>
                <span
                  className={`font-semibold ${i >= 3 ? "text-green-400" : "text-white"}`}
                >
                  {v}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">
            When NOT to Automate
          </h2>
          <ul className="space-y-3">
            {[
              "The process is broken — automation makes broken processes fail faster",
              "Volume is tiny — under 10 enquiries a month, a good checklist beats a bot",
              "Nobody will own it — unowned automations decay and embarrass you publicly",
              "The vendor can't show the payback maths — they're selling technology, not outcomes",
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
            Find Your First Automation Free
          </h2>
          <p className="text-white/90 text-lg mb-6">
            Free 30-minute assessment: we map your workflows, rank them by ROI,
            and show you the exact payback maths for your business.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-white text-[#0d9488] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
          >
            Book My Free Assessment <ArrowRight size={20} />
          </a>
        </div>
      </article>

      <Footer />
    </div>
  );
}
