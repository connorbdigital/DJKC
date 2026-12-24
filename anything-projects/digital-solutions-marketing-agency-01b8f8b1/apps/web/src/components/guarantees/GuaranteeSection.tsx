// @ts-nocheck
"use client";
import {
  Shield,
  Award,
  Clock,
  RefreshCw,
  CheckCircle,
  TrendingUp,
} from "lucide-react";

export default function GuaranteeSection() {
  const guarantees = [
    {
      icon: Shield,
      title: "100% Money-Back Guarantee",
      description:
        "Not happy? Get a full refund within 30 days. No questions asked.",
      color: "from-green-500 to-emerald-600",
    },
    {
      icon: Award,
      title: "300% ROI or We Work For Free",
      description:
        "If you don't see 3x return within 12 months, we'll continue working at no charge until you do.",
      color: "from-[#9333EA] to-[#4F46E5]",
    },
    {
      icon: Clock,
      title: "Delivery Guarantee",
      description:
        "We deliver on time, every time. Late? You get 20% off your next project.",
      color: "from-blue-500 to-cyan-600",
    },
    {
      icon: RefreshCw,
      title: "Unlimited Revisions",
      description:
        "We'll refine until you're 100% satisfied. No limits. No extra fees.",
      color: "from-orange-500 to-red-600",
    },
  ];

  return (
    <section className="py-20 px-4 bg-linear-to-br from-[#0F0F23] to-[#1a1a2e] relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-linear-to-r from-green-500 to-emerald-600 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full blur-[120px]"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 bg-green-500/20 border border-green-500/30 px-6 py-2 rounded-full mb-6">
            <Shield size={20} className="text-green-400" />
            <span className="text-green-400 font-bold">100% Risk-Free</span>
          </div>

          <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
            Our Iron-Clad{" "}
            <span className="bg-linear-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">
              Guarantees
            </span>
          </h2>

          <p className="text-xl text-white/70 max-w-3xl mx-auto">
            We're so confident in our work that we put our money where our mouth
            is. Zero risk for you.
          </p>
        </div>

        {/* Guarantees Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {guarantees.map((guarantee, index) => (
            <div
              key={index}
              className="group bg-linear-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-2xl p-8 hover:scale-105 hover:border-white/40 transition-all duration-300"
            >
              <div
                className={`w-16 h-16 bg-linear-to-r ${guarantee.color} rounded-xl flex items-center justify-center mb-4 group-hover:rotate-12 transition-transform`}
              >
                <guarantee.icon size={32} className="text-white" />
              </div>

              <h3 className="text-2xl font-bold text-white mb-3">
                {guarantee.title}
              </h3>

              <p className="text-white/70 text-lg leading-relaxed">
                {guarantee.description}
              </p>
            </div>
          ))}
        </div>

        {/* Additional Trust Elements */}
        <div className="bg-linear-to-r from-[#9333EA]/10 to-[#4F46E5]/10 border border-[#9333EA]/30 rounded-2xl p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-black text-white mb-2">50%</div>
              <div className="text-white/70">
                Maximum fee back under our late-delivery guarantee
              </div>
              <div className="flex justify-center mt-2">
                {[...Array(5)].map((_, i) => (
                  <CheckCircle
                    key={i}
                    size={16}
                    className="text-green-400 mx-0.5"
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="text-4xl font-black text-white mb-2">£0</div>
              <div className="text-white/70">Cost for a strategy call</div>
              <div className="flex justify-center mt-2">
                <Clock size={20} className="text-[#9333EA]" />
              </div>
            </div>

            <div>
              <div className="text-4xl font-black text-white mb-2">30</div>
              <div className="text-white/70">
                Days' notice to cancel monthly services
              </div>
            </div>
          </div>
        </div>

        {/* Final CTA */}
        <div className="text-center mt-12">
          <p className="text-white/70 text-lg mb-6">
            Ready to grow your business with{" "}
            <strong className="text-white">zero risk</strong>?
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center space-x-3 bg-linear-to-r from-green-500 to-emerald-600 text-white px-10 py-5 rounded-2xl font-bold text-xl hover:from-green-600 hover:to-emerald-700 transition-all transform hover:scale-105 shadow-2xl"
          >
            <Shield size={24} />
            <span>Start Risk-Free Today</span>
          </a>
        </div>
      </div>
    </section>
  );
}
