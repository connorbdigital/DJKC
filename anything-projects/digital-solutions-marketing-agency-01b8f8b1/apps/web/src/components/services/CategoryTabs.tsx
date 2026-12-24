// @ts-nocheck
"use client";
export default function CategoryTabs({
  categories,
  activeCategory,
  setActiveCategory,
}) {
  return (
    <div className="flex flex-wrap justify-center gap-2 sm:gap-4 mb-8 sm:mb-12 px-2">
      {Object.entries(categories).map(([key, category]) => {
        const Icon = category.icon;
        return (
          <button
            key={key}
            onClick={() => setActiveCategory(key)}
            className={`flex items-center space-x-1 sm:space-x-2 px-3 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 text-xs sm:text-sm ${
              activeCategory === key
                ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white shadow-lg shadow-[#9333EA]/20"
                : "backdrop-blur-xl bg-white/10 border border-white/20 text-white/80 hover:bg-white/20 hover:border-white/30"
            }`}
          >
            <Icon size={16} className="sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">{category.title}</span>
            <span className="sm:hidden">{category.title.split(" ")[0]}</span>
          </button>
        );
      })}
    </div>
  );
}
