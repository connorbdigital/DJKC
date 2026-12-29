// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import { Clock, Zap, Users, TrendingUp, X, Sparkles } from "lucide-react";

export default function EnhancedUrgencyBanner() {
  const [isVisible, setIsVisible] = useState(true);
  const [timeLeft, setTimeLeft] = useState({
    hours: 23,
    minutes: 59,
    seconds: 45,
  });

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="relative bg-linear-to-r from-red-600 via-orange-500 to-red-600 text-white shadow-xl py-2">
      {/* Animated Gradient Background */}
      <div className="absolute inset-0 bg-linear-to-r from-red-600 via-orange-500 to-red-600 opacity-90 animate-gradient-x"></div>

      {/* Animated Sparkles */}
      <div className="absolute inset-0 overflow-hidden opacity-20">
        <div className="absolute w-2 h-2 bg-white rounded-full top-1/4 left-1/4 animate-pulse"></div>
        <div
          className="absolute w-2 h-2 bg-yellow-300 rounded-full top-3/4 left-1/3 animate-pulse"
          style={{ animationDelay: "0.5s" }}
        ></div>
        <div
          className="absolute w-2 h-2 bg-white rounded-full top-1/2 right-1/4 animate-pulse"
          style={{ animationDelay: "1s" }}
        ></div>
      </div>

      {/* Shine Effect */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-full h-full bg-linear-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-shine"></div>
      </div>

      {/* Close Button */}
      <button
        onClick={() => setIsVisible(false)}
        className="absolute top-1 right-2 z-30 text-white/80 hover:text-white transition-colors bg-black/20 hover:bg-black/30 rounded-full p-1"
      >
        <X size={14} />
      </button>

      <div className="max-w-7xl mx-auto px-3 relative z-20">
        {/* Desktop Layout */}
        <div className="hidden md:flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Zap size={14} className="text-yellow-300 animate-pulse" />
            <span className="font-black">FLASH SALE</span>
            <span className="mx-2">•</span>
            <span className="font-bold">
              <span className="text-yellow-300">3 spots left</span> this month!
            </span>
          </div>

          <div className="flex items-center gap-2 bg-black/30 backdrop-blur-xl px-4 py-1.5 rounded-full border border-white/20">
            <Clock size={14} className="text-yellow-300" />
            <div className="flex items-center gap-1 font-mono font-black tabular-nums">
              <span>{String(timeLeft.hours).padStart(2, "0")}</span>
              <span>:</span>
              <span>{String(timeLeft.minutes).padStart(2, "0")}</span>
              <span>:</span>
              <span>{String(timeLeft.seconds).padStart(2, "0")}</span>
            </div>
          </div>

          <a
            href="/book-consultation"
            className="bg-white text-red-600 px-4 py-1.5 rounded-lg font-black hover:bg-yellow-300 transition-all"
          >
            Claim 20% OFF
          </a>
        </div>

        {/* Mobile Layout */}
        <div className="flex md:hidden items-center justify-between gap-2">
          <div className="flex items-center gap-1 bg-white/20 backdrop-blur-xl px-2 py-1 rounded-full border border-white/30 flex-1">
            <Zap
              size={10}
              className="text-yellow-300 animate-pulse shrink-0"
            />
            <span className="font-black text-[9px]">3 SPOTS LEFT</span>
          </div>
          <div className="flex items-center gap-1 bg-black/30 backdrop-blur-xl px-2 py-1 rounded-full border border-white/20">
            <Clock size={10} className="text-yellow-300" />
            <div className="flex items-center gap-0.5 font-mono font-black text-[9px] tabular-nums">
              <span>{String(timeLeft.hours).padStart(2, "0")}</span>
              <span>:</span>
              <span>{String(timeLeft.minutes).padStart(2, "0")}</span>
              <span>:</span>
              <span>{String(timeLeft.seconds).padStart(2, "0")}</span>
            </div>
          </div>
          <a
            href="/book-consultation"
            className="bg-white text-red-600 px-2 py-1 rounded-lg font-bold text-[9px] hover:bg-yellow-300 transition-all shrink-0"
          >
            20% OFF
          </a>
        </div>
      </div>

      <style jsx global>{`
        @keyframes gradient-x {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        @keyframes shine {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(200%);
          }
        }

        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 3s ease infinite;
        }

        .animate-shine {
          animation: shine 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
