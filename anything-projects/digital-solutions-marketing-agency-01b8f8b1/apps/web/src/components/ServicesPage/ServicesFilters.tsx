// @ts-nocheck
"use client";
import { Filter, SortAsc } from "lucide-react";

export function ServicesFilters({
  categories,
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
}) {
  return (
    <div className="flex flex-col lg:flex-row gap-6 justify-between items-center mb-12">
      <div className="flex items-center space-x-4">
        <Filter className="text-white/60" size={20} />
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => onCategoryChange(category)}
              className={`px-4 py-2 rounded-full transition-all duration-300 text-sm sm:text-base ${
                selectedCategory === category
                  ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white shadow-lg"
                  : "bg-white/10 text-white/70 hover:bg-white/20 border border-white/20"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center space-x-3">
        <SortAsc className="text-white/60" size={20} />
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] backdrop-blur-xl"
        >
          <option value="name" className="bg-gray-800">
            Sort by Name
          </option>
          <option value="category" className="bg-gray-800">
            Sort by Category
          </option>
          <option value="price" className="bg-gray-800">
            Sort by Price
          </option>
        </select>
      </div>
    </div>
  );
}
