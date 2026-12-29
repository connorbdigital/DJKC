// @ts-nocheck
import { TrendingUp } from "lucide-react";

export function MarketInsightCard({ insight, position, delay }) {
  const Icon = insight.icon;

  return (
    <div
      className={`absolute ${position} backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-4 animate-float ${delay} group hover:bg-white/20 transition-all duration-300 hover:scale-105 max-w-[160px]`}
    >
      <div className="flex items-center space-x-2 mb-2">
        <div className="w-8 h-8 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-lg flex items-center justify-center">
          <Icon size={16} className="text-white" />
        </div>
        <TrendingUp size={12} className="text-green-400" />
      </div>
      <div className="text-lg font-bold text-white mb-1">
        {insight.value}
      </div>
      <div className="text-white/80 text-xs font-medium mb-1">
        {insight.title}
      </div>
      <div className="text-white/60 text-xs leading-tight">
        {insight.description}
      </div>
    </div>
  );
}
