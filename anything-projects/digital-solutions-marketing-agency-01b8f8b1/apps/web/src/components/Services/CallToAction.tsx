// @ts-nocheck
import { ArrowRight } from "lucide-react";

export function CallToAction() {
  return (
    <div className="text-center mt-16">
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 max-w-2xl mx-auto">
        <h3 className="text-2xl font-bold text-white mb-4">
          Need a Custom Solution?
        </h3>
        <p className="text-white/80 mb-6">
          Every business is unique. Let's discuss how we can create a
          tailored solution that fits your specific needs.
        </p>
        <a
          href="/book-consultation"
          className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 transform hover:scale-105 shadow-lg shadow-[#9333EA]/25"
        >
          <span>Book Free Consultation</span>
          <ArrowRight size={16} />
        </a>
      </div>
    </div>
  );
}
