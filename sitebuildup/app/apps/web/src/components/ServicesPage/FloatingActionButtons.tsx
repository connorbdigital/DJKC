// @ts-nocheck
"use client";
import { Gift, MessageCircle, Bot, Sparkles } from "lucide-react";

export function FloatingActionButtons({ onBundleBuilder, onAIChat }) {
  return (
    <div className="fixed bottom-32 right-8 z-[9999] space-y-4">
      {/* Bundle Builder Button */}
      <button
        onClick={onBundleBuilder}
        className="group relative w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] hover:from-[#7C3AED] hover:to-[#3730A3] text-white rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-110 flex items-center justify-center"
      >
        <Gift size={24} />
        <div className="absolute right-20 top-1/2 transform -translate-y-1/2 bg-white text-gray-900 px-4 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap shadow-lg">
          Bundle Builder - Save up to 30%
        </div>
      </button>

      {/* Free Consultation Button */}
      <button
        onClick={() => window.open("/contact", "_blank")}
        className="group relative w-16 h-16 bg-linear-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-110 flex items-center justify-center"
      >
        <MessageCircle size={24} />
        <div className="absolute right-20 top-1/2 transform -translate-y-1/2 bg-white text-gray-900 px-4 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap shadow-lg">
          Get Free Consultation
        </div>
      </button>
    </div>
  );
}
