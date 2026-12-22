// @ts-nocheck
"use client";

import {
  Smartphone,
  PlayCircle,
  Calendar,
  Download,
  Globe,
  Shield,
} from "lucide-react";

export default function HeroSection() {
  return (
    <section className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/5 to-[#4F46E5]/5 pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
            <Smartphone size={16} className="text-[#9333EA]" />
            <span className="text-white/80 text-sm">
              Mobile App Development
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
            Build Apps That Users
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Love & Use Daily
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto mb-8">
            From iOS and Android apps to cross-platform solutions, we create
            mobile experiences that engage users and drive business growth.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <button
              onClick={() =>
                document
                  .querySelector("#app-demos")
                  .scrollIntoView({ behavior: "smooth" })
              }
              className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 transform hover:scale-105 flex items-center justify-center space-x-2"
            >
              <PlayCircle size={20} />
              <span>See App Demos</span>
            </button>
            <button
              onClick={() =>
                document
                  .querySelector("#pricing-calculator")
                  .scrollIntoView({ behavior: "smooth" })
              }
              className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-8 py-4 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200 flex items-center space-x-2"
            >
              <Calendar size={20} />
              <span>Get Quote</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-8 mb-12">
            <div className="flex items-center space-x-2 text-white/60">
              <Download size={20} />
              <span>App Store Ready</span>
            </div>
            <div className="flex items-center space-x-2 text-white/60">
              <Globe size={20} />
              <span>Cross-Platform</span>
            </div>
            <div className="flex items-center space-x-2 text-white/60">
              <Shield size={20} />
              <span>Enterprise Security</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-white mb-1">
                100+
              </div>
              <div className="text-white/60 text-sm">Apps Launched</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-white mb-1">
                4.8★
              </div>
              <div className="text-white/60 text-sm">App Store Rating</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-white mb-1">
                500K+
              </div>
              <div className="text-white/60 text-sm">Downloads</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-white mb-1">
                85%
              </div>
              <div className="text-white/60 text-sm">User Retention</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
