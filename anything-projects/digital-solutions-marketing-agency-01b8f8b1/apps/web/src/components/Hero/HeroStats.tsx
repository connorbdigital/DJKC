// @ts-nocheck
export function HeroStats({ counters }) {
  const stats = [
    {
      value: `${counters.projects || 500}+`,
      label: "Enterprise Projects",
      color: "from-[#9333EA]/20 to-[#4F46E5]/20",
      dotColor: "bg-emerald-400",
    },
    {
      value: `${counters.roi || 300}%`,
      label: "Average ROI Delivered",
      color: "from-[#4F46E5]/20 to-[#06B6D4]/20",
      dotColor: "bg-green-400",
      delay: "delay-200",
    },
    {
      value: `£${counters.value || "50M"}+`,
      label: "Client Value Generated",
      color: "from-[#06B6D4]/20 to-[#9333EA]/20",
      dotColor: "bg-blue-400",
      delay: "delay-400",
    },
    {
      value: `${counters.satisfaction || 99.2}%`,
      label: "Project Success Rate",
      color: "from-[#FF6B6B]/20 to-[#9333EA]/20",
      dotColor: "bg-purple-400",
      delay: "delay-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
      {stats.map((stat, index) => (
        <div key={index} className="group relative">
          {/* Glow effect */}
          <div
            className={`absolute inset-0 bg-linear-to-r ${stat.color} rounded-2xl blur-lg group-hover:blur-xl transition-all duration-500 opacity-0 group-hover:opacity-100`}
          ></div>

          {/* Card */}
          <div className="relative backdrop-blur-xl bg-linear-to-br from-white/15 via-white/10 to-white/5 border border-white/20 rounded-2xl p-6 hover:border-white/40 transition-all duration-500 hover:scale-105 hover:shadow-2xl">
            <div className="text-center">
              <div className="text-3xl font-black text-white mb-2 bg-linear-to-r from-white to-white/80 bg-clip-text">
                {stat.value}
              </div>
              <div className="text-white/70 text-sm font-medium tracking-wide">
                {stat.label}
              </div>
            </div>
            {/* Decorative element */}
            <div
              className={`absolute top-3 right-3 w-2 h-2 ${stat.dotColor} rounded-full animate-pulse ${stat.delay || ""}`}
            ></div>
          </div>
        </div>
      ))}
    </div>
  );
}
