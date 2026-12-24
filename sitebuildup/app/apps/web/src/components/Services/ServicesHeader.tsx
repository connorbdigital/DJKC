// @ts-nocheck
import { Zap } from "lucide-react";

export function ServicesHeader() {
  return (
    <div className="text-center mb-12 sm:mb-16">
      <div className="inline-flex items-center bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
        <Zap className="w-4 h-4 text-[#9333EA] mr-2" />
        <span className="text-sm text-white/90 font-medium">
          Flexible Service Packages
        </span>
      </div>

      <h2 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-white mb-4 sm:mb-6">
        Our{" "}
        <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
          Services
        </span>
      </h2>
      <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto mb-6 sm:mb-8 px-4">
        Choose the perfect tier for your needs. Each service offers multiple
        packages designed to scale with your business growth.
      </p>
    </div>
  );
}
