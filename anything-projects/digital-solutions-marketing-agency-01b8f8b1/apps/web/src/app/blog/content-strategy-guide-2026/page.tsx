// @ts-nocheck
"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import {
  Clock,
  Calendar,
  PenTool,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export default function ContentStrategyGuidePage() {
  const steps = [
    {
      num: "1",
      title: "Build Around Topic Clusters (Not Random Posts)",
      color: "#9333EA",
      body: "Random blog posts dilute authority. Topic clusters concentrate it: one pillar page covering a broad topic comprehensively, surrounded by cluster posts covering specific subtopics, all interlinked. Google sees the connected depth and ranks the whole cluster higher. This post is part of a cluster on SEO — the pillar links to guides on technical SEO, local SEO, schema and page speed.",
      items: [
        "Pick 3–5 core topics your business wants to own",
        "One pillar page per topic (comprehensive guide)",
        "6–10 cluster posts per pillar, each targeting a specific long-tail query",
        "Every cluster post links up to the pillar; pillar links down to every cluster post",
      ],
    },
    {
      num: "2",
      title: "Match Content to the Funnel Stage",
      color: "#4F46E5",
      body: "Not every reader is ready to buy, and content that pitches to researchers fails. Map content to stages: awareness content answers 'what is' and 'why' questions; consideration content compares options and explains process; decision content covers pricing, case studies and objections. A blog with only decision-stage posts reads as sales material; only awareness posts never converts.",
      items: [
        "Awareness: guides, explainers, how-tos (builds trust and traffic)",
        "Consideration: comparisons, process breakdowns, case studies",
        "Decision: pricing guides, FAQs, testimonials, guarantees",
        "Every awareness post should link onward to consideration and decision content",
      ],
    },
    {
      num: "3",
      title: "The Anatomy of Content That Ranks",
      color: "#06B6D4",
      body: "Content that ranks shares a structure: an answer-first opening (the key fact in the first 100 words), scannable sections with descriptive H2s, original insight (data, experience, examples) that competitors don't have, and completeness — it answers the follow-up questions before they're asked. Length follows from completeness, never the reverse.",
      items: [
        "First 100 words: state the answer or key takeaway plainly",
        "H2 every 200–300 words, phrased as questions or clear topics",
        "Original element: your data, your process, your examples — not a reworded competitor post",
        "Tables and lists for anything comparative or sequential",
        "Cover the 'people also ask' questions within the post",
      ],
    },
    {
      num: "4",
      title: "Repurpose Everything (One Idea, Five Assets)",
      color: "#10B981",
      body: "A single strong guide can become a LinkedIn carousel, an email newsletter, a short video script, a social quote graphic, and a sales enablement one-pager. Creating once and distributing five ways is how small teams look bigger than they are. The reverse — five mediocre original pieces — wastes the same effort for less return.",
      items: [
        "Every guide → email summary + 3–5 social posts",
        "Case studies → sales deck slides + website proof sections",
        "FAQs → chatbot training content + schema markup",
        "Guides → lead magnets (PDF versions for email capture)",
      ],
    },
    {
      num: "5",
      title: "Update and Consolidate (Content Decays)",
      color: "#F59E0B",
      body: "Content has a shelf life: statistics age, screenshots date, advice evolves. A quarterly content audit finds the decay: pages losing rankings get refreshed, thin overlapping posts get consolidated into one stronger page, and anything embarrassing gets deleted. Updating an existing underperformer usually beats writing something new.",
      items: [
        "Quarterly: identify top 20 pages by traffic — refresh dates, stats, examples",
        "Find overlapping posts targeting the same keyword — merge into one",
        "Redirect deleted URLs to their replacements",
        "Add visible 'last updated' dates — freshness matters to readers and AI engines",
      ],
    },
    {
      num: "6",
      title: "Measure What Content Actually Does",
      color: "#8B5CF6",
      body: "Pageviews are vanity; contribution is reality. Track which posts are read by people who later convert (GA4's conversion paths show this), which pages assist conversions, and which generate enquiries. Double down on formats that contribute to revenue, and be honest about cutting what only generates traffic.",
      items: [
        "GA4 conversion paths: which content touches buyers before converting",
        "Track enquiries per post, not just traffic per post",
        "Compare content-assisted conversions quarter over quarter",
        "Kill or consolidate content with traffic but zero contribution",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <BlogPostSchema
        slug="content-strategy-guide-2026"
        title="Content Strategy Guide 2026: Topic Clusters, Funnels & Content That Converts"
        description="Learn how to build a content strategy that ranks and converts — topic clusters, funnel-stage mapping, content anatomy, repurposing and content audits. The complete playbook."
        date="2026-06-01"
      />
      <Header />

      <article className="max-w-4xl mx-auto px-4 py-20">
        <div className="mb-12">
          <div className="flex items-center gap-4 text-white/60 text-sm mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={16} />
              <span>June 1, 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} />
              <span>11 min read</span>
            </div>
          </div>

          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Content Strategy Guide: Topic Clusters &amp; Content That Converts
          </h1>

          <p className="text-xl text-white/70 leading-relaxed">
            Publishing randomly is why most business blogs do nothing. This is
            the strategy layer: how to organise content so it builds authority,
            maps to the buyer's journey, and actually generates enquiries — the
            same structure this site's blog runs on.
          </p>
        </div>

        <div className="bg-linear-to-r from-[#EC4899]/20 to-[#9333EA]/20 border border-[#EC4899]/30 rounded-2xl p-8 mb-12">
          <div className="flex items-baseline gap-3">
            <PenTool className="text-[#EC4899]" size={48} />
            <div>
              <p className="text-2xl font-bold text-white mb-2">
                The strategy in one line
              </p>
              <p className="text-white/70 text-lg">
                Own topics, not keywords: clusters of interlinked content that
                prove depth to Google and guide buyers to a decision.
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
            This Blog's Content Strategy (Check It Yourself)
          </h2>
          <ul className="space-y-2">
            {[
              "Topic clusters: SEO cluster (pillar + technical, local, schema, speed guides), web design cluster, AI cluster, e-commerce cluster",
              "Funnel mapping: how-to guides (awareness) → pricing guides (decision) → service pages (conversion)",
              "Answer-first openings on every post, with tables and checklists throughout",
              "Every guide links to its matching service page and related pricing content",
              "Article schema with author and dates on all 30+ posts",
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
            Content Strategy Mistakes That Waste Budget
          </h2>
          <ul className="space-y-3">
            {[
              "Publishing without a keyword or funnel purpose — activity, not strategy",
              "Chasing volume keywords with no buying intent",
              "Ten thin posts instead of one complete guide",
              "Never updating old content while constantly creating new",
              "Measuring pageviews while ignoring conversions",
            ].map((m, i) => (
              <li key={i} className="flex items-start gap-3 text-white/80">
                <span className="text-red-400 mt-1">✗</span>
                {m}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-linear-to-r from-[#EC4899] to-[#9333EA] rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Want a Content Strategy That Generates Enquiries?
          </h2>
          <p className="text-white/90 text-lg mb-6">
            Free strategy session: we'll map your topic clusters, identify the
            content gaps in your market, and build a 90-day plan.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-white text-[#be185d] px-8 py-4 rounded-xl font-semibold hover:bg-white/90 transition-colors"
          >
            Book My Free Strategy Session <ArrowRight size={20} />
          </a>
        </div>
      </article>

      <Footer />
    </div>
  );
}
