// @ts-nocheck
"use client";
import { useState } from "react";
import {
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  MessageSquare,
  CheckCircle,
  ArrowRight,
} from "lucide-react";
import { COMPANY_INFO } from "@/config/company";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    service: "",
    budget: "",
    message: "",
    preferredDate: "",
    preferredTime: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  const services = [
    "Website Development",
    "E-commerce Store",
    "Mobile App Development",
    "AI Integration",
    "SEO & Marketing",
    "Branding & Design",
    "Custom Development",
    "Other",
  ];

  const budgetRanges = [
    "Under £1,000",
    "£1,000 - £2,500",
    "£2,500 - £5,000",
    "£5,000 - £10,000",
    "£10,000+",
    "Not sure yet",
  ];

  const timeSlots = [
    "9:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "1:00 PM",
    "2:00 PM",
    "3:00 PM",
    "4:00 PM",
    "5:00 PM",
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/contact/booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Failed to submit booking request");
      }

      setIsSubmitted(true);
    } catch (err) {
      console.error("Error submitting booking:", err);
      setError("Failed to submit your booking request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#0f0f25] via-[#1a1a3e] to-[#0f0f25] pt-20">
        <div className="max-w-2xl mx-auto px-4 py-20">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
            <h1 className="text-3xl font-bold text-white mb-4">
              Booking Request Received!
            </h1>
            <p className="text-white/80 text-lg mb-6">
              Thank you for your interest in our services. We'll review your
              request and get back to you within 24 hours to confirm your
              consultation.
            </p>
            <div className="bg-white/10 rounded-lg p-4 mb-6">
              <p className="text-white font-semibold">What happens next?</p>
              <ul className="text-white/80 text-left mt-2 space-y-1">
                <li>• We'll review your project details</li>
                <li>• Confirm your preferred consultation time</li>
                <li>• Send you a calendar invite with meeting details</li>
                <li>• Prepare a custom proposal for your project</li>
              </ul>
            </div>
            <a
              href="/"
              className="inline-block bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
            >
              Back to Home
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-[#0f0f25] via-[#1a1a3e] to-[#0f0f25] pt-20">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#9333EA]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#4F46E5]/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Book Your Free Consultation
          </h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Let's discuss your project and how we can help bring your digital
            vision to life.
          </p>

          {/* Enhanced Booking CTA */}
          <div className="mt-8 mb-12">
            <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-2xl p-6 max-w-2xl mx-auto">
              <h3 className="text-white font-semibold text-lg mb-2">
                ✨ Try our Enhanced Booking Experience
              </h3>
              <p className="text-white/80 mb-4">
                Step-by-step booking with real-time calendar, instant
                availability, and personalized service selection.
              </p>
              <a
                href="/book-consultation"
                className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 transform hover:scale-105"
              >
                <Calendar size={20} />
                <span>Book with Enhanced System</span>
                <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-white font-medium mb-2">
                  <User className="inline w-4 h-4 mr-2" />
                  Full Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent"
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="block text-white font-medium mb-2">
                  <Mail className="inline w-4 h-4 mr-2" />
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent"
                  placeholder="your@email.com"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-white font-medium mb-2">
                  <Phone className="inline w-4 h-4 mr-2" />
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent"
                  placeholder="+44 7XXX XXXXXX"
                />
              </div>
              <div>
                <label className="block text-white font-medium mb-2">
                  Company/Organization
                </label>
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleInputChange}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent"
                  placeholder="Your company name"
                />
              </div>
            </div>

            {/* Project Information */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-white font-medium mb-2">
                  Service Interested In *
                </label>
                <select
                  name="service"
                  value={formData.service}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent"
                >
                  <option value="">Select a service</option>
                  {services.map((service) => (
                    <option
                      key={service}
                      value={service}
                      className="bg-[#1a1a3e] text-white"
                    >
                      {service}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-white font-medium mb-2">
                  Project Budget
                </label>
                <select
                  name="budget"
                  value={formData.budget}
                  onChange={handleInputChange}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent"
                >
                  <option value="">Select budget range</option>
                  {budgetRanges.map((range) => (
                    <option
                      key={range}
                      value={range}
                      className="bg-[#1a1a3e] text-white"
                    >
                      {range}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Booking Information */}
            <div className="bg-white/5 rounded-xl p-6 border border-white/10">
              <h3 className="text-white font-semibold text-lg mb-4 flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Preferred Consultation Time
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-white font-medium mb-2">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    name="preferredDate"
                    value={formData.preferredDate}
                    onChange={handleInputChange}
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-white font-medium mb-2">
                    <Clock className="inline w-4 h-4 mr-2" />
                    Preferred Time
                  </label>
                  <select
                    name="preferredTime"
                    value={formData.preferredTime}
                    onChange={handleInputChange}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent"
                  >
                    <option value="">Select time</option>
                    {timeSlots.map((time) => (
                      <option
                        key={time}
                        value={time}
                        className="bg-[#1a1a3e] text-white"
                      >
                        {time}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Message */}
            <div>
              <label className="block text-white font-medium mb-2">
                <MessageSquare className="inline w-4 h-4 mr-2" />
                Project Details
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                rows={5}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent"
                placeholder="Tell us about your project, goals, timeline, and any specific requirements..."
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4">
                <p className="text-red-300">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-4 px-8 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Submitting..." : "Book Free Consultation"}
            </button>
          </form>
        </div>

        {/* Contact Information */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 text-center">
            <Mail className="w-8 h-8 text-[#9333EA] mx-auto mb-3" />
            <h3 className="text-white font-semibold mb-2">Email Us</h3>
            <a
              href={`mailto:${COMPANY_INFO.email}`}
              className="text-white/80 hover:text-[#9333EA] transition-colors"
            >
              {COMPANY_INFO.email}
            </a>
          </div>
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 text-center">
            <Phone className="w-8 h-8 text-[#9333EA] mx-auto mb-3" />
            <h3 className="text-white font-semibold mb-2">Call Us</h3>
            <a
              href={`tel:${COMPANY_INFO.phone}`}
              className="text-white/80 hover:text-[#9333EA] transition-colors"
            >
              {COMPANY_INFO.phoneDisplay}
            </a>
          </div>
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 text-center">
            <Clock className="w-8 h-8 text-[#9333EA] mx-auto mb-3" />
            <h3 className="text-white font-semibold mb-2">Business Hours</h3>
            <p className="text-white/80">Mon-Fri: 9AM-6PM GMT</p>
          </div>
        </div>
      </div>
    </div>
  );
}
