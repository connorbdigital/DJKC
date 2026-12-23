// @ts-nocheck
"use client";
import {
  Star,
  Quote,
  TrendingUp,
  CheckCircle,
  ShieldCheck,
  Clock,
  FileText,
} from "lucide-react";

// Honest testimonial policy: we don't publish invented client quotes or stock
// photos (fake reviews are banned under the DMCCA 2024). Until real clients
// provide verifiable quotes with live URLs, this section shows our
// verifiable commitments instead.
export default function TestimonialsSection() {
  const commitments = [
    {
      icon: ShieldCheck,
      title: "Fixed-price quotes",
      text: "What we quote is what you pay. No hourly billing, no scope-creep invoices.",
    },
    {
      icon: Clock,
      title: "Late-delivery protection",
      text: "Miss the agreed delivery date for reasons within our control and you get 10% of the fee back per week, up to 50%.",
    },
    {
      icon: FileText,
      title: "Cancel before launch, pay for work done",
      text: "One-off projects: cancel any time before launch and pay only for completed work. Monthly services: 30 days' notice, no lock-in.",
    },
  ];

  return (
    <section className="relative py-16 sm:py-24 px-4 sm:px-6 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-linear-to-b from-[#0F0F23] to-[#1a1a2e]">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJtIDYwIDAgTCAwIDAgMCA2MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTMzM0VBIiBzdHJva2Utd2lkdGg9IjAuNSIgb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 bg-[#06B6D4]/10 border border-[#06B6D4]/30 rounded-full px-4 py-2 mb-4">
            <ShieldCheck className="w-4 h-4 text-[#06B6D4]" />
            <span className="text-[#06B6D4] font-semibold text-sm">
              Our commitments to you
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Why businesses{" "}
            <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent">
              choose us
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-white/70 max-w-3xl mx-auto">
            We don't publish testimonials until we have real ones we can verify.
            Here's what we guarantee instead.
          </p>
        </div>

        {/* Commitments Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {commitments.map((commitment, index) => (
            <div
              key={index}
              className="group relative bg-linear-to-br from-[#1a1a3e] to-[#262654] border border-white/10 rounded-2xl p-6 sm:p-8 hover:border-[#9333EA]/50 transition-all duration-300"
            >
              {/* Icon */}
              <div className="flex items-center justify-center gap-2 mb-4">
                <commitment.icon className="w-10 h-10 text-white" />
              </div>

              {/* Title */}
              <h3 className="text-white font-semibold text-lg mb-1 text-center">
                {commitment.title}
              </h3>

              {/* Text */}
              <p className="text-white/80 mb-2 leading-relaxed text-center">
                {commitment.text}
              </p>
            </div>
          ))}
        </div>

        {/* Trust Footer */}
        <div className="mt-12 sm:mt-16 text-center">
          <p className="text-white/60 mb-6">
            Every commitment above is written into our terms — not just
            marketing copy.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold text-lg hover:scale-105 transition-transform duration-300 shadow-2xl shadow-[#9333EA]/30"
          >
            Get Your Free Strategy Session
            <TrendingUp className="w-5 h-5" />
          </a>
        </div>
      </div>
    </section>
  );
}
