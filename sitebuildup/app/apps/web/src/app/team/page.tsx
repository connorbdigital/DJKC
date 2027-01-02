// @ts-nocheck
"use client";
import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { User, Users, Award, Globe, Heart, Briefcase as Linkedin, AtSign as Twitter, Mail, Star, Rocket, Code, Smartphone, Bot, TrendingUp, Shield, Zap } from "lucide-react";
import { SERVICE_COUNT } from "@/data/priceList";
import { GUIDE_COUNT } from "@/data/business";

const TEAM = [
  {
    name: "Founder",
    role: "SiteBuildUp",
    bio: "SiteBuildUp is led by its founder, who personally oversees every project from first call to launch. Want the name and a face? Ask on the free strategy call — we're happy to introduce ourselves properly.",
    skills: ["React", "Node.js", "Mobile Apps", "AI Integration"],
    linkedin: null,
    twitter: null,
    email: "hello@sitebuildup.co.uk",
    avatar: null,
    initials: "SB",
  },
];

const VALUES = [
  {
    icon: Heart,
    title: "Client First",
    desc: "Every decision we make is in your best interest. Your success is our success.",
  },
  {
    icon: Shield,
    title: "Transparency",
    desc: "No hidden fees, no jargon. Clear communication at every stage of your project.",
  },
  {
    icon: Rocket,
    title: "Results Driven",
    desc: "We don't just build — we build to achieve measurable results for your business.",
  },
  {
    icon: Zap,
    title: "Always Improving",
    desc: "We stay ahead of the latest tech so your products are always cutting-edge.",
  },
];

const STATS = [
  { value: "2019", label: "Founded" },
  { value: String(SERVICE_COUNT), label: "Fixed-Price Services" },
  { value: String(GUIDE_COUNT), label: "Free Guides Published" },
  { value: "30 min", label: "Free Strategy Call" },
];

const TIMELINE = [
  {
    year: "2019",
    title: "Founded",
    desc: "SiteBuildUp started as a one-person web development practice helping UK businesses get online properly.",
  },
  {
    year: "2021",
    title: "Mobile Apps",
    desc: "Added React Native app development — same founder, same fixed-price approach.",
  },
  {
    year: "2023",
    title: "AI Automation",
    desc: "Began building AI workflow automation and chatbots for small business clients.",
  },
  {
    year: "2026",
    title: "Today",
    desc: `${SERVICE_COUNT} services, ${GUIDE_COUNT} free guides, and every project still personally overseen by the founder.`,
  },
];

