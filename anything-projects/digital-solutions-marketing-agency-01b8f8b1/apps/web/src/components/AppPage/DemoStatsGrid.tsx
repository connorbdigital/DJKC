// @ts-nocheck
import { Lock } from "lucide-react";

export function DemoStatsGrid({ stats }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => (
        <div
          key={index}
          className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all duration-300 relative"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center">
              <stat.icon size={24} className="text-white" />
            </div>
            <span className="text-green-400 text-sm font-medium">
              {stat.change}
            </span>
          </div>
          <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
          <div className="text-white/70 text-sm">{stat.label}</div>

          {/* Demo overlay */}
          <div className="absolute inset-0 bg-black/20 backdrop-blur-xs rounded-2xl flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
            <div className="text-center">
              <Lock size={20} className="text-white/60 mx-auto mb-1" />
              <span className="text-white/80 text-xs">
                Sign in to view real data
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
