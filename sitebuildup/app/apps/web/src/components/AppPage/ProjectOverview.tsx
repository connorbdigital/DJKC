// @ts-nocheck
export function ProjectOverview() {
  return (
    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl sm:rounded-2xl p-4 sm:p-6">
      <h3 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6">
        Active Projects
      </h3>
      <div className="space-y-3 sm:space-y-4">
        <div className="p-3 sm:p-4 bg-white/5 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-white font-semibold text-sm sm:text-base truncate">
              Website rebuild
            </h4>
            <span className="text-green-400 text-xs sm:text-sm whitespace-nowrap ml-2">
              95% Complete
            </span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2 mb-2">
            <div className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] h-2 rounded-full w-[95%]"></div>
          </div>
          <p className="text-white/70 text-xs sm:text-sm">
            Placeholder: your own projects appear here once they are created
          </p>
        </div>

        <div className="p-3 sm:p-4 bg-white/5 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-white font-semibold text-sm sm:text-base truncate">
              Mobile app build
            </h4>
            <span className="text-yellow-400 text-xs sm:text-sm whitespace-nowrap ml-2">
              78% Complete
            </span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2 mb-2">
            <div className="bg-linear-to-r from-[#06B6D4] to-[#3B82F6] h-2 rounded-full w-[78%]"></div>
          </div>
          <p className="text-white/70 text-xs sm:text-sm">
            Placeholder: the dashboard reads from your account
          </p>
        </div>

        <div className="p-3 sm:p-4 bg-white/5 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-white font-semibold text-sm sm:text-base truncate">
              AI Dashboard
            </h4>
            <span className="text-blue-400 text-xs sm:text-sm whitespace-nowrap ml-2">
              45% Complete
            </span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2 mb-2">
            <div className="bg-linear-to-r from-[#10B981] to-[#059669] h-2 rounded-full w-[45%]"></div>
          </div>
          <p className="text-white/70 text-xs sm:text-sm">
            Advanced analytics with predictive modeling
          </p>
        </div>
      </div>
    </div>
  );
}
