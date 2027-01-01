// @ts-nocheck
import {
  MapPin,
  Mail,
  Phone,
  Clock,
  Users,
  Target,
  Award,
  Lightbulb,
} from "lucide-react";
import { SERVICE_COUNT } from "@/data/priceList";
import { GUIDE_COUNT } from "@/data/business";

export default function AboutPage() {
  const teamMembers = [
    {
      name: "The Founder",
      role: "SiteBuildUp",
      bio: "SiteBuildUp is run by a single founder who handles strategy, development and delivery personally — supported by a trusted network of specialist freelancers for design, copywriting and marketing when a project needs it. You always talk to the person doing the work.",
      image: null,
      expertise: [
        "Full-Stack Development",
        "Mobile Apps",
        "AI Automation",
        "SEO",
      ],
    },
  ];

  const values = [
    {
      icon: Target,
      title: "Results-Driven",
      description:
        "Every project is measured by real business outcomes - increased revenue, improved efficiency, and how your own customers respond.",
    },
    {
      icon: Users,
      title: "Client Partnership",
      description:
        "We don't just deliver projects; we become your technology partner, providing ongoing support and strategic guidance.",
    },
    {
      icon: Lightbulb,
      title: "Innovation First",
      description:
        "We stay ahead of technology trends to give your business a competitive edge with cutting-edge solutions.",
    },
    {
      icon: Award,
      title: "Quality Excellence",
      description:
        "From code quality to user experience, we maintain the highest standards in everything we deliver.",
    },
  ];

  /* METRICS from data/business.ts — the only figures the owner can verify.
     The 200+ projects / 98% satisfaction strip that stood here was invented. */
  const stats = [
    { number: "2019", label: "Founded" },
    { number: String(SERVICE_COUNT), label: "Fixed-price services" },
    { number: String(GUIDE_COUNT), label: "Free guides published" },
    { number: "30 min", label: "Free strategy call" },
  ];

  return (
    <div className="min-h-screen bg-[#050510] relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#9333EA]/20 via-transparent to-transparent"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-[#4F46E5]/20 via-transparent to-transparent"></div>

      {/* Floating Elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-[#9333EA]/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#4F46E5]/10 rounded-full blur-3xl animate-pulse delay-1000"></div>

      <div className="relative z-10">
        {/* Hero Section */}
        <section className="pt-20 sm:pt-32 pb-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              About{" "}
              <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                Our Story
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto leading-relaxed">
              We're a passionate team of developers, designers, and strategists
              dedicated to transforming businesses through innovative technology
              solutions.
            </p>
          </div>
        </section>

        {/* Stats */}
        <section className="pb-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <div
                  key={index}
                  className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 text-center"
                >
                  <div className="text-2xl sm:text-3xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent mb-2">
                    {stat.number}
                  </div>
                  <div className="text-white/70 text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Company Story */}
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
                  Our{" "}
                  <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                    Mission
                  </span>
                </h2>
                <p className="text-white/80 leading-relaxed mb-6">
                  Founded with the vision of democratizing technology for
                  businesses of all sizes, we bridge the gap between complex
                  technical solutions and real business needs.
                </p>
                <p className="text-white/80 leading-relaxed mb-6">
                  We believe every business deserves access to cutting-edge
                  technology - from AI automation to mobile apps - without the
                  complexity and overhead of large enterprise solutions.
                </p>
                <p className="text-white/80 leading-relaxed">
                  Our mission is simple: make technology work for you, not
                  against you. We turn complex challenges into elegant solutions
                  that drive real growth.
                </p>
              </div>
              <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
                <h3 className="text-xl font-semibold text-white mb-4">
                  What Sets Us Apart
                </h3>
                <ul className="space-y-3">
                  <li className="flex items-start space-x-3">
                    <div className="w-5 h-5 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-white text-xs">✓</span>
                    </div>
                    <span className="text-white/80 text-sm">
                      End-to-end solutions from concept to deployment
                    </span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <div className="w-5 h-5 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-white text-xs">✓</span>
                    </div>
                    <span className="text-white/80 text-sm">
                      Transparent pricing with no hidden costs
                    </span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <div className="w-5 h-5 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-white text-xs">✓</span>
                    </div>
                    <span className="text-white/80 text-sm">
                      Ongoing support and partnership approach
                    </span>
                  </li>
                  <li className="flex items-start space-x-3">
                    <div className="w-5 h-5 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-white text-xs">✓</span>
                    </div>
                    <span className="text-white/80 text-sm">
                      Latest technology stack and best practices
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Our{" "}
                <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                  Values
                </span>
              </h2>
              <p className="text-white/70 max-w-2xl mx-auto">
                The principles that guide every decision we make and every
                solution we deliver.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((value, index) => {
                const IconComponent = value.icon;
                return (
                  <div
                    key={index}
                    className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 text-center hover:bg-white/20 transition-all duration-300"
                  >
                    <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center mx-auto mb-4">
                      <IconComponent size={24} className="text-white" />
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-3">
                      {value.title}
                    </h3>
                    <p className="text-white/70 text-sm leading-relaxed">
                      {value.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Meet the{" "}
                <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                  Team
                </span>
              </h2>
              <p className="text-white/70 max-w-2xl mx-auto">
                Experienced professionals passionate about delivering
                exceptional results for your business.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-8">
              {teamMembers.map((member, index) => (
                <div
                  key={index}
                  className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all duration-300"
                >
                  <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center shrink-0">
                      <span className="text-white font-bold text-lg">
                        {member.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white mb-1">
                        {member.name}
                      </h3>
                      <p className="text-[#9333EA] font-medium text-sm mb-3">
                        {member.role}
                      </p>
                      <p className="text-white/70 text-sm leading-relaxed mb-3">
                        {member.bio}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {member.expertise.map((skill, skillIndex) => (
                          <span
                            key={skillIndex}
                            className="px-2 py-1 bg-white/10 rounded-full text-white/80 text-xs"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Info */}
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8">
              <div className="text-center mb-8">
                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                  Get in{" "}
                  <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
                    Touch
                  </span>
                </h2>
                <p className="text-white/70">
                  Ready to transform your business? Let's start the
                  conversation.
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Mail size={20} className="text-white" />
                  </div>
                  <h3 className="text-white font-semibold mb-2">Email</h3>
                  <p className="text-white/70 text-sm">
                    hello@sitebuildup.co.uk
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Phone size={20} className="text-white" />
                  </div>
                  <h3 className="text-white font-semibold mb-2">Phone</h3>
                  <p className="text-white/70 text-sm">+44 7842 630368</p>
                </div>

                <div className="text-center">
                  <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center mx-auto mb-3">
                    <MapPin size={20} className="text-white" />
                  </div>
                  <h3 className="text-white font-semibold mb-2">Location</h3>
                  <p className="text-white/70 text-sm">
                    London, United Kingdom
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Clock size={20} className="text-white" />
                  </div>
                  <h3 className="text-white font-semibold mb-2">Hours</h3>
                  <p className="text-white/70 text-sm">Mon-Fri 9AM-6PM GMT</p>
                </div>
              </div>

              <div className="text-center mt-8">
                <a
                  href="/contact"
                  className="inline-flex items-center bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 px-8 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
                >
                  Schedule a Consultation
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
