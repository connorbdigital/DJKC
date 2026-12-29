// @ts-nocheck
"use client";
import { Lock, ChevronRight } from "lucide-react";

export function DemoQuickActions({ quickActions }) {
  return (
    <div className="mb-8">
      <h3 className="text-xl font-bold text-white mb-6">Demo Features</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action, index) => (
          <button
            key={index}
            className="group backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all duration-300 text-left relative"
            onClick={() => alert("Sign in to access this feature!")}
          >
            <div
              className={`w-12 h-12 bg-linear-to-r ${action.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}
            >
              <action.icon size={24} className="text-white" />
            </div>
            <h4 className="text-white font-semibold mb-2">{action.title}</h4>
            <p className="text-white/70 text-sm">{action.description}</p>
            <ChevronRight
              size={16}
              className="text-white/40 mt-2 group-hover:translate-x-1 transition-transform duration-300"
            />

            {/* Demo overlay on hover */}
            <div className="absolute inset-0 bg-black/40 backdrop-blur-xs rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="text-center">
                <Lock size={24} className="text-white/80 mx-auto mb-2" />
                <span className="text-white text-sm font-medium">
                  Sign In Required
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
