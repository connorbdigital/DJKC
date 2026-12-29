// @ts-nocheck
"use client";
import { Phone, Gift, Sparkles } from "lucide-react";

export default function PremiumTopBanner() {
  return (
    <div className="w-full bg-linear-to-r from-[#9333EA] via-[#4F46E5] to-[#06B6D4] text-white py-1.5 px-3 sm:px-4 relative overflow-hidden">
      {/* Animated background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] animate-[scroll_20s_linear_infinite]"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Desktop Layout */}
        <div className="hidden md:flex items-center justify-between text-xs">
          {/* Left: Looking for clients */}
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-xs px-3 py-1 rounded-full border border-white/20">
            <Sparkles size={14} className="text-yellow-300" />
            <span className="font-semibold">Looking for 5 new clients</span>
          </div>

          {/* Center: Free Strategy Session */}
          <div className="flex items-center gap-2">
            <Gift size={14} className="text-green-300" />
            <span className="font-semibold">Free Strategy Session</span>
          </div>

          {/* Right: Contact CTA */}
          <a
            href="tel:07842630368"
            className="flex items-center gap-1.5 bg-white text-[#9333EA] px-3 py-1 rounded-full font-bold hover:scale-105 transition-transform shadow-lg"
          >
            <Phone size={14} />
            <span>07842 630368</span>
          </a>
        </div>

        {/* Mobile Layout */}
        <div className="flex md:hidden items-center justify-between gap-2">
          <div className="flex items-center gap-1 bg-white/10 backdrop-blur-xs px-2 py-1 rounded-full border border-white/20 flex-1">
            <Sparkles size={10} className="text-yellow-300 shrink-0" />
            <span className="font-bold text-[9px] truncate">
              5 clients • Free Strategy
            </span>
          </div>
          <a
            href="tel:07842630368"
            className="flex items-center gap-1 bg-white text-[#9333EA] px-2 py-1 rounded-full font-bold hover:scale-105 transition-transform shadow-lg shrink-0"
          >
            <Phone size={10} />
            <span className="text-[9px]">Call</span>
          </a>
        </div>
      </div>

      <style jsx>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-60px);
          }
        }
      `}</style>
    </div>
  );
}
