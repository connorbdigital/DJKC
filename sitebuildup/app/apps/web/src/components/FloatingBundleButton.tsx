// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import { Package, X, Sparkles, ArrowRight, ChevronRight } from "lucide-react";

export default function FloatingBundleButton() {
  const [isVisible, setIsVisible] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 1500);

    // If user previously dismissed, respect that
    const wasDismissed = localStorage.getItem("bundle-btn-dismissed");
    if (wasDismissed) setDismissed(true);

    // Show tooltip after 3 seconds for first-time visitors
    const tooltipTimer = setTimeout(() => {
      if (!wasDismissed) setShowTooltip(true);
    }, 3000);

    // Auto-hide tooltip after 8 seconds
    const hideTimer = setTimeout(() => setShowTooltip(false), 11000);

    return () => {
      clearTimeout(timer);
      clearTimeout(tooltipTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  const handleDismiss = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDismissed(true);
    setShowTooltip(false);
    if (typeof window !== "undefined") {
      localStorage.setItem("bundle-btn-dismissed", "true");
    }
  };

  if (!isVisible || dismissed) return null;

  return (
    <div className="fixed bottom-[6rem] left-6 z-[9997]">
      {/* Tooltip / nudge card */}
      {showTooltip && (
        <div
          className="absolute bottom-full mb-3 left-0 w-64"
          style={{
            animation: "bundleFadeIn 0.4s ease both",
          }}
        >
          <div
            className="relative rounded-2xl border border-[#9333EA]/30 p-4"
            style={{
              background: "rgba(10,10,30,0.95)",
              backdropFilter: "blur(12px)",
            }}
          >
            {/* close */}
            <button
              onClick={handleDismiss}
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#9333EA] flex items-center justify-center text-white hover:bg-[#7C3AED] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-[#9333EA]" />
              <span className="text-white text-xs font-bold">
                Save up to 25%!
              </span>
            </div>
            <p className="text-white/60 text-xs leading-relaxed mb-3">
              Combine multiple services with our Bundle Builder and unlock
              automatic discounts.
            </p>
            <a
              href="/bundle-builder"
              className="flex items-center gap-1.5 text-xs font-bold text-white rounded-lg px-3 py-2 hover:opacity-90 transition-opacity"
              style={{
                background: "linear-gradient(135deg, #9333EA, #4F46E5)",
              }}
            >
              Open Bundle Builder <ArrowRight className="w-3 h-3" />
            </a>
            {/* arrow */}
            <div
              className="absolute bottom-0 left-7 w-3 h-3 translate-y-1/2 rotate-45 border-r border-b border-[#9333EA]/30"
              style={{ background: "rgba(10,10,30,0.95)" }}
            />
          </div>
        </div>
      )}

      {/* Main button */}
      <a
        href="/bundle-builder"
        className="group relative w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all hover:scale-110"
        style={{ background: "linear-gradient(135deg, #7C3AED, #4F46E5)" }}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        title="Bundle Builder — save up to 25%"
      >
        <Package className="w-6 h-6 text-white" />

        {/* Hover tooltip */}
        <div
          className="absolute left-full ml-3 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all border border-white/10"
          style={{ background: "rgba(0,0,0,0.9)", color: "#fff" }}
        >
          Bundle Builder — Save 25%
          <div
            className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent"
            style={{ borderRightColor: "rgba(0,0,0,0.9)" }}
          />
        </div>

        {/* Discount badge */}
        <div className="absolute -top-1.5 -right-1.5 bg-green-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full leading-none shadow-lg">
          25%
        </div>
      </a>

      <style jsx global>{`
        @keyframes bundleFadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
