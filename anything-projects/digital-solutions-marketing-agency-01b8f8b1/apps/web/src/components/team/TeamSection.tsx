// @ts-nocheck
"use client";
import { Users, Award, Code, Zap, TrendingUp, Target, Briefcase as Linkedin, Mail } from "lucide-react";

export default function TeamSection() {
  const team = [
    {
      name: "Alex Johnson",
      role: "Founder & CEO",
      expertise: "Digital Strategy",
      bio: "15+ years transforming businesses through technology. Former CTO at Fortune 500.",
      stats: "£50M+ in client revenue generated",
      color: "from-[#9333EA] to-[#4F46E5]",
      icon: Target,
    },
    {
      name: "Sarah Chen",
      role: "Head of Development",
      expertise: "Full-Stack Engineering",
      bio: "Built systems for 100+ companies. Expert in scalable architecture.",
      stats: "500+ projects delivered",
      color: "from-blue-500 to-cyan-600",
      icon: Code,
    },
    {
      name: "Marcus Williams",
      role: "AI & Automation Lead",
      expertise: "Machine Learning",
      bio: "PhD in AI. Pioneering automation solutions that save millions.",
      stats: "300% average efficiency gain",
      color: "from-purple-500 to-pink-600",
      icon: Zap,
    },
    {
      name: "Emma Davies",
      role: "Growth Strategist",
      expertise: "Digital Marketing",
      bio: "10+ years scaling startups to £10M+. Data-driven growth expert.",
      stats: "400% average ROI increase",
      color: "from-green-500 to-emerald-600",
      icon: TrendingUp,
    },
  ];

  return (
    <section className="py-20 px-4 bg-linear-to-br from-[#1a1a2e] to-[#0F0F23] relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full blur-[150px]"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 bg-[#9333EA]/20 border border-[#9333EA]/30 px-6 py-2 rounded-full mb-6">
            <Users size={20} className="text-[#9333EA]" />
            <span className="text-[#9333EA] font-bold">Meet Your Team</span>
          </div>

          <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
            World-Class Experts{" "}
            <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent">
              Dedicated to Your Success
            </span>
          </h2>

          <p className="text-xl text-white/70 max-w-3xl mx-auto">
            Not just developers — strategic partners with proven track records
            of transforming businesses.
          </p>
        </div>

        {/* Team Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {team.map((member, index) => (
            <div
              key={index}
              className="group bg-linear-to-br from-white/10 to-white/5 backdrop-blur-xl border border-white/20 rounded-2xl p-6 hover:scale-105 hover:border-white/40 transition-all duration-300"
            >
              {/* Avatar */}
              <div className="relative mb-6">
                <div
                  className={`w-32 h-32 bg-linear-to-r ${member.color} rounded-2xl mx-auto flex items-center justify-center text-white font-black text-4xl shadow-2xl group-hover:rotate-6 transition-transform`}
                >
                  {member.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div
                  className={`absolute -bottom-3 left-1/2 transform -translate-x-1/2 bg-linear-to-r ${member.color} px-4 py-1.5 rounded-full border-2 border-white/20`}
                >
                  <member.icon size={16} className="text-white" />
                </div>
              </div>

              {/* Info */}
              <div className="text-center mb-4">
                <h3 className="text-xl font-bold text-white mb-1">
                  {member.name}
                </h3>
                <div className="text-[#9333EA] font-semibold mb-2">
                  {member.role}
                </div>
                <div className="text-white/60 text-sm mb-3">
                  {member.expertise}
                </div>
              </div>

              {/* Bio */}
              <p className="text-white/70 text-sm mb-4 leading-relaxed">
                {member.bio}
              </p>

              {/* Stats */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 mb-4">
                <div className="text-green-400 font-bold text-sm text-center">
                  ✨ {member.stats}
                </div>
              </div>

              {/* Social Links */}
              <div className="flex justify-center space-x-3">
                <button className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors">
                  <Linkedin size={16} className="text-white" />
                </button>
                <button className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors">
                  <Mail size={16} className="text-white" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-bold text-white mb-3">
            Want to Work With This Team?
          </h3>
          <p className="text-white/70 mb-6 max-w-2xl mx-auto">
            Book a free consultation and meet the experts who'll transform your
            business.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all"
          >
            <Users size={20} />
            <span>Meet Your Team</span>
          </a>
        </div>

        {/* Trust Indicators */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="bg-white/5 rounded-xl p-4">
            <Award className="text-yellow-400 w-8 h-8 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">50+</div>
            <div className="text-white/60 text-sm">Years Combined Exp.</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <Code className="text-[#9333EA] w-8 h-8 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">1000+</div>
            <div className="text-white/60 text-sm">Projects Delivered</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <TrendingUp className="text-green-400 w-8 h-8 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">£100M+</div>
            <div className="text-white/60 text-sm">Revenue Generated</div>
          </div>
          <div className="bg-white/5 rounded-xl p-4">
            <Users className="text-blue-400 w-8 h-8 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">500+</div>
            <div className="text-white/60 text-sm">Happy Clients</div>
          </div>
        </div>
      </div>
    </section>
  );
}
