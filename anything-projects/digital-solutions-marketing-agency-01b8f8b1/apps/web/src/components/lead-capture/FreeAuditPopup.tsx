// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import {
  X,
  Sparkles,
  Target,
  TrendingUp,
  Mail,
  User,
  Globe,
  Send,
} from "lucide-react";

export default function FreeAuditPopup() {
  const [isVisible, setIsVisible] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    website: "",
    auditType: "seo",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    // Show after 30 seconds on page
    const timer = setTimeout(() => {
      const hasSeenAudit = localStorage.getItem("hasSeenAuditPopup");
      if (!hasSeenAudit) {
        setIsVisible(true);
      }
    }, 30000);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    localStorage.setItem("hasSeenAuditPopup", "true");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Submit to waitlist with audit metadata
      const response = await fetch("/api/waitlist/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          waitlist_type: "free-audit",
          metadata: {
            website: formData.website,
            auditType: formData.auditType,
          },
        }),
      });

      if (response.ok) {
        setIsSuccess(true);
        setTimeout(() => {
          handleClose();
        }, 3000);
      }
    } catch (error) {
      console.error("Audit signup error:", error);
      alert("Something went wrong. Please try again or call us directly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-xs"
        onClick={handleClose}
      />

      <div className="relative bg-linear-to-br from-[#1a1a3e] to-[#262654] border-2 border-[#9333EA] rounded-2xl p-8 max-w-lg w-full shadow-2xl animate-slideUp">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>

        {!isSuccess ? (
          <>
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-full text-sm font-bold mb-4">
                <Sparkles size={16} />
                LIMITED TIME OFFER
              </div>
              <h2 className="text-3xl font-bold text-white mb-2">
                Free Website Audit
              </h2>
              <p className="text-white/70">
                Get a professional analysis of your website's performance, SEO,
                and conversion potential
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-4 bg-white/5 rounded-xl border border-white/10">
                <Target size={24} className="text-[#9333EA] mx-auto mb-2" />
                <div className="text-white/60 text-xs">Worth</div>
                <div className="text-white font-bold">£500</div>
              </div>
              <div className="text-center p-4 bg-white/5 rounded-xl border border-white/10">
                <TrendingUp size={24} className="text-green-400 mx-auto mb-2" />
                <div className="text-white/60 text-xs">Avg Improvement</div>
                <div className="text-white font-bold">300%</div>
              </div>
              <div className="text-center p-4 bg-white/5 rounded-xl border border-white/10">
                <Sparkles size={24} className="text-yellow-400 mx-auto mb-2" />
                <div className="text-white/60 text-xs">Time</div>
                <div className="text-white font-bold">24hrs</div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-white/80 text-sm mb-2 block">
                  Your Name
                </label>
                <div className="relative">
                  <User
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40"
                    size={18}
                  />
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="John Smith"
                    required
                    className="w-full bg-white/10 text-white placeholder-white/40 px-10 py-3 rounded-xl border border-white/20 focus:border-[#9333EA] focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="text-white/80 text-sm mb-2 block">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40"
                    size={18}
                  />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="john@company.com"
                    required
                    className="w-full bg-white/10 text-white placeholder-white/40 px-10 py-3 rounded-xl border border-white/20 focus:border-[#9333EA] focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="text-white/80 text-sm mb-2 block">
                  Website URL (Optional)
                </label>
                <div className="relative">
                  <Globe
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40"
                    size={18}
                  />
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) =>
                      setFormData({ ...formData, website: e.target.value })
                    }
                    placeholder="https://yourwebsite.com"
                    className="w-full bg-white/10 text-white placeholder-white/40 px-10 py-3 rounded-xl border border-white/20 focus:border-[#9333EA] focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="text-white/80 text-sm mb-2 block">
                  Audit Focus
                </label>
                <select
                  value={formData.auditType}
                  onChange={(e) =>
                    setFormData({ ...formData, auditType: e.target.value })
                  }
                  className="w-full bg-white/10 text-white px-4 py-3 rounded-xl border border-white/20 focus:border-[#9333EA] focus:outline-hidden"
                >
                  <option value="seo">SEO Performance</option>
                  <option value="conversion">Conversion Optimization</option>
                  <option value="speed">Speed & Performance</option>
                  <option value="security">Security Audit</option>
                  <option value="full">Full Analysis</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] hover:from-[#7C3AED] hover:to-[#3730A3] text-white py-4 rounded-xl font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  "Submitting..."
                ) : (
                  <>
                    <Send size={18} />
                    Get My Free Audit
                  </>
                )}
              </button>
            </form>

            <p className="text-white/60 text-xs text-center mt-4">
              🔒 We respect your privacy. Your information is safe with us.
            </p>
          </>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles size={32} className="text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Thank You!</h3>
            <p className="text-white/70 mb-4">
              We'll send your free audit report within 24 hours.
            </p>
            <p className="text-white/60 text-sm">
              Check your email for next steps and bonus tips!
            </p>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
