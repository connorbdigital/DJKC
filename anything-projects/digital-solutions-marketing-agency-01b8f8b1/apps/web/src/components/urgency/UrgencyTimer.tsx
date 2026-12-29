// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import { Clock, Flame } from "lucide-react";

export default function UrgencyTimer({
  deadline,
  message = "Limited Time Offer Ends In:",
}) {
  const [timeLeft, setTimeLeft] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const target = new Date(deadline).getTime();
      const difference = target - now;

      if (difference > 0) {
        setTimeLeft({
          hours: Math.floor(
            (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
          ),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((difference % (1000 * 60)) / 1000),
        });
      } else {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [deadline]);

  return (
    <div className="bg-linear-to-r from-red-500/20 to-orange-500/20 border border-red-500/30 rounded-xl p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Flame size={24} className="text-orange-400 animate-pulse" />
        <span className="text-white font-semibold">{message}</span>
      </div>

      <div className="flex items-center gap-2">
        <div className="bg-white/10 backdrop-blur-xs rounded-lg px-3 py-2 text-center min-w-[60px]">
          <div className="text-2xl font-black text-white">
            {String(timeLeft.hours).padStart(2, "0")}
          </div>
          <div className="text-white/60 text-[10px] font-medium">HOURS</div>
        </div>
        <div className="text-white/40 text-xl">:</div>
        <div className="bg-white/10 backdrop-blur-xs rounded-lg px-3 py-2 text-center min-w-[60px]">
          <div className="text-2xl font-black text-white">
            {String(timeLeft.minutes).padStart(2, "0")}
          </div>
          <div className="text-white/60 text-[10px] font-medium">MINS</div>
        </div>
        <div className="text-white/40 text-xl">:</div>
        <div className="bg-white/10 backdrop-blur-xs rounded-lg px-3 py-2 text-center min-w-[60px]">
          <div className="text-2xl font-black text-white">
            {String(timeLeft.seconds).padStart(2, "0")}
          </div>
          <div className="text-white/60 text-[10px] font-medium">SECS</div>
        </div>
      </div>
    </div>
  );
}
