// @ts-nocheck
"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  Briefcase,
  MapPin,
  Clock,
  DollarSign,
  Users,
  Zap,
  Heart,
  Coffee,
  Home,
  TrendingUp,
  Award,
  Target,
  ChevronRight,
  Send,
  CheckCircle,
} from "lucide-react";

const OPENINGS = [
  {
    id: 1,
    title: "Senior Full-Stack Developer",
    department: "Engineering",
    location: "Remote (UK)",
    type: "Full-time",
    salary: "£50k - £70k",
    description:
      "Build cutting-edge web and mobile applications for UK businesses. React, Node.js, PostgreSQL.",
    requirements: [
      "5+ years full-stack development experience",
      "Expert in React, Next.js, Node.js",
      "Strong database design skills (PostgreSQL)",
      "Experience with mobile (React Native)",
      "Portfolio of live projects",
    ],
  },
  {
    id: 2,
    title: "UI/UX Designer",
    department: "Design",
    location: "Remote (UK)",
    type: "Full-time",
    salary: "£35k - £50k",
    description:
      "Design beautiful, user-centric interfaces for websites and mobile apps. Figma, prototyping, user research.",
    requirements: [
      "3+ years UI/UX design experience",
      "Expert in Figma and design systems",
      "Portfolio showcasing web and mobile work",
      "Understanding of accessibility (WCAG)",
      "Strong communication skills",
    ],
  },
  {
    id: 3,
    title: "Digital Marketing Manager",
    department: "Marketing",
    location: "Hybrid (London)",
    type: "Full-time",
    salary: "£40k - £55k",
    description:
      "Lead SEO, PPC, and content marketing for our clients. Google Ads, Analytics, growth hacking.",
    requirements: [
      "4+ years digital marketing experience",
      "Proven track record with SEO and PPC",
      "Google Ads and Analytics certified",
      "Strong analytical and reporting skills",
      "Agency experience preferred",
    ],
  },
  {
    id: 4,
    title: "Junior Web Developer (Apprenticeship)",
    department: "Engineering",
    location: "Remote (UK)",
    type: "Apprenticeship",
    salary: "£18k - £22k",
    description:
      "Learn web development while working on real client projects. Mentorship, training, and career growth.",
    requirements: [
      "Basic HTML, CSS, JavaScript knowledge",
      "Passion for learning and problem-solving",
      "Strong attention to detail",
      "No degree required — portfolio & attitude matter",
      "UK resident (apprenticeship requirement)",
    ],
  },
];

const BENEFITS = [
  {
    icon: Home,
    title: "Remote-first",
    description: "Work from anywhere in the UK",
  },
  {
    icon: Clock,
    title: "Flexible hours",
    description: "Core hours 10am-4pm, rest is flexible",
  },
  {
    icon: Heart,
    title: "Health & wellness",
    description: "Private health insurance + gym membership",
  },
  {
    icon: Coffee,
    title: "Learning budget",
    description: "£1,500/year for courses, conferences, books",
  },
  {
    icon: TrendingUp,
    title: "Career growth",
    description: "Clear progression paths and regular reviews",
  },
  {
    icon: Award,
    title: "Profit sharing",
    description: "Annual profit share bonus for all team members",
  },
];

const VALUES = [
  {
    icon: Target,
    title: "Quality over quantity",
    description: "We ship great work, not rushed work",
  },
  {
    icon: Users,
    title: "Collaboration",
    description: "We win together, no lone wolves",
  },
  {
    icon: Zap,
    title: "Continuous improvement",
    description: "Always learning, always growing",
  },
  {
    icon: Heart,
    title: "Customer obsessed",
    description: "Our clients' success is our success",
  },
];

