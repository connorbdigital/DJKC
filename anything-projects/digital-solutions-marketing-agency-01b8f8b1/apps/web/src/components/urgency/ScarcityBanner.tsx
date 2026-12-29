// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import { Flame, Users, Clock, Phone, Calendar } from "lucide-react";

export default function ScarcityBanner() {
  const [spotsLeft, setSpotsLeft] = useState(3);
  const [viewersNow, setViewersNow] = useState(12);
  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    // Set deadline to end of current month
    const now = new Date();
    const endOfMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59,
    );

    const updateCountdown = () => {
      const now = new Date();
      const diff = endOfMonth - now;

      if (diff > 0) {
        setTimeLeft({
          hours: Math.floor(diff / (1000 * 60 * 60)),
          minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((diff % (1000 * 60)) / 1000),
        });
      }
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);

    // Simulate viewer count fluctuation
    const viewerTimer = setInterval(() => {
      setViewersNow((prev) => {
        const change = Math.floor(Math.random() * 5) - 2;
        return Math.max(8, Math.min(18, prev + change));
      });
    }, 10000);

    return () => {
      clearInterval(timer);
      clearInterval(viewerTimer);
    };
  }, []);

  return (
    <div className="w-full bg-linear-to-r from-red-600 via-orange-500 to-red-600 text-white py-3 px-4 shadow-lg sticky top-0 z-50 block">
      <div className="max-w-7xl mx-auto">
        {/* Desktop Layout */}
        <div className="hidden md:flex items-center justify-between gap-4 text-sm">
          {/* Spots Left */}
          <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full">
            <Flame size={18} className="animate-pulse" />
            <span className="font-bold text-base">
              {spotsLeft} spots left this month
            </span>
          </div>

          {/* Live Viewers */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <Users size={16} />
            </div>
            <span className="text-white/90 font-medium">
              {viewersNow} people viewing now
            </span>
          </div>

          {/* Countdown */}
          <div className="flex items-center gap-2">
            <Clock size={18} />
            <span className="font-mono font-bold">
              {String(timeLeft.hours).padStart(2, "0")}:
              {String(timeLeft.minutes).padStart(2, "0")}:
              {String(timeLeft.seconds).padStart(2, "0")}
            </span>
            <span className="text-white/90">until price increase</span>
          </div>

          {/* CTA Buttons */}
          <div className="flex items-center gap-3">
            <a
              href="tel:+447842630368"
              className="bg-white text-red-600 px-4 py-2 rounded-lg font-bold hover:scale-105 transition-transform flex items-center gap-2 shadow-lg"
            >
              <Phone size={16} />
              Call Now
            </a>
            <a
              href="/book-consultation"
              className="bg-black/40 hover:bg-black/50 text-white px-4 py-2 rounded-lg font-bold transition-all flex items-center gap-2 backdrop-blur-xs"
            >
              <Calendar size={16} />
              Book Free Call
            </a>
          </div>
        </div>

        {/* Mobile Layout */}
        <div className="flex md:hidden flex-col gap-3 text-sm">
          <div className="flex items-center justify-between">
            {/* Spots Left */}
            <div className="flex items-center gap-2 bg-white/20 px-3 py-1.5 rounded-full">
              <Flame size={16} className="animate-pulse" />
              <span className="font-bold">{spotsLeft} spots left</span>
            </div>

            {/* Countdown */}
            <div className="flex items-center gap-2 bg-black/20 px-3 py-1.5 rounded-full">
              <Clock size={16} />
              <span className="font-mono font-bold">
                {String(timeLeft.hours).padStart(2, "0")}:
                {String(timeLeft.minutes).padStart(2, "0")}:
                {String(timeLeft.seconds).padStart(2, "0")}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            {/* Live Viewers */}
            <div className="flex items-center gap-1.5 text-xs">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <Users size={14} />
              <span className="text-white/90">{viewersNow} viewing</span>
            </div>

            {/* CTA Buttons */}
            <div className="flex items-center gap-2">
              <a
                href="tel:+447123456789"
                className="bg-white text-red-600 px-3 py-1.5 rounded-lg font-bold hover:scale-105 transition-transform flex items-center gap-1.5 text-xs shadow-lg"
              >
                <Phone size={14} />
                Call
              </a>
              <a
                href="/book-consultation"
                className="bg-black/40 text-white px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 text-xs"
              >
                <Calendar size={14} />
                Book
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
