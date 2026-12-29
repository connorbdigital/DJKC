// @ts-nocheck
import { Search, Bell } from "lucide-react";

export function AppHeader({ user }) {
  return (
    <header className="backdrop-blur-xl bg-white/5 border-b border-white/10 sticky top-0 z-40">
      <div className="px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-lg sm:rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-sm sm:text-base">
                DS
              </span>
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-white">
                Digital Solutions
              </h1>
              <p className="text-white/60 text-xs sm:text-sm">
                Web Application
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4">
            <div className="relative hidden sm:block">
              <Search
                size={20}
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40"
              />
              <input
                type="text"
                placeholder="Search..."
                className="pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] w-32 lg:w-48"
              />
            </div>
            <button className="relative p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors">
              <Bell size={18} className="text-white sm:w-5 sm:h-5" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-red-500 rounded-full"></div>
            </button>
            <div className="flex items-center space-x-2 sm:space-x-3">
              <span className="text-white/80 text-xs sm:text-sm hidden sm:block">
                {user.name || user.email}
              </span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center">
                <span className="text-white text-xs sm:text-sm font-bold">
                  {(user.name || user.email)[0].toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
