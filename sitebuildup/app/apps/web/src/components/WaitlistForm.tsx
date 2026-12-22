// @ts-nocheck
"use client";
import { useState } from "react";
import {
  CheckCircle,
  ArrowRight,
  Calendar,
  Phone,
  Mail,
  MessageCircle,
  Shield,
  Clock,
  Star,
  Zap,
  Users,
} from "lucide-react";

export default function WaitlistForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    marketing_service: "",
    message: "",
    consent: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const services = [
    "Website Development",
    "Mobile App Development",
    "AI & Automation",
    "Digital Marketing",
    "UI/UX Design",
    "Cybersecurity Solutions",
  ];

  const guarantees = [
    { icon: Shield, text: "30-day money-back guarantee" },
    { icon: Clock, text: "48-hour response time" },
    { icon: Star, text: "98% client satisfaction rate" },
    { icon: Users, text: "13 services, 33 published prices" },
  ];

  const contactOptions = [
    {
      icon: Calendar,
      title: "Book Free Consultation",
      description: "30-minute strategy session worth £497",
      action: "Book Now",
      href: "/book-consultation",
      primary: true,
    },
    {
      icon: Phone,
      title: "Call Us Directly",
      description: "Speak with our experts immediately",
      action: "Call Now",
      href: "tel:+447842630368",
      primary: false,
    },
    {
      icon: Mail,
      title: "Email Consultation",
      description: "Get detailed project proposal",
      action: "Email Us",
      href: "mailto:hello@sitebuildup.co.uk",
      primary: false,
    },
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Clear error when user starts typing
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    // Validation
    if (!formData.name || !formData.email) {
      setError("Name and email are required");
      setIsSubmitting(false);
      return;
    }

    if (!formData.consent) {
      setError("Please consent to receive communications");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/waitlist/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setIsSuccess(true);
        setFormData({
          name: "",
          email: "",
          company: "",
          marketing_service: "",
          message: "",
          consent: false,
        });
      } else {
        setError(data.error || "Something went wrong. Please try again.");
      }
    } catch (err) {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <section
        id="contact"
        className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden"
      >
        {/* Background decoration */}
        <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/5 to-[#4F46E5]/5 pointer-events-none" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#9333EA]/10 rounded-full blur-3xl pointer-events-none animate-pulse" />

        <div className="max-w-4xl mx-auto relative z-10">
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-12 text-center">
            <div className="w-20 h-20 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={40} className="text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">
              Thank You for Your Interest!
            </h2>
            <p className="text-xl text-white/80 mb-8">
              We've received your information and our team will be in touch
              within 24 hours to discuss how we can transform your digital
              presence.
            </p>
            <div className="grid md:grid-cols-3 gap-4 mb-8">
              <div className="bg-white/10 rounded-lg p-4">
                <Clock className="w-8 h-8 text-[#9333EA] mx-auto mb-2" />
                <p className="text-white text-sm">Response within 24 hours</p>
              </div>
              <div className="bg-white/10 rounded-lg p-4">
                <Calendar className="w-8 h-8 text-[#9333EA] mx-auto mb-2" />
                <p className="text-white text-sm">Free consultation call</p>
              </div>
              <div className="bg-white/10 rounded-lg p-4">
                <Star className="w-8 h-8 text-[#9333EA] mx-auto mb-2" />
                <p className="text-white text-sm">Custom strategy proposal</p>
              </div>
            </div>
            <button
              onClick={() => setIsSuccess(false)}
              className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
            >
              Submit Another Inquiry
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="contact"
      className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden"
    >
      {/* Background decoration */}
      <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/5 to-[#4F46E5]/5 pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#9333EA]/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#4F46E5]/10 rounded-full blur-3xl pointer-events-none animate-pulse delay-1000" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
            <Zap className="w-4 h-4 text-[#9333EA] mr-2" />
            <span className="text-sm text-white/90 font-medium">
              Ready to Transform Your Business?
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-white mb-4 sm:mb-6">
            Let's Build Your{" "}
            <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Digital Future
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto mb-6 sm:mb-8 px-4">
            Join the businesses that have replaced hourly billing with a fixed
            price and our
            cutting-edge solutions. Get started with a free consultation and
            custom strategy proposal.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Contact Options */}
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-white mb-6">
              Choose How to Connect
            </h3>

            {contactOptions.map((option, index) => (
              <a
                key={index}
                href={option.href}
                className={`group block backdrop-blur-xl border rounded-2xl p-6 transition-all duration-300 transform hover:scale-105 ${
                  option.primary
                    ? "bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border-[#9333EA]/50 hover:from-[#9333EA]/30 hover:to-[#4F46E5]/30"
                    : "bg-white/10 border-white/20 hover:bg-white/20 hover:border-white/40"
                }`}
              >
                <div className="flex items-start space-x-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      option.primary
                        ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5]"
                        : "bg-white/10"
                    }`}
                  >
                    <option.icon size={24} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-white mb-2 group-hover:text-transparent group-hover:bg-linear-to-r group-hover:from-[#9333EA] group-hover:to-[#4F46E5] group-hover:bg-clip-text transition-all duration-300">
                      {option.title}
                    </h4>
                    <p className="text-white/80 text-sm mb-3">
                      {option.description}
                    </p>
                    <div className="flex items-center space-x-2">
                      <span
                        className={`font-semibold text-sm ${
                          option.primary ? "text-[#9333EA]" : "text-white"
                        }`}
                      >
                        {option.action}
                      </span>
                      <ArrowRight
                        size={16}
                        className="group-hover:translate-x-1 transition-transform duration-300"
                      />
                    </div>
                  </div>
                </div>
              </a>
            ))}

            {/* Guarantees */}
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
              <h4 className="text-lg font-semibold text-white mb-4">
                Our Guarantees
              </h4>
              <div className="grid grid-cols-2 gap-4">
                {guarantees.map((guarantee, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <guarantee.icon size={16} className="text-green-400" />
                    <span className="text-white/80 text-sm">
                      {guarantee.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-white mb-2">
                Get Your Free Consultation
              </h3>
              <p className="text-white/80">
                Tell us about your project and we'll create a custom strategy
                proposal.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Full Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-white/80 mb-2"
                  >
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent backdrop-blur-xs"
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                {/* Email Address */}
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium text-white/80 mb-2"
                  >
                    Business Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent backdrop-blur-xs"
                    placeholder="Enter your business email"
                    required
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Company */}
                <div>
                  <label
                    htmlFor="company"
                    className="block text-sm font-medium text-white/80 mb-2"
                  >
                    Company Name
                  </label>
                  <input
                    type="text"
                    id="company"
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent backdrop-blur-xs"
                    placeholder="Your company name"
                  />
                </div>

                {/* Service Interest */}
                <div>
                  <label
                    htmlFor="marketing_service"
                    className="block text-sm font-medium text-white/80 mb-2"
                  >
                    Service Interest *
                  </label>
                  <select
                    id="marketing_service"
                    name="marketing_service"
                    value={formData.marketing_service}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent backdrop-blur-xs"
                    required
                  >
                    <option value="" className="bg-[#1a0d30] text-white">
                      Select a service
                    </option>
                    {services.map((service) => (
                      <option
                        key={service}
                        value={service}
                        className="bg-[#1a0d30] text-white"
                      >
                        {service}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor="message"
                  className="block text-sm font-medium text-white/80 mb-2"
                >
                  Project Details
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows="4"
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent backdrop-blur-xs resize-none"
                  placeholder="Tell us about your project goals, timeline, and any specific requirements..."
                ></textarea>
              </div>

              {/* Consent Checkbox */}
              <div className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  id="consent"
                  name="consent"
                  checked={formData.consent}
                  onChange={handleChange}
                  className="mt-1 w-4 h-4 text-[#9333EA] bg-white/10 border-white/20 rounded-sm focus:ring-[#9333EA] focus:ring-2"
                  required
                />
                <label htmlFor="consent" className="text-sm text-white/80">
                  I consent to receive communications from Digital Solutions
                  about services, updates, and promotional offers. You can
                  unsubscribe at any time. *
                </label>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-4 px-6 rounded-lg font-semibold text-lg hover:from-[#7C3AED] hover:to-[#3730A3] focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:ring-offset-2 focus:ring-offset-transparent transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 disabled:hover:scale-100 flex items-center justify-center space-x-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <MessageCircle size={20} />
                    <span>Get My Free Consultation</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-white/60 text-xs mb-2">
                🔒 Your information is secure and never shared with third
                parties
              </p>
              <p className="text-white/60 text-xs">
                ⚡ Typical response time: 24 hours | 📞 Emergency support: Call
                +44 7123 456 789
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
