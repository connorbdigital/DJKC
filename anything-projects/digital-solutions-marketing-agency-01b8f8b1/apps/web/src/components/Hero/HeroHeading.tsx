// @ts-nocheck
export function HeroHeading() {
  return (
    <div className="mb-8">
      {/* Professional badge/tagline */}
      <div className="inline-flex items-center backdrop-blur-xl bg-white/10 border border-white/20 rounded-full px-6 py-3 mb-6">
        <span className="text-[#9333EA] font-semibold text-sm tracking-wide">
          ENTERPRISE DIGITAL TRANSFORMATION
        </span>
      </div>

      <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.1] tracking-tight">
        <span className="block mb-2 font-light text-white/95">
          Transform Your
        </span>
        <span className="bg-linear-to-r from-[#9333EA] via-[#4F46E5] to-[#06B6D4] bg-clip-text text-transparent block font-black">
          Digital Ecosystem
        </span>
        <span className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl mt-4 text-white/90 font-medium">
          Drive Measurable Growth
        </span>
      </h1>

      {/* Professional subtitle */}
      <div className="mt-6 flex flex-col sm:flex-row items-center justify-center lg:justify-start space-y-2 sm:space-y-0 sm:space-x-6 text-white/60 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-[#9333EA] rounded-full"></div>
          <span>Enterprise Solutions</span>
        </div>
        <div className="hidden sm:block w-px h-4 bg-white/20"></div>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-[#4F46E5] rounded-full"></div>
          <span>Proven ROI</span>
        </div>
        <div className="hidden sm:block w-px h-4 bg-white/20"></div>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-[#06B6D4] rounded-full"></div>
          <span>White-Glove Service</span>
        </div>
      </div>
    </div>
  );
}