export default function TeamPage() {
  const [activeTab, setActiveTab] = useState("team");

  return (
    <div className="min-h-screen bg-[#050510]">
      <Header />
      <main className="pt-24">
        {/* Hero */}
        <section className="py-20 px-4 text-center relative overflow-hidden">
          {/* Team image as subtle background */}
          <div className="absolute inset-0 overflow-hidden">
            {/* No team photo is published yet: the uploads folder is not in
                this repo, so a photo here would be a broken image. Real photos
                go in TEAM (data/business.ts) with names and LinkedIn URLs. */}
            <div className="absolute inset-0 bg-[#050510]" />
          </div>
          <div className="max-w-4xl mx-auto relative">
            <div className="inline-flex items-center gap-2 bg-[#9333EA]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
              <Users size={16} className="text-[#9333EA]" />
              <span className="text-white/80 text-sm font-medium">
                Meet the founder
              </span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
              One founder.
              <br />
              <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent">
                Personal service.
              </span>
            </h1>
            <p className="text-white/60 text-xl max-w-2xl mx-auto leading-relaxed">
              SiteBuildUp is a founder-led UK practice — every project is personally
              overseen from first call to launch. No account managers, no
              hand-offs.
            </p>
          </div>
        </section>

        {/* Stats */}
        <section className="py-12 px-4 border-y border-white/5">
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-4xl font-black text-white mb-1">
                  {s.value}
                </div>
                <div className="text-white/50 text-sm">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Tab nav */}
        <section className="py-4 px-4 border-b border-white/10 sticky top-16 z-30 bg-[#050510]/95 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto flex gap-6">
            {["team", "story", "values"].map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`text-sm font-semibold capitalize pb-3 border-b-2 transition-colors ${
                  activeTab === t
                    ? "text-[#9333EA] border-[#9333EA]"
                    : "text-white/40 border-transparent hover:text-white/70"
                }`}
              >
                {t === "team"
                  ? "The Founder"
                  : t === "story"
                    ? "Our Story"
                    : "Our Values"}
              </button>
            ))}
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 py-16">
          {/* TEAM TAB */}
          {activeTab === "team" && (
            <div>
              <p className="text-white/50 text-center mb-12 text-lg">
                Every expert you work with is a specialist, not a generalist.
              </p>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {TEAM.map((member) => (
                  <div
                    key={member.name}
                    className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-[#9333EA]/30 transition-all group"
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-[#9333EA] to-[#4F46E5] flex items-center justify-center text-white font-black text-xl shrink-0">
                        <User className="w-9 h-9 text-white" />
                      </div>
                      <div>
                        <h3 className="text-white font-bold text-lg">
                          {member.name}
                        </h3>
                        <p className="text-[#9333EA] text-sm font-medium">
                          {member.role}
                        </p>
                      </div>
                    </div>
                    <p className="text-white/60 text-sm leading-relaxed mb-4">
                      {member.bio}
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {member.skills.map((s) => (
                        <span
                          key={s}
                          className="text-xs bg-white/5 border border-white/10 text-white/70 px-2.5 py-1 rounded-full"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                      <a
                        href={member.linkedin}
                        className="text-white/40 hover:text-[#0077B5] transition-colors"
                      >
                        <Linkedin size={18} />
                      </a>
                      <a
                        href={member.twitter}
                        className="text-white/40 hover:text-[#1DA1F2] transition-colors"
                      >
                        <Twitter size={18} />
                      </a>
                      <a
                        href={`mailto:${member.email}`}
                        className="text-white/40 hover:text-white transition-colors"
                      >
                        <Mail size={18} />
                      </a>
                    </div>
                  </div>
                ))}
                {/* Careers card — honest: solo practice, no open roles right now */}
                <div className="bg-linear-to-br from-[#9333EA]/10 to-[#4F46E5]/10 border border-[#9333EA]/20 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-[#9333EA]/20 flex items-center justify-center">
                    <Users size={28} className="text-[#9333EA]" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-lg mb-2">
                      Work with us
                    </h3>
                    <p className="text-white/50 text-sm mb-4">
                      We're a small practice and don't have open roles right now
                      — but we always keep an eye out for great freelance
                      collaborators.
                    </p>
                    <a
                      href="/contact"
                      className="inline-flex items-center gap-2 bg-[#9333EA] text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-[#7C3AED] transition-colors"
                    >
                      Get in Touch
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STORY TAB */}
          {activeTab === "story" && (
            <div className="max-w-3xl mx-auto">
              <h2 className="text-4xl font-black text-white mb-4 text-center">
                Our Journey
              </h2>
              <p className="text-white/60 text-center mb-16 text-lg">
                From a one-person practice in 2019 to a small specialist studio —
                same founder overseeing every project.
              </p>
              <div className="relative">
                <div className="absolute left-6 top-0 bottom-0 w-px bg-linear-to-b from-[#9333EA] via-[#4F46E5] to-transparent" />
                <div className="space-y-10">
                  {TIMELINE.map((item) => (
                    <div key={item.year} className="flex gap-6 relative">
                      <div className="w-12 h-12 rounded-full bg-linear-to-br from-[#9333EA] to-[#4F46E5] flex items-center justify-center shrink-0 z-10 font-bold text-white text-xs">
                        {item.year}
                      </div>
                      <div className="pt-3 pb-6">
                        <h3 className="text-white font-bold text-xl mb-2">
                          {item.title}
                        </h3>
                        <p className="text-white/60">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VALUES TAB */}
          {activeTab === "values" && (
            <div>
              <h2 className="text-4xl font-black text-white mb-4 text-center">
                What We Stand For
              </h2>
              <p className="text-white/60 text-center mb-16 text-lg">
                The principles that guide everything we do.
              </p>
              <div className="grid md:grid-cols-2 gap-8">
                {VALUES.map((v) => {
                  const Icon = v.icon;
                  return (
                    <div
                      key={v.title}
                      className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:border-[#9333EA]/30 transition-all"
                    >
                      <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-[#9333EA] to-[#4F46E5] flex items-center justify-center mb-5">
                        <Icon size={28} className="text-white" />
                      </div>
                      <h3 className="text-white font-black text-2xl mb-3">
                        {v.title}
                      </h3>
                      <p className="text-white/60 text-lg leading-relaxed">
                        {v.desc}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-16 bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-3xl p-10 text-center">
                <h3 className="text-3xl font-black text-white mb-4">
                  Ready to work with us?
                </h3>
                <p className="text-white/60 mb-8 text-lg">
                  Book a free strategy session and let's discuss how we can help
                  your business grow.
                </p>
                <a
                  href="/book-consultation"
                  className="inline-flex items-center gap-3 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold text-lg hover:opacity-90 transition-opacity"
                >
                  Book Free Consultation
                </a>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
