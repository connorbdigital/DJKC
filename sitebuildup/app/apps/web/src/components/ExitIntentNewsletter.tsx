// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import { X, Mail, Download, CheckCircle, Sparkles } from "lucide-react";

export default function ExitIntentNewsletter() {
  const [isVisible, setIsVisible] = useState(false);
  const [hasShown, setHasShown] = useState(false);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if already shown in this session
    const shown = sessionStorage.getItem("newsletter_shown");
    if (shown) {
      setHasShown(true);
      return;
    }

    // Exit intent detection
    const handleMouseLeave = (e) => {
      if (e.clientY <= 0 && !hasShown) {
        setIsVisible(true);
        setHasShown(true);
        sessionStorage.setItem("newsletter_shown", "true");
      }
    };

    // Show after 30 seconds if not already shown
    const timer = setTimeout(() => {
      if (!hasShown) {
        setIsVisible(true);
        setHasShown(true);
        sessionStorage.setItem("newsletter_shown", "true");
      }
    }, 30000);

    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      document.removeEventListener("mouseleave", handleMouseLeave);
      clearTimeout(timer);
    };
  }, [hasShown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);

    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setSubmitted(true);
        // Auto-close after 3 seconds
        setTimeout(() => setIsVisible(false), 3000);
      }
    } catch (error) {
      console.error("Newsletter subscribe error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-xs"
        onClick={() => setIsVisible(false)}
      />

      {/* Modal */}
      <div
        className="relative max-w-2xl w-full max-h-[calc(100dvh-2rem)] overflow-y-auto overflow-x-hidden rounded-3xl border border-white/10 shadow-2xl"
        style={{
          background:
            "linear-gradient(135deg, rgba(7,7,20,0.98) 0%, rgba(147,51,234,0.1) 100%)",
          backdropFilter: "blur(24px)",
        }}
      >
        {/* Close button */}
        <button
          onClick={() => setIsVisible(false)}
          className="absolute top-6 right-6 p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors z-10"
        >
          <X className="w-5 h-5 text-white" />
        </button>

        <div className="p-8 sm:p-12">
          {!submitted ? (
            <>
              {/* Icon */}
              <div className="w-16 h-16 rounded-2xl bg-linear-to-r from-[#9333EA] to-[#4F46E5] flex items-center justify-center mx-auto mb-6">
                <Sparkles className="w-8 h-8 text-white" />
              </div>

              {/* Heading */}
              <h2 className="text-3xl sm:text-4xl font-black text-white text-center mb-4">
                Wait! Don't Miss Out 🚀
              </h2>
              <p className="text-white/70 text-center mb-8 max-w-lg mx-auto">
                Join UK business owners getting weekly tips on web
                design, marketing, and growth strategies.
              </p>

              {/* Benefits */}
              <div className="grid sm:grid-cols-2 gap-4 mb-8">
                {[
                  "Weekly actionable tips",
                  "Exclusive case studies",
                  "Free strategy templates",
                  "Early access to new services",
                ].map((benefit, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-[#9333EA]/20 flex items-center justify-center shrink-0">
                      <CheckCircle className="w-4 h-4 text-[#9333EA]" />
                    </div>
                    <span className="text-white/80 text-sm">{benefit}</span>
                  </div>
                ))}
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1 min-w-0">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-4 text-white placeholder-white/40 focus:outline-hidden focus:border-[#9333EA] transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                  >
                    {loading ? (
                      <>Loading...</>
                    ) : (
                      <>
                        <Download className="w-5 h-5" />
                        Get Free Guide
                      </>
                    )}
                  </button>
                </div>
                <p className="text-white/40 text-xs text-center">
                  Free guide: "10 Ways to 10X Your Website Conversions" + weekly
                  tips. Unsubscribe anytime.
                </p>
              </form>
            </>
          ) : (
            <div className="text-center py-8">
              <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">
                You're In! 🎉
              </h3>
              <p className="text-white/70 mb-4">
                Check your inbox for the free conversion guide.
              </p>
              <p className="text-white/50 text-sm">
                You'll receive weekly tips every Tuesday at 9am.
              </p>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease;
        }
      `}</style>
    </div>
  );
}
