// @ts-nocheck
export function StatsGrid({ stats }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
      {stats.map((stat, index) => (
        <div
          key={index}
          className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl sm:rounded-2xl p-3 sm:p-6 hover:bg-white/20 transition-all duration-300"
        >
          <div className="flex items-center justify-between mb-2 sm:mb-4">
            <div className="w-8 h-8 sm:w-12 sm:h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-lg sm:rounded-xl flex items-center justify-center">
              <stat.icon size={16} className="text-white sm:w-6 sm:h-6" />
            </div>
            <span className="text-green-400 text-xs sm:text-sm font-medium">
              {stat.change}
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-white mb-1">
            {stat.value}
          </div>
          <div className="text-white/70 text-xs sm:text-sm">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
