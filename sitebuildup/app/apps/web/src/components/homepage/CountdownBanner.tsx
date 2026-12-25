// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import { Clock, X, Sparkles } from "lucide-react";

export default function CountdownBanner() {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Check if banner was dismissed
    const isDismissed = localStorage.getItem("countdownBannerDismissed");
    if (isDismissed) {
      setIsVisible(false);
      return;
    }

    // Set target date (end of month)
    const targetDate = new Date();
    targetDate.setMonth(targetDate.getMonth() + 1);
    targetDate.setDate(1);
    targetDate.setHours(0, 0, 0, 0);

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate.getTime() - now;

      if (distance < 0) {
        clearInterval(timer);
        return;
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor(
          (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
        ),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const dismiss = () => {
    setIsVisible(false);
    localStorage.setItem("countdownBannerDismissed", "true");
  };

  if (!isVisible) return null;

  return (
    <div className="bg-linear-to-r from-[#9333EA] via-[#4F46E5] to-[#06B6D4] py-3 px-4 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJtIDYwIDAgTCAwIDAgMCA2MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmZmZmIiBzdHJva2Utd2lkdGg9IjAuNSIgb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20 animate-pulse"></div>

      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 relative z-10">
        <div className="flex items-center gap-3 flex-1">
          <Sparkles size={20} className="text-white animate-pulse" />
          <div className="flex-1">
            <p className="text-white font-bold text-sm sm:text-base">
              🎉 Limited Time: New Year Sale - 20% Off All Services!
            </p>
            <p className="text-white/80 text-xs hidden sm:block">
              Book before the month ends to lock in your discount
            </p>
          </div>
        </div>

        {/* Countdown Timer */}
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-white hidden sm:block" />
          <div className="flex gap-1 sm:gap-2">
            <div className="bg-white/20 backdrop-blur-xs rounded-sm px-2 py-1 text-center min-w-[40px]">
              <div className="text-white font-black text-sm sm:text-lg">
                {timeLeft.days}
              </div>
              <div className="text-white/70 text-[10px] uppercase">Days</div>
            </div>
            <div className="bg-white/20 backdrop-blur-xs rounded-sm px-2 py-1 text-center min-w-[40px]">
              <div className="text-white font-black text-sm sm:text-lg">
                {String(timeLeft.hours).padStart(2, "0")}
              </div>
              <div className="text-white/70 text-[10px] uppercase">Hrs</div>
            </div>
            <div className="bg-white/20 backdrop-blur-xs rounded-sm px-2 py-1 text-center min-w-[40px] hidden sm:block">
              <div className="text-white font-black text-sm sm:text-lg">
                {String(timeLeft.minutes).padStart(2, "0")}
              </div>
              <div className="text-white/70 text-[10px] uppercase">Min</div>
            </div>
            <div className="bg-white/20 backdrop-blur-xs rounded-sm px-2 py-1 text-center min-w-[40px] hidden md:block">
              <div className="text-white font-black text-sm sm:text-lg">
                {String(timeLeft.seconds).padStart(2, "0")}
              </div>
              <div className="text-white/70 text-[10px] uppercase">Sec</div>
            </div>
          </div>
        </div>

        {/* Claim Button */}
        <a
          href="/book-consultation"
          className="bg-white text-[#9333EA] px-4 py-2 rounded-lg font-bold text-sm hover:scale-105 transition-all shadow-lg hidden lg:block"
        >
          Claim Discount
        </a>

        {/* Close Button */}
        <button
          onClick={dismiss}
          className="text-white/70 hover:text-white transition-colors"
          aria-label="Dismiss banner"
        >
          <X size={20} />
        </button>
      </div>
    </div>
  );
}
