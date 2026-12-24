// @ts-nocheck
import { Eye } from "lucide-react";

export function DemoActivityFeed({ recentActivity }) {
  return (
    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
      <h3 className="text-xl font-bold text-white mb-6">
        Sample Activity Feed
      </h3>
      <div className="space-y-4">
        {recentActivity.map((activity, index) => (
          <div
            key={index}
            className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg relative"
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
            <div className="flex-1">
              <p className="text-white text-sm">{activity.action}</p>
              <p className="text-white/60 text-xs">{activity.time}</p>
            </div>
            <div className="absolute inset-0 bg-black/20 rounded-lg flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
              <Eye size={16} className="text-white/60" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
