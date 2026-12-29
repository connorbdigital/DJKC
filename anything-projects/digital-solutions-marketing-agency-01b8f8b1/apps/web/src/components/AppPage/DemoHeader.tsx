// @ts-nocheck
"use client";
import { Search, Eye, Lock } from "lucide-react";

export function DemoHeader({ onExitDemo }) {
  return (
    <header className="backdrop-blur-xl bg-white/5 border-b border-white/10 sticky top-0 z-40">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center">
              <span className="text-white font-bold">DS</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">
                Digital Solutions
              </h1>
              <div className="flex items-center space-x-2">
                <Eye size={14} className="text-[#9333EA]" />
                <span className="text-[#9333EA] text-sm font-medium">
                  Demo Mode
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search
                size={20}
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40"
              />
              <input
                type="text"
                placeholder="Search demo features..."
                className="pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                readOnly
              />
            </div>
            <button
              onClick={onExitDemo}
              className="px-4 py-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 text-sm font-medium flex items-center space-x-2"
            >
              <Lock size={16} />
              <span>Sign In for Full Access</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
