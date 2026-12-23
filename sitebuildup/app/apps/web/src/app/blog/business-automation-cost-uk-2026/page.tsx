// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import { Clock, Calendar, Zap, CheckCircle } from "lucide-react";

export default function BusinessAutomationCostPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="business-automation-cost-uk-2026"
        title="Business Automation Cost UK 2026: Workflow Pricing & Time Saved"
        description="What does business process automation cost in the UK in 2026? Workflow pricing from £1,497, hours saved per automation, and which processes to automate first."
        date="2026-03-09"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>March 9, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>8 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Business Automation Cost UK 2026: Workflow Pricing
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            Every repetitive task in your business has a price tag attached to
            it. Here's what automation costs, what each workflow saves, and how
            to prioritise.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#8B5CF6]/20 to-[#EC4899]/20 border border-[#8B5CF6]/30 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">Quick Answer</h2>
          <div className="flex items-baseline gap-3">
            <Zap className="text-[#8B5CF6]" size={48} />
            <div>
              <p className="text-4xl font-bold text-white mb-2">
                £1,497 – £5,997
              </p>
              <p className="text-white/70 text-lg">
                Typical automation saves 15–25 hours/week — that's
                £1,500–£2,500/month in recovered capacity
              </p>
            </div>
          </div>
        </div>

        <div className="prose prose-invert max-w-none">
          <h2 className="text-3xl font-bold text-white mb-6">
            What Each Automation Costs and Saves
          </h2>

          <div className="space-y-4 mb-12">
            {[
              {
                workflow: "Lead capture → CRM → follow-up sequence",
                cost: "£1,497",
                saves: "10–15 hrs/week",
                body: "Every enquiry auto-logged, scored and followed up. No lead left waiting.",
              },
              {
                workflow: "Quote/proposal generator",
                cost: "£1,497",
                saves: "8–12 hrs/week",
                body: "Branded quotes generated in minutes from your price list, sent for e-signature.",
              },
              {
                workflow: "Invoice generation + payment chasing",
                cost: "£1,497",
                saves: "4–6 hrs/week",
                body: "Invoices auto-created from completed jobs; polite escalating reminders until paid.",
              },
              {
                workflow: "Booking + reminder system",
                cost: "£1,997",
                saves: "6–10 hrs/week",
                body: "Self-service booking with automated confirmations and no-show reminders.",
              },
              {
                workflow: "Customer support AI + triage",
                cost: "£2,997",
                saves: "15–20 hrs/week",
                body: "AI answers common questions 24/7, routes complex issues with full context.",
              },
              {
                workflow: "Reporting dashboard (auto-compiled)",
                cost: "£2,497",
                saves: "5–10 hrs/week",
                body: "Weekly numbers pulled from all your systems into one live dashboard.",
              },
            ].map((w, i) => (
              <div
                key={i}
                className="bg-white/5 border border-white/10 rounded-xl p-6"
              >
                <div className="flex items-start justify-between gap-4 mb-2 flex-wrap">
                  <h3 className="text-lg font-bold text-white">{w.workflow}</h3>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-sm font-semibold text-green-400">
                      Saves {w.saves}
                    </span>
                    <span className="text-xl font-bold text-[#8B5CF6]">
                      {w.cost}
                    </span>
                  </div>
                </div>
                <p className="text-white/70 text-sm">{w.body}</p>
              </div>
            ))}
          </div>

          <h2 className="text-3xl font-bold text-white mb-6">
            The Prioritisation Formula
          </h2>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-12">
            <p className="text-white/80 mb-4">
              Rank every repetitive task by two numbers:
            </p>
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div className="bg-white/5 rounded-xl p-4">
                <h4 className="text-white font-bold mb-2">
                  1. Hours per week × hourly cost
                </h4>
                <p className="text-white/60 text-sm">
                  The true annual cost of the task. A 5 hr/week task at £25/hr
                  costs £6,500/year.
                </p>
              </div>
              <div className="bg-white/5 rounded-xl p-4">
                <h4 className="text-white font-bold mb-2">
                  2. Rule-based vs judgement-based
                </h4>
                <p className="text-white/60 text-sm">
                  If a person follows clear rules to do it, it can be automated.
                  If it needs real judgement, it can't (yet).
                </p>
              </div>
            </div>
            <p className="text-white/80">
              <strong className="text-white">Automate first:</strong> high hours
              + rule-based. That's where payback lands in weeks, not months.
            </p>
          </div>

          <div className="bg-linear-to-r from-[#8B5CF6] to-[#EC4899] rounded-2xl p-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">
              Find Your Highest-ROI Automation Free
            </h2>
            <p className="text-white/90 text-lg mb-6">
              Free 30-minute assessment: we map your workflows, rank them by
              ROI, and show you the payback maths for your business.
            </p>
            <a
              href="/book-consultation"
              className="inline-block bg-white text-[#7c3aed] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
            >
              Book My Free Assessment
            </a>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}
