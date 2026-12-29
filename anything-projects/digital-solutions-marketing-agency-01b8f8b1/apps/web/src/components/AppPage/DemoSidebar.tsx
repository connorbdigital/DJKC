// @ts-nocheck
"use client";
import { Eye } from "lucide-react";

export function DemoSidebar({ sidebarItems, activeTab, onTabChange }) {
  return (
    <aside className="w-64 h-screen sticky top-16 backdrop-blur-xl bg-white/5 border-r border-white/10">
      <nav className="p-6">
        <div className="space-y-2">
          {sidebarItems.map((item) =>
            item.link ? (
              <a
                key={item.id}
                href={item.link}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 text-white/70 hover:text-white hover:bg-white/10"
              >
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
              </a>
            ) : (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  activeTab === item.id
                    ? "bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 text-white"
                    : "text-white/70 hover:text-white hover:bg-white/10"
                }`}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            ),
          )}
        </div>

        {/* Demo Notice */}
        <div className="mt-8 p-4 bg-linear-to-r from-[#9333EA]/10 to-[#4F46E5]/10 border border-[#9333EA]/30 rounded-lg">
          <div className="flex items-center mb-2">
            <Eye size={16} className="text-[#9333EA] mr-2" />
            <span className="text-white font-medium text-sm">Demo Mode</span>
          </div>
          <p className="text-white/70 text-xs mb-3">
            This is a preview of our web application. Sign in for full
            functionality and your personal dashboard.
          </p>
          <div className="space-y-2">
            <a
              href="/account/signin"
              className="block w-full text-center bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-3 py-2 rounded-lg text-xs font-medium hover:from-[#7C3AED] hover:to-[#3730A3] transition-all"
            >
              Sign In
            </a>
            <a
              href="/account/signup"
              className="block w-full text-center bg-white/10 border border-white/20 text-white px-3 py-2 rounded-lg text-xs font-medium hover:bg-white/20 transition-all"
            >
              Create Account
            </a>
          </div>
        </div>
      </nav>
    </aside>
  );
}
