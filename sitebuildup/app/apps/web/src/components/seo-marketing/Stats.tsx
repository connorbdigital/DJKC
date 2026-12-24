// @ts-nocheck
export default function Stats() {
  /* Facts, not outcomes: the traffic/lead/ROI percentages that stood here
     were invented. SEO pricing is in the price list (£499/month from). */
  const stats = [
    { value: "£499", label: "SEO retainer from /month" },
    { value: "37", label: "Published prices" },
    { value: "2019", label: "Founded" },
    { value: "30 min", label: "Free strategy call" },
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
