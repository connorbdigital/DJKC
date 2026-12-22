// @ts-nocheck
import React from "react";

export function CtaSection() {
  return (
    <section className="py-16 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto text-center">
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 sm:p-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to Implement
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              AI in Your Business?
            </span>
          </h2>
          <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
            Let's discuss how AI automation can transform your operations and
            drive growth while reducing costs.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200">
              Start Your AI Journey
            </button>
            <button className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-8 py-4 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200">
              Schedule AI Consultation
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
