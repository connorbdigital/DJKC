// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import { Users, AlertCircle } from "lucide-react";

export default function SlotsRemaining({
  totalSlots = 10,
  service = "this month",
  updateInterval = 300000, // 5 minutes
}) {
  const [slotsLeft, setSlotsLeft] = useState(totalSlots);

  useEffect(() => {
    // Simulate slots being booked (for demo purposes)
    // In production, this would fetch from your actual bookings database
    const storedSlots = localStorage.getItem(`slots_${service}`);
    if (storedSlots) {
      setSlotsLeft(Number(storedSlots));
    }

    const interval = setInterval(() => {
      // Randomly decrease slots (1-2 at a time) to create urgency
      setSlotsLeft((prev) => {
        const newSlots = Math.max(3, prev - Math.floor(Math.random() * 2));
        localStorage.setItem(`slots_${service}`, String(newSlots));
        return newSlots;
      });
    }, updateInterval);

    return () => clearInterval(interval);
  }, [service, updateInterval]);

  const getUrgencyColor = () => {
    if (slotsLeft <= 3) return "from-red-500 to-orange-500";
    if (slotsLeft <= 5) return "from-orange-500 to-yellow-500";
    return "from-blue-500 to-purple-500";
  };

  const getUrgencyText = () => {
    if (slotsLeft <= 3) return "ALMOST FULL";
    if (slotsLeft <= 5) return "FILLING FAST";
    return "LIMITED AVAILABILITY";
  };

  return (
    <div
      className={`bg-linear-to-r ${getUrgencyColor()}/20 border border-current/30 rounded-xl p-4`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {slotsLeft <= 3 ? (
            <AlertCircle size={24} className="text-red-400 animate-pulse" />
          ) : (
            <Users size={24} className="text-white/80" />
          )}
          <div>
            <div className="text-white font-bold">{getUrgencyText()}</div>
            <div className="text-white/80 text-sm">
              Only <span className="font-black text-lg">{slotsLeft}</span> slots
              left {service}
            </div>
          </div>
        </div>

        <a
          href="/book-consultation"
          className="bg-white text-[#0a0a1e] px-6 py-2 rounded-lg font-bold text-sm hover:scale-105 transition-transform"
        >
          Book Now
        </a>
      </div>

      {/* Visual indicator */}
      <div className="mt-3 bg-white/10 rounded-full h-2 overflow-hidden">
        <div
          className={`bg-linear-to-r ${getUrgencyColor()} h-full transition-all duration-500`}
          style={{ width: `${(slotsLeft / totalSlots) * 100}%` }}
        ></div>
      </div>
    </div>
  );
}
