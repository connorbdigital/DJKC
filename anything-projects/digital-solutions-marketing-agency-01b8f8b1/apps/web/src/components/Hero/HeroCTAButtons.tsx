// @ts-nocheck
import { ArrowRight, Calendar, Eye, PlayCircle } from "lucide-react";

export function HeroCTAButtons() {
  return (
    <div className="flex flex-col sm:flex-row gap-6 justify-center lg:justify-start px-2 sm:px-0 mb-10">
      <a
        href="/book-consultation"
        className="group relative bg-linear-to-r from-[#9333EA] to-[#6366F1] text-white px-10 py-5 rounded-2xl font-bold text-xl hover:from-[#7C3AED] hover:to-[#4F46E5] transition-all duration-300 transform hover:scale-105 shadow-2xl shadow-[#9333EA]/40 hover:shadow-[#9333EA]/60 overflow-hidden"
      >
        <div className="absolute inset-0 bg-linear-to-r from-white/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <div className="relative flex items-center justify-center space-x-3">
          <Calendar className="w-6 h-6" />
          <span>Book Strategy Call</span>
          <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform duration-300" />
        </div>
      </a>

      <a
        href="/portfolio"
        className="group relative backdrop-blur-xl bg-white/15 border-2 border-white/30 text-white px-8 py-5 rounded-2xl font-bold text-lg hover:bg-white/25 transition-all duration-300 transform hover:scale-105 hover:border-white/50 overflow-hidden"
      >
        <div className="absolute inset-0 bg-linear-to-r from-[#06B6D4]/20 to-[#3B82F6]/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <div className="relative flex items-center justify-center space-x-2">
          <Eye className="w-5 h-5" />
          <span>View Case Studies</span>
        </div>
      </a>

      <a
        href="/services"
        className="group relative backdrop-blur-xl bg-white/10 border border-white/20 text-white px-8 py-5 rounded-2xl font-semibold text-lg hover:bg-white/20 transition-all duration-300 transform hover:scale-105 hover:border-white/40 overflow-hidden"
      >
        <div className="absolute inset-0 bg-linear-to-r from-[#4F46E5]/20 to-[#9333EA]/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        <div className="relative flex items-center justify-center space-x-2">
          <PlayCircle className="w-5 h-5" />
          <span>Explore Solutions</span>
        </div>
      </a>
    </div>
  );
}
