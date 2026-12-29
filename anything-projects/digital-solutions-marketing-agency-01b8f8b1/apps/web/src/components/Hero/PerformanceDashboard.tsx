// @ts-nocheck
export function PerformanceDashboard({ counters }) {
  return (
    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6 w-72 lg:w-80 group hover:bg-white/20 transition-all duration-300 hover:scale-105 shadow-2xl">
      <div className="flex items-center justify-between mb-4">
        <div className="text-white/60 text-sm">Digital Performance</div>
        <div className="flex space-x-1">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse delay-200"></div>
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse delay-400"></div>
        </div>
      </div>

      <div className="text-4xl font-bold text-white mb-2">
        +{counters.growth}%
      </div>
      <div className="text-[#9333EA] text-sm font-medium mb-4">
        Revenue Growth This Year
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-white/80 text-sm">Web Development</span>
          <span className="text-white text-sm font-medium">92%</span>
        </div>
        <div className="h-2 bg-white/20 rounded-full overflow-hidden">
          <div className="h-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] w-[92%] rounded-full animate-pulse"></div>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-white/80 text-sm">AI Integration</span>
          <span className="text-white text-sm font-medium">87%</span>
        </div>
        <div className="h-2 bg-white/20 rounded-full overflow-hidden">
          <div className="h-full bg-linear-to-r from-[#4F46E5] to-[#06B6D4] w-[87%] rounded-full animate-pulse delay-300"></div>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-white/80 text-sm">Mobile Apps</span>
          <span className="text-white text-sm font-medium">95%</span>
        </div>
        <div className="h-2 bg-white/20 rounded-full overflow-hidden">
          <div className="h-full bg-linear-to-r from-[#06B6D4] to-[#9333EA] w-[95%] rounded-full animate-pulse delay-600"></div>
        </div>
      </div>

      <div className="mt-4 text-white/60 text-xs">
        🚀 Powered by cutting-edge AI technology
      </div>
    </div>
  );
}
