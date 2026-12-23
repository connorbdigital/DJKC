// @ts-nocheck
"use client";
import { Star, TrendingUp, Users, Award } from "lucide-react";

// Named tech stack — real tools we use. AI engines and buyers both look for
// these names; invented client logos were removed (DMCCA risk).
const CLIENT_LOGOS = [
  { name: "React", initial: "R", color: "from-cyan-500 to-blue-500" },
  { name: "Next.js", initial: "N", color: "from-white to-gray-400" },
  { name: "React Native", initial: "RN", color: "from-blue-500 to-indigo-500" },
  { name: "Stripe", initial: "S", color: "from-indigo-500 to-violet-500" },
  { name: "OpenAI", initial: "O", color: "from-emerald-500 to-teal-500" },
  { name: "n8n", initial: "n8", color: "from-pink-500 to-rose-500" },
  { name: "Zapier", initial: "Z", color: "from-orange-500 to-amber-500" },
  { name: "PostgreSQL", initial: "P", color: "from-blue-600 to-sky-500" },
];

const STATS = [
  { value: "2019", label: "Founded", icon: TrendingUp },
  { value: "6", label: "Core services", icon: Users },
  { value: "33", label: "Free guides published", icon: Star },
  { value: "30 min", label: "Free strategy call", icon: Award },
];

/* No review numbers: Google 4.9 / Trustpilot 4.8 / Clutch 5.0 stood here as
   dead data. They were never sourced, and dead proof data is how it comes
   back. See REVIEWS in data/business.ts — no link, no number. */

export default function ClientLogosSection() {
  return (
    <section className="py-16 px-4 border-y border-white/5">
      <div className="max-w-6xl mx-auto">
        {/* Label */}
        <p className="text-center text-white/40 text-xs font-semibold tracking-widest uppercase mb-8">
          Technology we use to build fast, reliable products
        </p>

        {/* Logo row — animated scroll */}
        <div className="relative overflow-hidden mb-12">
          <div className="flex gap-6 items-center logo-scroll">
            {[...CLIENT_LOGOS, ...CLIENT_LOGOS].map((client, i) => (
              <div
                key={`${client.name}-${i}`}
                className="shrink-0 flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-5 py-3 hover:border-white/20 transition-colors"
              >
                <div
                  className={`w-8 h-8 rounded-lg bg-linear-to-br ${client.color} flex items-center justify-center text-white font-black text-sm`}
                >
                  {client.initial}
                </div>
                <span className="text-white/60 text-sm font-medium whitespace-nowrap">
                  {client.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Review badges removed — no live review profiles exist yet.
            Per business.js: no link, no number. Add back when Clutch /
            Trustpilot / Google profiles are live and linked. */}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="text-center p-5 bg-white/5 rounded-2xl border border-white/5"
              >
                <Icon size={20} className="text-[#9333EA] mx-auto mb-2" />
                <div className="text-3xl font-black text-white mb-1">
                  {stat.value}
                </div>
                <div className="text-white/50 text-xs">{stat.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      <style jsx global>{`
        @keyframes logoScroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .logo-scroll {
          animation: logoScroll 30s linear infinite;
          width: max-content;
        }
        .logo-scroll:hover { animation-play-state: paused; }
      `}</style>
    </section>
  );
}
