// @ts-nocheck
"use client";

import { Check, X, Star, TrendingUp, Zap, Shield } from "lucide-react";

export default function ComparisonTables() {
  return (
    <div className="space-y-16">
      {/* Agency vs DIY */}
      <div>
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
            Agency vs DIY Website Builder
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            Why a professional agency delivers better ROI than drag-and-drop
            builders
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left p-4 text-white/60 font-medium">
                  Feature
                </th>
                <th className="text-center p-4">
                  <div className="inline-flex flex-col items-center">
                    <div className="w-12 h-12 rounded-xl bg-linear-to-r from-[#9333EA] to-[#4F46E5] flex items-center justify-center mb-2">
                      <Star className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-white font-bold">SiteBuildUp</span>
                    <span className="text-white/40 text-xs">
                      Professional Agency
                    </span>
                  </div>
                </th>
                <th className="text-center p-4">
                  <div className="inline-flex flex-col items-center">
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center mb-2">
                      <div className="text-2xl">🛠️</div>
                    </div>
                    <span className="text-white/70 font-medium">
                      DIY Builders
                    </span>
                    <span className="text-white/40 text-xs">
                      Wix, Squarespace, etc.
                    </span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                {
                  feature: "Custom design tailored to your brand",
                  agency: true,
                  diy: false,
                },
                {
                  feature: "Advanced functionality & integrations",
                  agency: true,
                  diy: "limited",
                },
                {
                  feature: "SEO optimization (rank on Google)",
                  agency: true,
                  diy: "basic",
                },
                {
                  feature: "Mobile-optimized & fast loading",
                  agency: true,
                  diy: "limited",
                },
                {
                  feature: "Ongoing support & maintenance",
                  agency: true,
                  diy: false,
                },
                {
                  feature: "Scalable (grows with your business)",
                  agency: true,
                  diy: false,
                },
                {
                  feature: "Own your code (no vendor lock-in)",
                  agency: true,
                  diy: false,
                },
                {
                  feature: "Professional copywriting",
                  agency: true,
                  diy: false,
                },
                {
                  feature: "Conversion rate optimization",
                  agency: true,
                  diy: false,
                },
                {
                  feature: "Time to launch",
                  agency: "2-4 weeks",
                  diy: "Days-weeks",
                },
                {
                  feature: "Total cost (1st year)",
                  agency: "£1,500-£5,000",
                  diy: "£150-£400 + your time",
                },
                {
                  feature: "Pricing model",
                  agency: "Fixed price, agreed upfront",
                  diy: "Subscription + your time",
                },
              ].map((row, idx) => (
                <tr
                  key={idx}
                  className="border-b border-white/5 hover:bg-white/5 transition-colors"
                >
                  <td className="p-4 text-white/80">{row.feature}</td>
                  <td className="p-4 text-center">
                    {row.agency === true ? (
                      <Check className="w-6 h-6 text-green-500 mx-auto" />
                    ) : row.agency === false ? (
                      <X className="w-6 h-6 text-white/20 mx-auto" />
                    ) : (
                      <span className="text-[#9333EA] font-semibold">
                        {row.agency}
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-center">
                    {row.diy === true ? (
                      <Check className="w-6 h-6 text-green-500 mx-auto" />
                    ) : row.diy === false ? (
                      <X className="w-6 h-6 text-red-500/50 mx-auto" />
                    ) : (
                      <span className="text-white/40 text-sm">{row.diy}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 p-6 rounded-xl bg-[#9333EA]/10 border border-[#9333EA]/20">
          <p className="text-white/80 text-center">
            <strong className="text-white">Bottom line:</strong> DIY builders
            are great for hobby sites, but professional businesses see{" "}
            <strong className="text-[#C084FC]">3-5x better ROI</strong> with a
            custom agency-built website.
          </p>
        </div>
      </div>

      {/* Us vs Competitors */}
      <div>
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
            Why Choose SiteBuildUp?
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            How we compare to other UK web agencies
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Competitors */}
          <div
            className="rounded-2xl border border-white/10 p-6"
            style={{
              background: "rgba(255,255,255,0.03)",
              backdropFilter: "blur(16px)",
            }}
          >
            <h3 className="text-xl font-bold text-white/60 mb-6">
              Typical UK Agency
            </h3>
            <ul className="space-y-3">
              {[
                { icon: X, text: "6-12 week timelines", negative: true },
                { icon: X, text: "£5k-£15k+ per project", negative: true },
                { icon: X, text: "Outsourced development", negative: true },
                { icon: Check, text: "Professional design" },
                { icon: X, text: "Limited ongoing support", negative: true },
                { icon: Check, text: "Good quality" },
                { icon: X, text: "Hidden costs & upsells", negative: true },
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <item.icon
                    className={`w-5 h-5 shrink-0 ${item.negative ? "text-red-500/50" : "text-green-500/50"}`}
                  />
                  <span className="text-white/60 text-sm">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Us (Highlighted) */}
          <div
            className="relative rounded-2xl border-2 border-[#9333EA] p-6"
            style={{
              background:
                "linear-gradient(135deg, rgba(147,51,234,0.1), rgba(79,70,229,0.05))",
              backdropFilter: "blur(16px)",
            }}
          >
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white text-sm font-bold">
              Best Value
            </div>
            <div className="flex items-center gap-2 mb-6">
              <Star className="w-6 h-6 text-[#9333EA]" />
              <h3 className="text-xl font-bold text-white">SiteBuildUp</h3>
            </div>
            <ul className="space-y-3">
              {[
                { icon: Check, text: "2-4 week delivery" },
                { icon: Check, text: "£995-£3,995 fixed pricing" },
                { icon: Check, text: "In-house UK team" },
                { icon: Check, text: "Award-winning design" },
                { icon: Check, text: "30 days free support included" },
                { icon: Check, text: "Enterprise-grade quality" },
                { icon: Check, text: "Transparent, all-in pricing" },
                {
                  icon: Shield,
                  text: "30-day money-back guarantee",
                  special: true,
                },
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <item.icon
                    className={`w-5 h-5 shrink-0 ${item.special ? "text-[#9333EA]" : "text-green-500"}`}
                  />
                  <span
                    className={`text-sm ${item.special ? "text-[#C084FC] font-semibold" : "text-white"}`}
                  >
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Freelancers */}
          <div
            className="rounded-2xl border border-white/10 p-6"
            style={{
              background: "rgba(255,255,255,0.03)",
              backdropFilter: "blur(16px)",
            }}
          >
            <h3 className="text-xl font-bold text-white/60 mb-6">Freelancer</h3>
            <ul className="space-y-3">
              {[
                { icon: Check, text: "Lower cost (£500-£3k)" },
                { icon: X, text: "Variable quality", negative: true },
                { icon: X, text: "Single point of failure", negative: true },
                { icon: X, text: "Limited availability", negative: true },
                { icon: X, text: "No team support", negative: true },
                { icon: Check, text: "Fast communication" },
                { icon: X, text: "May disappear post-launch", negative: true },
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <item.icon
                    className={`w-5 h-5 shrink-0 ${item.negative ? "text-red-500/50" : "text-green-500/50"}`}
                  />
                  <span className="text-white/60 text-sm">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-white/70 mb-4">
            <strong className="text-white">Over 750 UK businesses</strong> trust
            us because we deliver{" "}
            <strong className="text-[#C084FC]">
              agency-quality work at freelancer-friendly prices
            </strong>
            .
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity"
          >
            See Why We're Different <TrendingUp className="w-5 h-5" />
          </a>
        </div>
      </div>
    </div>
  );
}
