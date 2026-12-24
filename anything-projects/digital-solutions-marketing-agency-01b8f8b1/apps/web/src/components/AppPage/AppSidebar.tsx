// @ts-nocheck
"use client";
export function AppSidebar({ sidebarItems, activeTab, onTabChange }) {
  return (
    <aside className="w-16 sm:w-64 h-screen sticky top-16 backdrop-blur-xl bg-white/5 border-r border-white/10">
      <nav className="p-3 sm:p-6">
        <div className="space-y-1 sm:space-y-2">
          {sidebarItems.map((item) =>
            item.link ? (
              <a
                key={item.id}
                href={item.link}
                className="w-full flex items-center space-x-0 sm:space-x-3 px-3 sm:px-4 py-3 rounded-lg transition-all duration-200 text-white/70 hover:text-white hover:bg-white/10 group"
                title={item.label}
              >
                <item.icon size={20} />
                <span className="font-medium hidden sm:block">
                  {item.label}
                </span>
              </a>
            ) : (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center space-x-0 sm:space-x-3 px-3 sm:px-4 py-3 rounded-lg transition-all duration-200 group ${
                  activeTab === item.id
                    ? "bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 text-white"
                    : "text-white/70 hover:text-white hover:bg-white/10"
                }`}
                title={item.label}
              >
                <item.icon size={20} />
                <span className="font-medium hidden sm:block">
                  {item.label}
                </span>
              </button>
            ),
          )}
        </div>
      </nav>
    </aside>
  );
}
