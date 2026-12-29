// @ts-nocheck
import { Sparkles, TrendingUp } from "lucide-react";

export function HeroBadge() {
  return (
    <div className="relative inline-flex items-center group">
      {/* Glow effect behind badge */}
      <div className="absolute inset-0 bg-linear-to-r from-[#9333EA]/40 to-[#4F46E5]/40 rounded-full blur-lg group-hover:blur-xl transition-all duration-500"></div>

      {/* Main badge */}
      <div className="relative bg-linear-to-r from-[#9333EA]/30 via-[#4F46E5]/20 to-[#06B6D4]/30 border border-white/20 backdrop-blur-xl rounded-full px-8 py-4 mb-8 hover:border-white/40 transition-all duration-500 group-hover:scale-105">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Sparkles className="w-6 h-6 text-[#9333EA] animate-pulse" />
            <div className="absolute inset-0 bg-[#9333EA]/30 blur-xs rounded-full"></div>
          </div>

          <div className="text-center">
            <div className="text-lg font-bold text-white/95 tracking-wide mb-1">
              🚀 Professional Web Development Services
            </div>
            <div className="text-sm text-white/70 font-medium">
              Custom Websites & Mobile Apps
            </div>
          </div>

          <TrendingUp className="w-6 h-6 text-emerald-400 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
