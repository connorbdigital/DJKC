// @ts-nocheck
export function HeroTrustBadges() {
  return (
    <div className="flex flex-wrap justify-center lg:justify-start gap-4 text-sm">
      <div className="flex items-center space-x-2 bg-blue-500/20 border border-blue-400/30 rounded-full px-4 py-2">
        <span className="text-blue-400">🛡️</span>
        <span className="text-white font-medium">
          Quality Guarantee
        </span>
      </div>
      <div className="flex items-center space-x-2 bg-purple-500/20 border border-purple-400/30 rounded-full px-4 py-2">
        <span className="text-purple-400">🚀</span>
        <span className="text-white font-medium">Fast Delivery</span>
      </div>
      <div className="flex items-center space-x-2 bg-emerald-500/20 border border-emerald-400/30 rounded-full px-4 py-2">
        <span className="text-emerald-400">⚡</span>
        <span className="text-white font-medium">
          Ongoing Support
        </span>
      </div>
    </div>
  );
}
