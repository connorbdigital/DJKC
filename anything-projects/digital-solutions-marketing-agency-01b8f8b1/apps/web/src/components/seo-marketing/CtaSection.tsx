// @ts-nocheck
import { Phone, Mail, Calendar, BarChart3 } from "lucide-react";

export default function CtaSection() {
  return (
    <section className="py-16 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto text-center">
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 sm:p-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to Dominate
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Search Results?
            </span>
          </h2>
          <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
            Let's create a custom SEO and marketing strategy that drives real
            results for your business.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <button className="flex items-center justify-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200">
              <Calendar size={20} />
              <span>Get Free SEO Audit</span>
            </button>
            <button className="flex items-center justify-center space-x-2 backdrop-blur-xl bg-white/10 border border-white/20 text-white px-8 py-4 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200">
              <BarChart3 size={20} />
              <span>View More Case Studies</span>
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
    </section>
  );
}
