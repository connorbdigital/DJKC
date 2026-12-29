// @ts-nocheck
"use client";
import { ShoppingCart } from "lucide-react";

export function FloatingCartButton({ totalItems, onClick }) {
  if (totalItems === 0) return null;

  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-all duration-300 z-40 group"
    >
      <ShoppingCart size={24} />
      {totalItems > 0 && (
        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center animate-pulse">
          {totalItems}
        </span>
      )}
      <div className="absolute bottom-full right-0 mb-2 bg-black/80 text-white text-xs px-2 py-1 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
        {totalItems} item{totalItems !== 1 ? "s" : ""} in cart
      </div>
    </button>
  );
}
