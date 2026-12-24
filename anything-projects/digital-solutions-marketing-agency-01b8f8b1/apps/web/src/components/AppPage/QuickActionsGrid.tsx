// @ts-nocheck
"use client";
import { ChevronRight } from "lucide-react";

export function QuickActionsGrid({ quickActions, onActionClick }) {
  const handleActionClick = (action) => {
    if (action.action === "services") {
      window.open("/services", "_blank");
    } else if (action.action === "bundle-builder") {
      if (onActionClick) onActionClick("bundle-builder");
    } else if (action.action === "ai-chat") {
      if (onActionClick) onActionClick("ai-chat");
    } else if (action.action === "consultation") {
      window.open("/book-consultation", "_blank");
    }
  };

  return (
    <div className="mb-6 sm:mb-8">
      <h3 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6">
        Quick Actions
      </h3>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {quickActions.map((action, index) => (
          <button
            key={index}
            onClick={() => handleActionClick(action)}
            className="group backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl sm:rounded-2xl p-4 sm:p-6 hover:bg-white/20 transition-all duration-300 text-left"
          >
            <div
              className={`w-8 h-8 sm:w-12 sm:h-12 bg-linear-to-r ${action.color} rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300`}
            >
              <action.icon size={16} className="text-white sm:w-6 sm:h-6" />
            </div>
            <h4 className="text-white font-semibold mb-1 sm:mb-2 text-sm sm:text-base">
              {action.title}
            </h4>
            <p className="text-white/70 text-xs sm:text-sm">
              {action.description}
            </p>
            <ChevronRight
              size={14}
              className="text-white/40 mt-1 sm:mt-2 group-hover:translate-x-1 transition-transform duration-300 sm:w-4 sm:h-4"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
