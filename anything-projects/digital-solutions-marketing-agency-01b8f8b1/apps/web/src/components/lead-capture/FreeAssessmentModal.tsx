// @ts-nocheck
"use client";
import { useState } from "react";
import {
  X,
  Zap,
  TrendingUp,
  Target,
  Gift,
  CheckCircle,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export default function FreeAssessmentModal({ isOpen, onClose }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    businessSize: "",
    currentRevenue: "",
    biggestChallenge: "",
    interestedIn: [],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const businessSizes = [
    { value: "startup", label: "Startup (1-10 employees)", icon: Sparkles },
    {
      value: "small",
      label: "Small Business (11-50 employees)",
      icon: TrendingUp,
    },
    {
      value: "medium",
      label: "Medium Business (51-200 employees)",
      icon: Target,
    },
    { value: "enterprise", label: "Enterprise (200+ employees)", icon: Zap },
  ];

  const challenges = [
    "Need more customers/leads",
    "Manual processes taking too long",
    "Website isn't converting",
    "Competitors are beating us online",
    "Need to scale operations",
    "Technology is outdated",
  ];

  const services = [
    "AI Automation",
    "Website Development",
    "Mobile App",
    "SEO & Marketing",
    "E-commerce",
    "Business Automation",
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/leads/free-assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Failed to submit");

      setSubmitted(true);

      // Track conversion
      if (typeof window !== "undefined" && window.gtag) {
        window.gtag("event", "generate_lead", {
          event_category: "engagement",
          event_label: "Free Assessment Form",
        });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  if (submitted) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-4">
        <div className="bg-linear-to-br from-[#1a1a3e] to-[#262654] border border-[#9333EA]/30 rounded-3xl p-8 max-w-2xl w-full relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/70 hover:text-white"
          >
            <X size={24} />
          </button>

          <div className="text-center">
            <div className="w-20 h-20 bg-linear-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={40} className="text-white" />
            </div>

            <h2 className="text-3xl font-black text-white mb-4">
              🎉 Success! Your Assessment is On Its Way
            </h2>

            <p className="text-white/80 text-lg mb-6">
              We'll send your personalized business growth plan to{" "}
              <span className="text-[#9333EA] font-bold">{formData.email}</span>{" "}
              within the next 24 hours.
            </p>

            <div className="bg-[#9333EA]/10 border border-[#9333EA]/30 rounded-2xl p-6 mb-6">
              <h3 className="text-white font-bold text-xl mb-3">
                What Happens Next:
              </h3>
              <div className="space-y-3 text-left">
                <div className="flex items-start space-x-3">
                  <CheckCircle
                    size={20}
                    className="text-green-400 shrink-0 mt-0.5"
                  />
                  <span className="text-white/80">
                    <strong className="text-white">Within 24 hours:</strong>{" "}
                    Receive your custom growth plan worth £497
                  </span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle
                    size={20}
                    className="text-green-400 shrink-0 mt-0.5"
                  />
                  <span className="text-white/80">
                    <strong className="text-white">Within 48 hours:</strong> Our
                    team will reach out for a free strategy call
                  </span>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle
                    size={20}
                    className="text-green-400 shrink-0 mt-0.5"
                  />
                  <span className="text-white/80">
                    <strong className="text-white">Bonus:</strong> Get 3 quick
                    wins you can implement TODAY
                  </span>
                </div>
              </div>
            </div>

            <a
              href="/book-consultation"
              className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all"
            >
              <span>Book Your Free Strategy Call Now</span>
              <ArrowRight size={20} />
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-linear-to-br from-[#1a1a3e] to-[#262654] border border-[#9333EA]/30 rounded-3xl p-8 max-w-4xl w-full relative my-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/70 hover:text-white"
        >
          <X size={24} />
        </button>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-block bg-linear-to-r from-[#9333EA] to-[#4F46E5] p-3 rounded-xl mb-4">
            <Gift size={32} className="text-white" />
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-3">
            Get Your FREE Business Growth Assessment
          </h2>
          <p className="text-white/70 text-lg">
            Worth £497 • No Credit Card Required • Instant Access
          </p>
        </div>

        {/* Value Props */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-linear-to-br from-white/5 to-white/10 border border-white/20 rounded-xl p-4">
            <TrendingUp className="text-[#9333EA] mb-2" size={24} />
            <h3 className="text-white font-bold mb-1">Custom Growth Plan</h3>
            <p className="text-white/70 text-sm">
              Tailored to your business size and goals
            </p>
          </div>
          <div className="bg-linear-to-br from-white/5 to-white/10 border border-white/20 rounded-xl p-4">
            <Target className="text-[#4F46E5] mb-2" size={24} />
            <h3 className="text-white font-bold mb-1">ROI Calculator</h3>
            <p className="text-white/70 text-sm">
              See your potential revenue increase
            </p>
          </div>
          <div className="bg-linear-to-br from-white/5 to-white/10 border border-white/20 rounded-xl p-4">
            <Zap className="text-[#06B6D4] mb-2" size={24} />
            <h3 className="text-white font-bold mb-1">3 Quick Wins</h3>
            <p className="text-white/70 text-sm">
              Actionable tips to implement today
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-white font-semibold mb-2 block">
                Your Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full bg-white/10 border border-white/20 text-white px-4 py-3 rounded-xl focus:outline-hidden focus:border-[#9333EA]"
                placeholder="John Smith"
              />
            </div>
            <div>
              <label className="text-white font-semibold mb-2 block">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full bg-white/10 border border-white/20 text-white px-4 py-3 rounded-xl focus:outline-hidden focus:border-[#9333EA]"
                placeholder="john@company.com"
              />
            </div>
          </div>

          <div>
            <label className="text-white font-semibold mb-2 block">
              Company Name
            </label>
            <input
              type="text"
              value={formData.company}
              onChange={(e) =>
                setFormData({ ...formData, company: e.target.value })
              }
              className="w-full bg-white/10 border border-white/20 text-white px-4 py-3 rounded-xl focus:outline-hidden focus:border-[#9333EA]"
              placeholder="Your Company Ltd"
            />
          </div>

          {/* Business Size */}
          <div>
            <label className="text-white font-semibold mb-3 block">
              Business Size *
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {businessSizes.map((size) => (
                <button
                  key={size.value}
                  type="button"
                  onClick={() =>
                    setFormData({ ...formData, businessSize: size.value })
                  }
                  className={`flex items-center space-x-3 p-4 rounded-xl border-2 transition-all ${
                    formData.businessSize === size.value
                      ? "border-[#9333EA] bg-[#9333EA]/20"
                      : "border-white/20 bg-white/5 hover:border-white/40"
                  }`}
                >
                  <size.icon size={20} className="text-[#9333EA]" />
                  <span className="text-white text-sm">{size.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Biggest Challenge */}
          <div>
            <label className="text-white font-semibold mb-3 block">
              What's your biggest challenge right now? *
            </label>
            <select
              required
              value={formData.biggestChallenge}
              onChange={(e) =>
                setFormData({ ...formData, biggestChallenge: e.target.value })
              }
              className="w-full bg-white/10 border border-white/20 text-white px-4 py-3 rounded-xl focus:outline-hidden focus:border-[#9333EA]"
            >
              <option value="">Select a challenge...</option>
              {challenges.map((challenge) => (
                <option
                  key={challenge}
                  value={challenge}
                  className="bg-[#1a1a3e]"
                >
                  {challenge}
                </option>
              ))}
            </select>
          </div>

          {/* Interested Services */}
          <div>
            <label className="text-white font-semibold mb-3 block">
              Which services interest you? (Select all that apply)
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {services.map((service) => (
                <button
                  key={service}
                  type="button"
                  onClick={() => {
                    const interests = formData.interestedIn.includes(service)
                      ? formData.interestedIn.filter((s) => s !== service)
                      : [...formData.interestedIn, service];
                    setFormData({ ...formData, interestedIn: interests });
                  }}
                  className={`p-3 rounded-xl border-2 text-sm transition-all ${
                    formData.interestedIn.includes(service)
                      ? "border-[#9333EA] bg-[#9333EA]/20 text-white"
                      : "border-white/20 bg-white/5 text-white/70 hover:border-white/40"
                  }`}
                >
                  {service}
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={
              isSubmitting ||
              !formData.name ||
              !formData.email ||
              !formData.businessSize ||
              !formData.biggestChallenge
            }
            className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-4 rounded-xl font-bold text-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {isSubmitting ? (
              <span>Generating Your Plan...</span>
            ) : (
              <>
                <Gift size={20} />
                <span>Get My Free £497 Assessment</span>
                <ArrowRight size={20} />
              </>
            )}
          </button>

          <p className="text-white/60 text-xs text-center">
            🔒 Your information is 100% secure. We'll never share it with
            anyone.
          </p>
        </form>
      </div>
    </div>
  );
}
