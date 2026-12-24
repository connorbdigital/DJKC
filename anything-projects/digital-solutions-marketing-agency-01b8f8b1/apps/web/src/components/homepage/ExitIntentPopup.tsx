// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import {
  X,
  Gift,
  Calendar,
  TrendingUp,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

export default function ExitIntentPopup() {
  const [isVisible, setIsVisible] = useState(false);
  const [hasShown, setHasShown] = useState(false);

  useEffect(() => {
    // Check if popup was already shown in this session
    const shownThisSession = sessionStorage.getItem("exitPopupShown");
    if (shownThisSession) {
      setHasShown(true);
      return;
    }

    const handleMouseLeave = (e) => {
      // Only trigger if mouse is leaving from the top
      if (e.clientY <= 0 && !hasShown && !isVisible) {
        setIsVisible(true);
        setHasShown(true);
        sessionStorage.setItem("exitPopupShown", "true");
      }
    };

    // Add delay before enabling exit intent
    const timer = setTimeout(() => {
      document.addEventListener("mouseleave", handleMouseLeave);
    }, 5000); // Wait 5 seconds before enabling

    return () => {
      clearTimeout(timer);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [hasShown, isVisible]);

  const handleClose = () => {
    setIsVisible(false);
  };

  const handleClaim = () => {
    window.location.href = "/book-consultation";
  };

  if (!isVisible) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 animate-fadeIn"
        onClick={handleClose}
      />

      {/* Popup */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="relative bg-linear-to-br from-[#1a1a3e] to-[#262654] border-2 border-[#9333EA] rounded-3xl max-w-2xl w-full shadow-2xl pointer-events-auto animate-slideUp"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors z-10"
            aria-label="Close popup"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Ribbon */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <div className="bg-linear-to-r from-red-500 to-orange-500 text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg animate-pulse">
              ⚡ WAIT! EXCLUSIVE OFFER
            </div>
          </div>

          <div className="p-8 sm:p-12 pt-12">
            {/* Icon */}
            <div className="flex justify-center mb-6">
              <div className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] p-4 rounded-2xl">
                <Gift className="w-12 h-12 text-white" />
              </div>
            </div>

            {/* Heading */}
            <h2 className="text-3xl sm:text-4xl font-black text-white text-center mb-4">
              Don't Miss Out! 🎁
            </h2>
            <p className="text-xl sm:text-2xl text-center mb-6">
              <span className="text-white font-bold">Get Your FREE</span>
              <br />
              <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent font-black">
                Strategy Session Worth £497
              </span>
            </p>

            {/* Benefits */}
            <div className="space-y-3 mb-8">
              {[
                "Custom growth plan for your business",
                "ROI projections and pricing estimate",
                "Technology recommendations",
                "No obligations, no pressure",
              ].map((benefit, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                  <span className="text-white/90">{benefit}</span>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                <TrendingUp className="w-5 h-5 text-[#9333EA] mx-auto mb-1" />
                <div className="text-xl font-bold text-white">£795</div>
                <div className="text-white/60 text-xs">Websites From</div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                <CheckCircle className="w-5 h-5 text-green-400 mx-auto mb-1" />
                <div className="text-xl font-bold text-white">Fixed</div>
                <div className="text-white/60 text-xs">Price Quotes</div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 text-center">
                <Calendar className="w-5 h-5 text-[#06B6D4] mx-auto mb-1" />
                <div className="text-xl font-bold text-white">24-48h</div>
                <div className="text-white/60 text-xs">Response</div>
              </div>
            </div>

            {/* Urgency */}
            <div className="bg-linear-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 rounded-xl p-4 mb-8 text-center">
              <p className="text-white font-semibold">
                ⏰ Only{" "}
                <span className="text-orange-400 font-black">
                  3 consultation spots
                </span>{" "}
                left this week!
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="space-y-3">
              <button
                onClick={handleClaim}
                className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-5 rounded-xl font-bold text-lg hover:scale-105 transition-transform shadow-2xl shadow-[#9333EA]/30 flex items-center justify-center gap-2"
              >
                <Calendar className="w-5 h-5" />
                Claim My Free Session
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={handleClose}
                className="w-full text-white/60 hover:text-white transition-colors text-sm py-2"
              >
                No thanks, I don't want free expert advice
              </button>
            </div>

            {/* Trust Badge */}
            <div className="mt-6 text-center">
              <p className="text-white/50 text-xs">
                🔒 Your information is 100% secure. No spam, ever.
              </p>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(50px) scale(0.9);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
        .animate-slideUp {
          animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </>
  );
}
