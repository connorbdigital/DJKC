// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import { X, Gift, ArrowRight, Sparkles } from "lucide-react";

export default function ExitIntentPopup() {
  const [showPopup, setShowPopup] = useState(false);
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    // Check if user has already seen the popup
    const hasSeenPopup = localStorage.getItem("exit-intent-shown");
    if (hasSeenPopup) return;

    // Track mouse movement
    const handleMouseLeave = (e) => {
      // Only trigger if mouse leaves from top of page
      if (e.clientY <= 0) {
        setShowPopup(true);
        localStorage.setItem("exit-intent-shown", "true");
      }
    };

    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Submit to newsletter
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          source: "exit_intent_popup",
          tags: ["exit_intent", "lead_magnet"],
        }),
      });

      if (response.ok) {
        setIsSuccess(true);

        // Track conversion
        if (typeof window !== "undefined" && window.gtag) {
          window.gtag("event", "lead_magnet_signup", {
            event_category: "Lead Generation",
            event_label: "Exit Intent Popup",
          });
        }

        // Close after 3 seconds
        setTimeout(() => {
          setShowPopup(false);
        }, 3000);
      }
    } catch (error) {
      console.error("Exit intent submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!showPopup) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-[10000] flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-linear-to-br from-[#050510] via-[#1a0d30] to-[#050510] border-2 border-[#9333EA]/50 rounded-2xl max-w-lg w-full p-8 relative overflow-hidden shadow-2xl">
        {/* Animated Background Elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#9333EA]/20 rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#4F46E5]/20 rounded-full blur-3xl -z-10"></div>

        {/* Close Button */}
        <button
          onClick={() => setShowPopup(false)}
          className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg transition-colors"
        >
          <X size={20} className="text-white/70" />
        </button>

        {!isSuccess ? (
          <>
            {/* Icon */}
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-2xl flex items-center justify-center relative">
                <Gift size={40} className="text-white" />
                <div className="absolute -top-2 -right-2">
                  <Sparkles
                    size={20}
                    className="text-yellow-300 animate-pulse"
                  />
                </div>
              </div>
            </div>

            {/* Headline */}
            <h2 className="text-3xl font-bold text-white text-center mb-3">
              Wait! Don't Miss Out 🎁
            </h2>
            <p className="text-white/80 text-center mb-6">
              Get our{" "}
              <span className="text-[#9333EA] font-semibold">
                FREE Web Development Guide
              </span>{" "}
              + exclusive discount code before you go!
            </p>

            {/* Benefits */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-6 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-green-500/20 rounded-full flex items-center justify-center shrink-0">
                  <span className="text-green-400">✓</span>
                </div>
                <span className="text-white/90 text-sm">
                  <strong>Free Guide:</strong> "How to Choose the Right
                  Developer"
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-green-500/20 rounded-full flex items-center justify-center shrink-0">
                  <span className="text-green-400">✓</span>
                </div>
                <span className="text-white/90 text-sm">
                  <strong>10% Off</strong> your first project (limited time)
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-green-500/20 rounded-full flex items-center justify-center shrink-0">
                  <span className="text-green-400">✓</span>
                </div>
                <span className="text-white/90 text-sm">
                  <strong>Priority Support</strong> - Jump the queue
                </span>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-hidden focus:border-[#9333EA] focus:ring-2 focus:ring-[#9333EA]/50"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 px-6 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  "Sending..."
                ) : (
                  <>
                    Get My Free Guide + Discount
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            {/* Trust Badge */}
            <p className="text-white/50 text-xs text-center mt-4">
              🔒 We respect your privacy. Unsubscribe anytime.
            </p>
          </>
        ) : (
          // Success State
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-5xl">✓</span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">
              Check Your Email! 📧
            </h3>
            <p className="text-white/80 mb-4">
              We've sent your free guide and discount code to{" "}
              <strong>{email}</strong>
            </p>
            <p className="text-white/60 text-sm">
              Don't see it? Check your spam folder or contact us.
            </p>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
