// @ts-nocheck
export default function Stats() {
  const stats = [
    { value: "275%", label: "Avg Traffic Growth" },
    { value: "340%", label: "Lead Increase" },
    { value: "90 Days", label: "To See Results" },
    { value: "500%", label: "Average ROI" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8 max-w-4xl mx-auto">
      {stats.map((stat, index) => (
        <div key={index} className="text-center">
          <div className="text-2xl sm:text-3xl font-bold text-white mb-1">
            {stat.value}
          </div>
          <div className="text-white/60 text-sm">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
