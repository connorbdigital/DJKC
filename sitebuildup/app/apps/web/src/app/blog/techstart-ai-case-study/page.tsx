// @ts-nocheck
"use client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import {
  Calendar,
  Clock,
  User,
  ArrowLeft,
  CheckCircle,
  TrendingUp,
  ArrowRight,
  Star,
} from "lucide-react";

export default function TechStartCaseStudyPage() {
  const results = [
    {
      metric: "Revenue Increase",
      before: "£42k/mo",
      after: "£127k/mo",
      change: "+202%",
    },
    {
      metric: "Customer Acquisition Cost",
      before: "£185",
      after: "£67",
      change: "-64%",
    },
    {
      metric: "Support Tickets Handled by AI",
      before: "0%",
      after: "78%",
      change: "+78%",
    },
    {
      metric: "Time-to-Quote",
      before: "3 days",
      after: "4 minutes",
      change: "-99%",
    },
  ];

  return (
    <div className="min-h-screen bg-[#050510]">
      <BlogPostSchema
        slug="techstart-ai-case-study"
        title="How We Helped a Manchester B2B SaaS Company 3x Their Revenue with AI Automation"
        description="TechStart UK went from £42k to £127k monthly revenue in 6 months with AI automation. Here's exactly what we did."
      />
      <Header />
      <article className="max-w-4xl mx-auto px-4 sm:px-6 pt-32 pb-20">
        <a
          href="/blog"
          className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm mb-10 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Blog
        </a>

        <div className="mb-10">
          <div className="inline-flex items-center gap-2 bg-[#06B6D4]/10 border border-[#06B6D4]/20 rounded-full px-4 py-1.5 text-sm text-[#06B6D4] font-medium mb-6">
            Case Study
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight mb-6">
            How We Helped a Manchester B2B SaaS Company 3x Their Revenue with AI
            Automation
          </h1>
          <p className="text-xl text-white/60 leading-relaxed mb-8">
            TechStart UK went from £42k to £127k monthly revenue in 6 months.
            Here's exactly what we did — and what you can learn from it.
          </p>
          <div className="flex flex-wrap gap-6 text-sm text-white/40">
            <span className="flex items-center gap-2">
              <User className="w-4 h-4" /> SiteBuildUp Team
            </span>
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4" /> January 2026
            </span>
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4" /> 12 min read
            </span>
          </div>
        </div>

        {/* Results banner */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-12">
          {results.map(({ metric, before, after, change }) => (
            <div
              key={metric}
              className="rounded-2xl p-4 text-center border border-white/8"
              style={{ background: "rgba(255,255,255,0.03)" }}
            >
              <div className="text-[#10B981] font-black text-xl mb-1">
                {change}
              </div>
              <div className="text-white text-xs font-bold mb-2">{metric}</div>
              <div className="text-white/30 text-xs">
                {before} → {after}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-8 text-white/75 leading-relaxed">
          <section>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-4">
              The Challenge
            </h2>
            <p>
              When TechStart UK approached us in January 2025, they were a
              growing B2B software company with a serious bottleneck problem.
              Their sales team was spending{" "}
              <strong className="text-white">
                3 days manually preparing each quote
              </strong>
              , their support team was overwhelmed with repetitive tickets, and
              their website was converting at just 0.8% — well below the
              industry average of 2.5%.
            </p>
            <p className="mt-4">
              Founder James Mitchell put it simply: "We knew we needed to scale,
              but every time we grew, our operational costs grew faster than our
              revenue. We were running to stand still."
            </p>
          </section>

          <div className="bg-white/3 border border-white/8 rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#9333EA]/20 flex items-center justify-center shrink-0">
                <Star className="w-6 h-6 text-[#9333EA]" />
              </div>
              <blockquote>
                <p className="text-white italic text-lg leading-relaxed">
                  "Before SiteBuildUp, I was working 70-hour weeks just to keep
                  up. Six months later, revenue has tripled and I work a normal
                  40-hour week. The AI automation handles what used to take
                  three members of staff."
                </p>
                <footer className="mt-3 text-white/50 text-sm">
                  — James Mitchell, CEO, TechStart UK
                </footer>
              </blockquote>
            </div>
          </div>

          <section>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-4">
              Our Approach: The 4-Phase Transformation
            </h2>

            {[
              {
                phase: "Phase 1",
                title: "Audit & Strategy (Weeks 1-2)",
                color: "#9333EA",
                content:
                  "We began with a comprehensive audit of their existing tech stack, customer journey, and operational bottlenecks. This revealed three critical opportunities: their quoting process, customer support, and website conversion rate.",
                items: [
                  "Full operational audit",
                  "Customer journey mapping",
                  "ROI opportunity analysis",
                  "Technology recommendations",
                  "12-month roadmap",
                ],
              },
              {
                phase: "Phase 2",
                title: "AI-Powered Quote System (Weeks 3-6)",
                color: "#4F46E5",
                content:
                  "We built a custom AI quoting engine that could analyse a prospect's requirements and generate accurate, personalised quotes in under 4 minutes — replacing a 3-day manual process.",
                items: [
                  "Custom NLP model trained on 2,000+ historical quotes",
                  "Integration with their existing CRM",
                  "Automated approval workflows",
                  "PDF generation with branding",
                  "CRM auto-update on acceptance",
                ],
              },
              {
                phase: "Phase 3",
                title: "AI Customer Support (Weeks 5-10)",
                color: "#06B6D4",
                content:
                  "We deployed a conversational AI trained on their entire knowledge base, product documentation, and historical support tickets. It now handles 78% of all support queries without human intervention.",
                items: [
                  "Custom GPT-4 powered chatbot",
                  "Integration with their ticketing system",
                  "Escalation to human agents when needed",
                  "Continuous learning from resolved tickets",
                  "Multi-channel (website, email, WhatsApp)",
                ],
              },
              {
                phase: "Phase 4",
                title: "Website Conversion Optimisation (Weeks 8-14)",
                color: "#10B981",
                content:
                  "We redesigned their website with a focus on conversion psychology, social proof, and clear value propositions. Combined with a new lead capture system, conversion rate jumped from 0.8% to 3.2%.",
                items: [
                  "Full website redesign",
                  "A/B testing implementation",
                  "Social proof integration (reviews, case studies)",
                  "Exit intent popups",
                  "Heat map analysis and iteration",
                ],
              },
            ].map(({ phase, title, color, content, items }) => (
              <div
                key={phase}
                className="border-l-2 pl-6 mb-8"
                style={{ borderColor: color }}
              >
                <div
                  className="text-xs font-bold uppercase tracking-widest mb-1"
                  style={{ color }}
                >
                  {phase}
                </div>
                <h3 className="text-xl font-black text-white mb-3">{title}</h3>
                <p className="text-white/60 mb-4">{content}</p>
                <ul className="space-y-2">
                  {items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm">
                      <CheckCircle
                        className="w-4 h-4 shrink-0 mt-0.5"
                        style={{ color }}
                      />
                      <span className="text-white/70">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-4">
              The Results at 6 Months
            </h2>
            <div className="space-y-4">
              {[
                {
                  label: "Monthly Revenue",
                  value: "£42k → £127k (+202%)",
                  icon: TrendingUp,
                  color: "#10B981",
                },
                {
                  label: "Support Team Size",
                  value: "5 staff → 2 staff (+ AI handles 78%)",
                  icon: User,
                  color: "#9333EA",
                },
                {
                  label: "Time-to-Quote",
                  value: "3 days → 4 minutes (-99%)",
                  icon: Clock,
                  color: "#4F46E5",
                },
                {
                  label: "Website Conversion Rate",
                  value: "0.8% → 3.2% (+300%)",
                  icon: TrendingUp,
                  color: "#06B6D4",
                },
              ].map(({ label, value, icon: Icon, color }) => (
                <div
                  key={label}
                  className="flex items-center gap-4 bg-white/3 border border-white/8 rounded-xl p-4"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: color + "20" }}
                  >
                    <Icon className="w-5 h-5" style={{ color }} />
                  </div>
                  <div>
                    <div className="text-white/50 text-xs font-medium">
                      {label}
                    </div>
                    <div className="text-white font-bold">{value}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-4">
              What You Can Apply to Your Business
            </h2>
            <p>
              Every business is different, but TechStart UK's transformation
              reveals some universal principles:
            </p>
            <ul className="space-y-3 mt-4">
              {[
                "Identify your biggest operational bottleneck first — that's where AI delivers the fastest ROI",
                "Don't try to automate everything at once — the phased approach let us optimise each system before moving to the next",
                "AI augments your team, it doesn't replace it — TechStart UK reinvested savings into sales, which further accelerated growth",
                "Website conversion is often the highest-ROI improvement — a 4x increase in conversion is like 4x-ing your marketing budget for free",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-[#9333EA] mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="mt-16 bg-linear-to-r from-[#06B6D4]/20 to-[#9333EA]/20 border border-[#06B6D4]/30 rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-black text-white mb-3">
            Could Your Business Achieve Similar Results?
          </h3>
          <p className="text-white/60 mb-6">
            Book a free strategy session and we'll identify your top 3 AI
            automation opportunities — and estimate the ROI for each.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-opacity"
            style={{ background: "linear-gradient(135deg, #06B6D4, #9333EA)" }}
          >
            Get My Free AI Audit <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </article>
      <Footer />
    </div>
  );
}
