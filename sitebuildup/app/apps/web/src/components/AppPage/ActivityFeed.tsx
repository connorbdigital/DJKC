// @ts-nocheck
export function ActivityFeed({ recentActivity }) {
  return (
    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl sm:rounded-2xl p-4 sm:p-6">
      <h3 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6">
        Recent Activity
      </h3>
      <div className="space-y-3 sm:space-y-4">
        {recentActivity.map((activity, index) => (
          <div
            key={index}
            className="flex items-center space-x-3 p-2 sm:p-3 bg-white/5 rounded-lg"
          >
            <div
              className={`w-2 h-2 rounded-full ${
                activity.status === "success"
                  ? "bg-green-400"
                  : activity.status === "warning"
                    ? "bg-yellow-400"
                    : "bg-blue-400"
              }`}
            ></div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm truncate">{activity.action}</p>
              <p className="text-white/60 text-xs">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
