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
  ArrowRight,
  TrendingUp,
  MousePointer,
  BarChart,
} from "lucide-react";

export default function ConversionRatePage() {
  return (
    <div className="min-h-screen bg-[#050510]">
      <BlogPostSchema
        slug="increase-website-conversion-rate-2025"
        title="17 Proven Ways to Increase Your Website Conversion Rate in 2025 (UK Business Guide)"
        description="The average UK business website converts at just 1.5%. Implement these evidence-based tactics and watch your leads and sales multiply — without spending more on ads."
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
          <div className="inline-flex items-center gap-2 bg-[#F59E0B]/10 border border-[#F59E0B]/20 rounded-full px-4 py-1.5 text-sm text-[#F59E0B] font-medium mb-6">
            Conversion Optimisation
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight mb-6">
            17 Proven Ways to Increase Your Website Conversion Rate in 2025 (UK
            Business Guide)
          </h1>
          <p className="text-xl text-white/60 leading-relaxed mb-8">
            The average UK business website converts at just 1.5%. Implement
            these evidence-based tactics and watch your leads and sales multiply
            — without spending more on ads.
          </p>
          <div className="flex flex-wrap gap-6 text-sm text-white/40">
            <span className="flex items-center gap-2">
              <User className="w-4 h-4" /> SiteBuildUp Growth Team
            </span>
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4" /> September 2025
            </span>
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4" /> 14 min read
            </span>
          </div>
        </div>

        <div
          className="w-full h-64 rounded-2xl mb-12 flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #1a1500, #2d1a00)" }}
        >
          <div className="text-center">
            <TrendingUp className="w-16 h-16 text-[#F59E0B] mx-auto mb-4" />
            <p className="text-white/40 text-sm">
              Turn More Visitors into Customers
            </p>
          </div>
        </div>

        <div className="space-y-10 text-white/75 leading-relaxed">
          <div className="bg-[#F59E0B]/10 border border-[#F59E0B]/20 rounded-2xl p-6">
            <h3 className="text-white font-bold mb-2">
              📊 The Business Case for CRO
            </h3>
            <p className="text-white/70 text-sm">
              If your site gets 1,000 visitors/month and converts at 1.5%, you
              get 15 leads. Double your conversion rate to 3% and you get 30
              leads —{" "}
              <strong className="text-white">from the same traffic.</strong>{" "}
              That's like getting your marketing budget for free.
            </p>
          </div>

          {[
            {
              num: "1",
              title: "Add a Clear, Compelling Value Proposition Above the Fold",
              color: "#9333EA",
              content:
                "Within 5 seconds of landing on your site, visitors should know exactly what you do, who you do it for, and why you're better than the competition. Most UK business websites fail this test spectacularly.",
              tips: [
                "Be specific: '5-page website in 1 week from £795' beats 'we build websites'",
                "Address the outcome, not the feature: 'More customers online' not 'beautiful design'",
                "Test your headline on someone who doesn't know your business — do they understand immediately?",
              ],
            },
            {
              num: "2",
              title: "Place Your Primary CTA Where the Eye Goes",
              color: "#4F46E5",
              content:
                "Heatmap studies show UK visitors spend 80% of their time above the fold and naturally look top-left to bottom-right. Your primary call-to-action must follow this pattern.",
              tips: [
                "Use contrasting colour for your CTA button (not your brand colour)",
                "Make it action-oriented: 'Get My Free Quote' beats 'Contact Us'",
                "Repeat the CTA at logical decision points throughout the page",
              ],
            },
            {
              num: "3",
              title:
                "Add Social Proof Everywhere — Not Just on a Testimonials Page",
              color: "#06B6D4",
              content:
                "92% of buyers read reviews before making a purchase. Yet most businesses hide all their social proof on a separate page nobody visits. Embed proof throughout your entire site.",
              tips: [
                "Add star ratings and review counts near your CTA buttons",
                "Include client logos on your homepage (with permission)",
                "Show real numbers: '127 UK businesses served this year' beats 'many happy clients'",
                "Use video testimonials — they convert 80% better than text",
              ],
            },
            {
              num: "4",
              title: "Dramatically Reduce Page Load Time",
              color: "#10B981",
              content:
                "A 1-second delay in page load time reduces conversions by 7%. On mobile (now 63% of UK web traffic), this impact is even worse. Google also penalises slow sites in rankings.",
              tips: [
                "Target under 2.5 seconds Largest Contentful Paint (use PageSpeed Insights)",
                "Compress all images — use WebP format, not JPG",
                "Remove unused JavaScript and CSS",
                "Use a CDN for static assets",
              ],
            },
            {
              num: "5",
              title: "Make Your Forms Shorter and Smarter",
              color: "#F59E0B",
              content:
                "Every additional form field reduces conversion by 10-15%. A common mistake is asking for everything upfront when you only need enough to start a conversation.",
              tips: [
                "For lead gen: name + email + one qualifying question is enough",
                "Use progressive disclosure — reveal additional fields only when needed",
                "Auto-populate fields where possible (postcode lookup, etc.)",
                "Always explain why you need each piece of data",
              ],
            },
            {
              num: "6",
              title: "Add Live Chat or an AI Assistant",
              color: "#8B5CF6",
              content:
                "Visitors who use live chat convert at 5x the rate of those who don't. Even a well-designed AI chatbot that handles common questions boosts conversion significantly.",
              tips: [
                "Trigger chat proactively after 30 seconds on key pages",
                "Train your chatbot on your most common questions",
                "Always offer a human escalation path",
                "Measure chat-to-conversion rate separately from overall conversion",
              ],
            },
            {
              num: "7",
              title: "Use Urgency and Scarcity — But Only When Real",
              color: "#EF4444",
              content:
                "Genuine urgency (limited availability, seasonal pricing, real deadlines) increases conversion by 20-30%. Fake countdown timers actually damage trust once visitors notice they reset.",
              tips: [
                "Only 3 consultation slots available this month — show actual booking calendar",
                "This month's pricing ends [real date]",
                "Currently serving [X] clients — joining waitlist is genuine scarcity",
              ],
            },
            {
              num: "8",
              title: "Implement an Exit Intent Strategy",
              color: "#EC4899",
              content:
                "20-25% of visitors who are about to leave will respond to a well-timed exit intent offer. This is your last chance to convert someone who was already engaged enough to stay on your page.",
              tips: [
                "Offer something genuinely valuable: free audit, PDF guide, first-month discount",
                "Don't show exit intent on every page — it becomes annoying",
                "A/B test different offers to find what resonates",
              ],
            },
          ].map(({ num, title, color, content, tips }) => (
            <section key={num}>
              <div className="flex items-start gap-4 mb-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-white font-black text-sm"
                  style={{ backgroundColor: color }}
                >
                  {num}
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white">
                  {title}
                </h2>
              </div>
              <p className="text-white/60 mb-4 ml-12">{content}</p>
              <ul className="space-y-2 ml-12">
                {tips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2 text-sm">
                    <CheckCircle
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color }}
                    />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <section>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-6">
              Quick Wins You Can Implement This Week
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                {
                  icon: MousePointer,
                  title: "Change 'Submit' to action text",
                  desc: "Replace generic button text with specific outcomes: 'Get My Free Quote', 'Start My Project'",
                  effort: "5 mins",
                  impact: "+15% CTR",
                },
                {
                  icon: BarChart,
                  title: "Add one testimonial near each CTA",
                  desc: "Copy-paste your best review right above or below every conversion button",
                  effort: "30 mins",
                  impact: "+20% CVR",
                },
                {
                  icon: CheckCircle,
                  title: "Add trust signals to the checkout",
                  desc: "Security badges, guarantee text, and payment logos near the buy button",
                  effort: "1 hour",
                  impact: "+25% checkout completion",
                },
                {
                  icon: TrendingUp,
                  title: "Create a dedicated landing page per traffic source",
                  desc: "Ads traffic should land on a page that matches the ad. Remove the header nav for PPC traffic.",
                  effort: "2 hours",
                  impact: "+40% ad conversion",
                },
              ].map(({ icon: Icon, title, desc, effort, impact }) => (
                <div
                  key={title}
                  className="bg-white/3 border border-white/8 rounded-xl p-5"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-[#F59E0B]/20 rounded-lg flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#F59E0B]" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-white font-bold text-sm mb-1">
                        {title}
                      </h4>
                      <p className="text-white/50 text-xs mb-3">{desc}</p>
                      <div className="flex gap-3 text-xs">
                        <span className="text-white/30">⏱ {effort}</span>
                        <span className="text-green-400 font-bold">
                          {impact}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-4">
              Benchmark: What's a Good Conversion Rate?
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 text-white font-bold">
                      Industry
                    </th>
                    <th className="text-center py-3 px-4 text-white font-bold">
                      Average CVR
                    </th>
                    <th className="text-center py-3 px-4 text-[#F59E0B] font-bold">
                      Top 10% CVR
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {[
                    ["Professional Services", "2.5%", "5.0%"],
                    ["E-Commerce (UK)", "1.8%", "4.2%"],
                    ["SaaS / Software", "3.0%", "7.0%"],
                    ["B2B Services", "1.5%", "3.5%"],
                    ["Finance / Insurance", "2.0%", "4.5%"],
                    ["Healthcare", "3.5%", "6.0%"],
                  ].map(([ind, avg, top]) => (
                    <tr key={ind} className="hover:bg-white/3">
                      <td className="py-3 px-4 text-white/70">{ind}</td>
                      <td className="py-3 px-4 text-center text-white/60">
                        {avg}
                      </td>
                      <td className="py-3 px-4 text-center text-[#F59E0B] font-bold">
                        {top}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="mt-16 bg-linear-to-r from-[#F59E0B]/20 to-[#9333EA]/20 border border-[#F59E0B]/30 rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-black text-white mb-3">
            Get a Free Conversion Rate Audit
          </h3>
          <p className="text-white/60 mb-6">
            Our specialists will review your website and identify your top 5
            conversion rate improvements — with estimated impact for each.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-opacity"
            style={{ background: "linear-gradient(135deg, #F59E0B, #9333EA)" }}
          >
            Get Free CRO Audit <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </article>
      <Footer />
    </div>
  );
}
