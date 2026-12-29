// @ts-nocheck
"use client";
import { Calendar, Phone, Mail } from "lucide-react";

export function CtaSection() {
  // Handle consultation booking
  const handleBookConsultation = () => {
    window.location.href = "/book-consultation";
  };

  // Handle phone call
  const handleCallUs = () => {
    window.location.href = "tel:+447842630368";
  };

  return (
    <section className="py-16 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto text-center">
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 sm:p-12 relative overflow-hidden">
          {/* Subtle background glow - positioned behind content */}
          <div className="absolute inset-0 bg-linear-to-r from-[#9333EA]/5 via-transparent to-[#4F46E5]/5 pointer-events-none"></div>

          {/* Content with proper z-index */}
          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Ready to Transform
              <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                Your Online Presence?
              </span>
            </h2>
            <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
              Let's discuss your project and create a website that drives real
              results for your business.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <button
                onClick={handleBookConsultation}
                className="flex items-center justify-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                <Calendar size={20} />
                <span>Schedule Free Consultation</span>
              </button>
              <button
                onClick={handleCallUs}
                className="flex items-center justify-center space-x-2 backdrop-blur-xl bg-white/10 border border-white/20 text-white px-8 py-4 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200 transform hover:scale-105"
              >
                <Phone size={20} />
                <span>Call Us Today</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row justify-center items-center space-y-2 sm:space-y-0 sm:space-x-6 text-white/60">
              <a
                href="tel:+447842630368"
                className="flex items-center space-x-2 hover:text-white/80 transition-colors"
              >
                <Phone size={16} />
                <span>07842 630368</span>
              </a>
              <a
                href="mailto:hello@sitebuildup.co.uk"
                className="flex items-center space-x-2 hover:text-white/80 transition-colors"
              >
                <Mail size={16} />
                <span>hello@sitebuildup.co.uk</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