export default function CareersPage() {
  const [selectedJob, setSelectedJob] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    cv: null,
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleApply = async (e) => {
    e.preventDefault();
    // TODO: Implement actual application submission
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setSelectedJob(null);
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-[#050510]">
      <Header />

      <div className="pt-32 pb-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          {/* Hero */}
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#9333EA]/10 border border-[#9333EA]/20 mb-6">
              <Briefcase className="w-4 h-4 text-[#9333EA]" />
              <span className="text-[#C084FC] text-sm font-medium">
                We're Hiring
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-6">
              Join Our Growing Team
            </h1>
            <p className="text-xl text-white/60 max-w-3xl mx-auto mb-8">
              Help us build world-class digital products for ambitious UK
              businesses. Remote-first, flexible, and focused on craft.
            </p>
            <div className="flex flex-wrap justify-center gap-6 text-white/60">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#9333EA]" />
                <span>15-person team</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#9333EA]" />
                <span>Remote across UK</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#9333EA]" />
                <span>40% YoY growth</span>
              </div>
            </div>
          </div>

          {/* Benefits */}
          <div className="mb-20">
            <h2 className="text-3xl font-black text-white text-center mb-12">
              Why Work With Us
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {BENEFITS.map((benefit, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-white/10 p-6"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    backdropFilter: "blur(16px)",
                  }}
                >
                  <div className="w-12 h-12 rounded-xl bg-[#9333EA]/20 border border-[#9333EA]/30 flex items-center justify-center mb-4">
                    <benefit.icon className="w-6 h-6 text-[#9333EA]" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">
                    {benefit.title}
                  </h3>
                  <p className="text-white/60">{benefit.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Values */}
          <div className="mb-20">
            <h2 className="text-3xl font-black text-white text-center mb-12">
              Our Values
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {VALUES.map((value, idx) => (
                <div key={idx} className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-linear-to-br from-[#9333EA] to-[#4F46E5] flex items-center justify-center mx-auto mb-4">
                    <value.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    {value.title}
                  </h3>
                  <p className="text-white/60 text-sm">{value.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Open Positions */}
          <div>
            <h2 className="text-3xl font-black text-white text-center mb-12">
              Open Positions ({OPENINGS.length})
            </h2>
            <div className="space-y-4 max-w-4xl mx-auto">
              {OPENINGS.map((job) => (
                <div
                  key={job.id}
                  className="group rounded-2xl border border-white/10 p-6 hover:border-[#9333EA]/30 transition-all cursor-pointer"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    backdropFilter: "blur(16px)",
                  }}
                  onClick={() => setSelectedJob(job)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-[#C084FC] transition-colors">
                        {job.title}
                      </h3>
                      <div className="flex flex-wrap gap-3 text-sm text-white/60">
                        <div className="flex items-center gap-1">
                          <Briefcase className="w-4 h-4" />
                          {job.department}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {job.location}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {job.type}
                        </div>
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4" />
                          {job.salary}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-6 h-6 text-white/40 group-hover:text-[#9333EA] group-hover:translate-x-1 transition-all" />
                  </div>
                  <p className="text-white/70">{job.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* No open roles CTA */}
          <div className="mt-16 text-center">
            <div
              className="rounded-2xl border border-white/10 p-10 max-w-2xl mx-auto"
              style={{ background: "rgba(255,255,255,0.03)" }}
            >
              <h3 className="text-2xl font-bold text-white mb-3">
                Don't see a role that fits?
              </h3>
              <p className="text-white/60 mb-6">
                We're always looking for talented people. Send us your CV and
                we'll keep you in mind for future openings.
              </p>
              <a
                href="mailto:careers@sitebuildup.co.uk"
                className="inline-flex items-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity"
              >
                <Send className="w-5 h-5" />
                Send Speculative Application
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Application Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-xs"
            onClick={() => setSelectedJob(null)}
          />
          <div
            className="relative max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 p-8"
            style={{
              background: "rgba(7,7,20,0.98)",
              backdropFilter: "blur(24px)",
            }}
          >
            <button
              onClick={() => setSelectedJob(null)}
              className="absolute top-6 right-6 text-white/60 hover:text-white"
            >
              ✕
            </button>

            {!submitted ? (
              <>
                <h2 className="text-3xl font-black text-white mb-2">
                  {selectedJob.title}
                </h2>
                <p className="text-white/60 mb-6">{selectedJob.description}</p>

                <h3 className="text-xl font-bold text-white mb-3">
                  Requirements
                </h3>
                <ul className="list-disc list-inside text-white/70 space-y-2 mb-8">
                  {selectedJob.requirements.map((req, idx) => (
                    <li key={idx}>{req}</li>
                  ))}
                </ul>

                <form onSubmit={handleApply} className="space-y-4">
                  <div>
                    <label className="block text-white font-medium mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-hidden focus:border-[#9333EA]"
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-white font-medium mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-hidden focus:border-[#9333EA]"
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-white font-medium mb-2">
                      CV / Resume (PDF)
                    </label>
                    <input
                      type="file"
                      accept=".pdf"
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[#9333EA] file:text-white file:cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-white font-medium mb-2">
                      Why do you want this role?
                    </label>
                    <textarea
                      rows={4}
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-hidden focus:border-[#9333EA]"
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-4 rounded-xl font-bold hover:opacity-90 transition-opacity"
                  >
                    Submit Application
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center py-12">
                <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-green-500" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">
                  Application Sent! 🎉
                </h3>
                <p className="text-white/70">
                  We'll review your application and get back to you within 5
                  business days.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
