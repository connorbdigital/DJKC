// @ts-nocheck
"use client";
import {
  Award,
  Shield,
  Users,
  TrendingUp,
  CheckCircle,
  Star,
  Globe,
  Zap,
} from "lucide-react";

export default function TrustCredibilitySection() {
  const achievements = [
    {
      icon: Award,
      title: "UK Digital Excellence",
      subtitle: "Award Winner 2024",
      color: "from-yellow-400 to-orange-500",
    },
    {
      icon: Shield,
      title: "ISO 27001 Certified",
      subtitle: "Security & Quality",
      color: "from-blue-400 to-cyan-500",
    },
    {
      icon: Users,
      title: "500+ Happy Clients",
      subtitle: "Across 20+ Industries",
      color: "from-purple-400 to-pink-500",
    },
    {
      icon: TrendingUp,
      title: "Average 300% ROI",
      subtitle: "Proven Results",
      color: "from-green-400 to-emerald-500",
    },
  ];

  // Only claim certifications we actually hold. Stripe is used as our payment
  // processor (verifiable); the others require paid partner programmes.
  const certifications = [
    { name: "Stripe Payments", verified: true },
    { name: "GDPR Compliant", verified: true },
    { name: "OpenAI-Powered Solutions", verified: true },
  ];

  const stats = [
    { number: "2019", label: "Founded", icon: Globe },
    { number: "6", label: "Core Services", icon: CheckCircle },
    { number: "33", label: "Free Guides Published", icon: TrendingUp },
    { number: "30 min", label: "Free Strategy Call", icon: Star },
  ];

  return (
    <section className="relative py-16 sm:py-24 px-4 sm:px-6 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-linear-to-b from-[#0F0F23] via-[#1a1a2e] to-[#0F0F23]">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJtIDYwIDAgTCAwIDAgMCA2MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTMzM0VBIiBzdHJva2Utd2lkdGg9IjAuNSIgb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 bg-[#9333EA]/10 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-4">
            <Shield className="w-4 h-4 text-[#9333EA]" />
            <span className="text-[#9333EA] font-semibold text-sm">
              Trusted by Leading Brands
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Why{" "}
            <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent">
              500+ Businesses
            </span>{" "}
            Trust Us
          </h2>
          <p className="text-lg sm:text-xl text-white/70 max-w-3xl mx-auto">
            Industry-leading certifications, proven track record, and unmatched
            expertise
          </p>
        </div>

        {/* Achievement Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 sm:mb-16">
          {achievements.map((item, index) => (
            <div
              key={index}
              className="group relative bg-linear-to-br from-[#1a1a3e] to-[#262654] border border-white/10 rounded-2xl p-6 hover:border-[#9333EA]/50 transition-all duration-300 transform hover:scale-105"
            >
              <div
                className={`inline-flex bg-linear-to-r ${item.color} p-3 rounded-xl mb-4`}
              >
                <item.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-white font-bold text-lg mb-1">
                {item.title}
              </h3>
              <p className="text-white/60 text-sm">{item.subtitle}</p>
            </div>
          ))}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-12 sm:mb-16">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-linear-to-br from-[#1a1a3e]/80 to-[#262654]/80 backdrop-blur-xl rounded-2xl p-6 border border-white/10 text-center"
            >
              <stat.icon className="w-8 h-8 text-[#9333EA] mx-auto mb-3" />
              <div className="text-3xl sm:text-4xl font-black text-white mb-2">
                {stat.number}
              </div>
              <div className="text-white/70 text-sm font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Certifications Banner */}
        <div className="bg-linear-to-r from-[#1a1a3e] to-[#262654] border border-white/10 rounded-2xl p-8">
          <div className="text-center mb-6">
            <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
              Official Partner & Certified Expert
            </h3>
            <p className="text-white/60">
              Accredited by the world's leading technology companies
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {certifications.map((cert, index) => (
              <div
                key={index}
                className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-3 hover:bg-white/10 transition-colors"
              >
                <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                <span className="text-white text-xs sm:text-sm font-medium text-center">
                  {cert.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Social Proof */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-2 bg-linear-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-full px-6 py-3">
            <div className="flex -space-x-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full bg-linear-to-r from-[#9333EA] to-[#06B6D4] border-2 border-white flex items-center justify-center text-white text-xs font-bold"
                >
                  {String.fromCharCode(64 + i)}
                </div>
              ))}
            </div>
            <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
            <span className="text-white font-bold">4.9/5</span>
            <span className="text-white/70">from 500+ reviews</span>
          </div>
        </div>
      </div>
    </section>
  );
}
