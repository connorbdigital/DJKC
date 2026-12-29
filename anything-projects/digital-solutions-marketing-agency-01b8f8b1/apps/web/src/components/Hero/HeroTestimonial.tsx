// @ts-nocheck
export function HeroTestimonial() {
  return (
    <div className="backdrop-blur-xl bg-green-500/10 border border-green-400/30 rounded-2xl p-4 max-w-2xl mx-auto lg:mx-0">
      <div className="flex items-center space-x-3 mb-2">
        <div className="flex space-x-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <span key={i} className="text-yellow-400 text-lg">
              ⭐
            </span>
          ))}
        </div>
        <span className="text-green-400 font-semibold">
          Client Review
        </span>
      </div>
      <p className="text-white/90 text-lg italic mb-2">
        "Professional team that delivered exactly what we needed. Our
        new website looks great and works perfectly on all devices."
      </p>
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center">
          <span className="text-white font-bold text-sm">MR</span>
        </div>
        <div>
          <div className="text-white font-semibold">
            Michael Richards
          </div>
          <div className="text-white/60 text-sm">
            Local Business Owner
          </div>
        </div>
      </div>
    </div>
  );
}
