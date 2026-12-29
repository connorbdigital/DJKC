// @ts-nocheck
"use client";
import {
  Shield,
  Award,
  Users,
  TrendingUp,
  Star,
  CheckCircle,
} from "lucide-react";

export default function TrustBadges() {
  const badges = [
    {
      icon: Shield,
      title: "Secure Payments",
      subtitle: "256-bit SSL Encryption",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: Award,
      title: "Founded 2019",
      subtitle: "UK-based practice",
      color: "from-yellow-500 to-orange-500",
    },
    {
      icon: Users,
      title: "1-Day Response",
      subtitle: "Within one working day",
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: TrendingUp,
      title: "Fixed Prices",
      subtitle: "Published on our site",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: Star,
      title: "Late-Delivery Guarantee",
      subtitle: "In writing, in our terms",
      color: "from-pink-500 to-rose-500",
    },
    {
      icon: CheckCircle,
      title: "Fair Cancellation",
      subtitle: "Pay only for work done",
      color: "from-indigo-500 to-purple-500",
    },
  ];

  return (
    <div className="py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <h3 className="text-center text-white/80 text-sm font-semibold mb-6">
          TRUSTED BY BUSINESSES WORLDWIDE
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {badges.map((badge, index) => {
            const Icon = badge.icon;
            return (
              <div
                key={index}
                className="bg-white/5 backdrop-blur-xs border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all group"
              >
                <div
                  className={`w-12 h-12 bg-linear-to-r ${badge.color} rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}
                >
                  <Icon size={24} className="text-white" />
                </div>
                <div className="text-white font-bold text-sm mb-1">
                  {badge.title}
                </div>
                <div className="text-white/60 text-xs">{badge.subtitle}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
