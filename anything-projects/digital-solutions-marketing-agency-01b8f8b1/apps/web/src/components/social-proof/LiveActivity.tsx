// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import { CheckCircle, MapPin } from "lucide-react";

export default function LiveActivity() {
  const [recentActivities, setRecentActivities] = useState([]);
  const [currentActivity, setCurrentActivity] = useState(null);

  const activities = [
    {
      name: "Sarah M.",
      location: "London",
      action: "just booked a Website Development package",
      time: "2 minutes ago",
    },
    {
      name: "David K.",
      location: "Manchester",
      action: "purchased AI Automation service",
      time: "5 minutes ago",
    },
    {
      name: "Emma L.",
      location: "Birmingham",
      action: "signed up for SEO & Marketing",
      time: "8 minutes ago",
    },
    {
      name: "James R.",
      location: "Leeds",
      action: "booked a Mobile App consultation",
      time: "12 minutes ago",
    },
    {
      name: "Sophie T.",
      location: "Glasgow",
      action: "purchased E-Commerce Store",
      time: "15 minutes ago",
    },
    {
      name: "Oliver P.",
      location: "Bristol",
      action: "just booked a free consultation",
      time: "18 minutes ago",
    },
    {
      name: "Amelia S.",
      location: "Liverpool",
      action: "purchased Professional Website",
      time: "22 minutes ago",
    },
    {
      name: "Thomas W.",
      location: "Edinburgh",
      action: "signed up for Enterprise AI Suite",
      time: "25 minutes ago",
    },
  ];

  useEffect(() => {
    // Shuffle activities
    const shuffled = [...activities].sort(() => Math.random() - 0.5);
    setRecentActivities(shuffled);

    // Show first activity
    setCurrentActivity(shuffled[0]);

    // Rotate activities every 5 seconds
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % shuffled.length;
      setCurrentActivity(shuffled[index]);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  if (!currentActivity) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50 max-w-sm animate-slideIn">
      <div className="bg-linear-to-br from-[#0a0a1e]/95 to-[#1a1a3e]/95 backdrop-blur-xl border border-green-500/30 rounded-xl p-4 shadow-2xl">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-linear-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center shrink-0">
            <CheckCircle size={20} className="text-white" />
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-white font-bold text-sm">
                {currentActivity.name}
              </span>
              <div className="flex items-center gap-1 text-white/60 text-xs">
                <MapPin size={12} />
                <span>{currentActivity.location}</span>
              </div>
            </div>
            <p className="text-white/80 text-sm">{currentActivity.action}</p>
            <p className="text-white/50 text-xs mt-1">{currentActivity.time}</p>
          </div>
        </div>

        {/* Animated pulse indicator */}
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-ping"></div>
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full"></div>
      </div>

      <style jsx>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-100px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-slideIn {
          animation: slideIn 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}
