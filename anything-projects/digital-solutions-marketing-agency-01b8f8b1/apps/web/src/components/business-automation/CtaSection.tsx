// @ts-nocheck
import { ArrowRight, MessageSquare, Phone, Calendar } from "lucide-react";

export default function CtaSection() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-7xl mx-auto">
        <div className="backdrop-blur-xl bg-linear-to-r from-indigo-900/50 to-blue-900/50 border border-white/20 rounded-2xl p-8 lg:p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-linear-to-br from-indigo-600/20 via-transparent to-blue-600/20" />

          <div className="relative z-10">
            <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">
              Ready to Automate Your
              <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                Business Operations?
              </span>
            </h2>

            <p className="text-lg sm:text-xl text-white/80 mb-8 max-w-3xl mx-auto">
              Join hundreds of businesses that have transformed their operations
              with intelligent automation. Save time, reduce costs, and scale
              effortlessly.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6 mb-12">
              <button className="group bg-linear-to-r from-indigo-600 to-blue-600 text-white px-8 py-4 rounded-lg font-semibold hover:from-indigo-700 hover:to-blue-700 transition-all duration-200 flex items-center space-x-2 shadow-lg">
                <span>Start Your Automation</span>
                <ArrowRight
                  size={20}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </button>

              <button className="text-white hover:text-indigo-300 transition-colors font-medium flex items-center space-x-2">
                <Calendar size={18} />
                <span>Book Free Assessment</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-1">Free</div>
                <div className="text-white/60 text-sm">Assessment</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-1">No</div>
                <div className="text-white/60 text-sm">Upfront Costs</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-1">ROI</div>
                <div className="text-white/60 text-sm">Guarantee</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-1">
                  8 Weeks
                </div>
                <div className="text-white/60 text-sm">Avg. Delivery</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
