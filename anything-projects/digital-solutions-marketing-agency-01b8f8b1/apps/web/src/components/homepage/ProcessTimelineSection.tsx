// @ts-nocheck
"use client";
import {
  CheckCircle,
  Calendar,
  Code,
  Rocket,
  Users,
  TrendingUp,
} from "lucide-react";

export default function ProcessTimelineSection() {
  const phases = [
    {
      number: "01",
      title: "Discovery & Strategy",
      duration: "1-2 weeks",
      icon: Users,
      gradient: "from-[#9333EA] to-[#4F46E5]",
      description:
        "We dive deep into your business goals, target audience, and competitive landscape",
      activities: [
        "Free strategy consultation",
        "Requirements gathering",
        "Competitor analysis",
        "Technology recommendations",
        "Project timeline & budget",
      ],
    },
    {
      number: "02",
      title: "Design & Planning",
      duration: "1-2 weeks",
      icon: Calendar,
      gradient: "from-[#4F46E5] to-[#06B6D4]",
      description:
        "Creating wireframes, prototypes, and visual designs that align with your brand",
      activities: [
        "UX/UI wireframes",
        "Visual design mockups",
        "Brand integration",
        "User flow mapping",
        "Design revisions & approval",
      ],
    },
    {
      number: "03",
      title: "Development",
      duration: "2-6 weeks",
      icon: Code,
      gradient: "from-[#06B6D4] to-[#8B5CF6]",
      description:
        "Building your solution with clean code, best practices, and regular updates",
      activities: [
        "Front-end development",
        "Back-end integration",
        "Database setup",
        "API integrations",
        "Quality assurance testing",
      ],
    },
    {
      number: "04",
      title: "Testing & Optimization",
      duration: "1 week",
      icon: CheckCircle,
      gradient: "from-[#8B5CF6] to-[#EC4899]",
      description:
        "Rigorous testing across devices and browsers to ensure flawless performance",
      activities: [
        "Cross-browser testing",
        "Mobile responsiveness",
        "Performance optimization",
        "Security audit",
        "User acceptance testing",
      ],
    },
    {
      number: "05",
      title: "Launch & Support",
      duration: "Ongoing",
      icon: Rocket,
      gradient: "from-[#EC4899] to-[#F59E0B]",
      description:
        "Going live with your project and providing continuous support and optimization",
      activities: [
        "Deployment to production",
        "SSL & security setup",
        "Analytics integration",
        "30 days free support",
        "Training & documentation",
      ],
    },
    {
      number: "06",
      title: "Growth & Scale",
      duration: "Ongoing",
      icon: TrendingUp,
      gradient: "from-[#F59E0B] to-[#10B981]",
      description:
        "Monitoring performance and scaling your solution as your business grows",
      activities: [
        "Performance monitoring",
        "Feature enhancements",
        "SEO optimization",
        "Marketing support",
        "Ongoing maintenance",
      ],
    },
  ];

  return (
    <section className="relative py-16 sm:py-24 px-4 sm:px-6 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-linear-to-b from-[#1a1a2e] via-[#0F0F23] to-[#1a1a2e]">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJtIDYwIDAgTCAwIDAgMCA2MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTMzM0VBIiBzdHJva2Utd2lkdGg9IjAuNSIgb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 bg-[#06B6D4]/10 border border-[#06B6D4]/30 rounded-full px-4 py-2 mb-4">
            <Rocket className="w-4 h-4 text-[#06B6D4]" />
            <span className="text-[#06B6D4] font-semibold text-sm">
              Our Proven Process
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            From Idea to{" "}
            <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent">
              Launch
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-white/70 max-w-3xl mx-auto">
            Our streamlined 6-phase process ensures your project is delivered on
            time, on budget, and exceeds expectations
          </p>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Connecting Line - Desktop */}
          <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-linear-to-b from-[#9333EA] via-[#06B6D4] to-[#10B981] transform -translate-x-1/2"></div>

          {/* Phases */}
          <div className="space-y-12 sm:space-y-16">
            {phases.map((phase, index) => {
              const Icon = phase.icon;
              const isEven = index % 2 === 0;

              return (
                <div
                  key={index}
                  className={`relative ${
                    isEven ? "lg:pr-[50%] lg:pl-0" : "lg:pl-[50%] lg:pr-0"
                  }`}
                >
                  {/* Timeline Dot - Desktop */}
                  <div className="hidden lg:block absolute left-1/2 top-8 w-4 h-4 bg-white rounded-full transform -translate-x-1/2 z-10 ring-4 ring-[#1a1a3e]"></div>

                  {/* Content Card */}
                  <div
                    className={`relative bg-linear-to-br from-[#1a1a3e] to-[#262654] border border-white/10 rounded-2xl p-6 sm:p-8 hover:border-[#9333EA]/50 transition-all duration-300 transform hover:scale-[1.02] ${
                      isEven ? "lg:mr-8" : "lg:ml-8"
                    }`}
                  >
                    {/* Phase Number */}
                    <div className="absolute -top-4 -left-4 lg:static lg:inline-block">
                      <div
                        className={`bg-linear-to-r ${phase.gradient} text-white w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl shadow-xl`}
                      >
                        {phase.number}
                      </div>
                    </div>

                    {/* Header */}
                    <div className="flex items-start justify-between gap-4 mb-4 ml-14 lg:ml-0">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Icon
                            className={`w-6 h-6 text-transparent bg-linear-to-r ${phase.gradient} bg-clip-text`}
                          />
                          <h3 className="text-2xl font-bold text-white">
                            {phase.title}
                          </h3>
                        </div>
                        <p className="text-white/70">{phase.description}</p>
                      </div>
                      <div
                        className={`bg-linear-to-r ${phase.gradient} text-white px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap`}
                      >
                        {phase.duration}
                      </div>
                    </div>

                    {/* Activities */}
                    <div className="space-y-2 ml-14 lg:ml-0">
                      {phase.activities.map((activity, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                          <span className="text-white/80 text-sm">
                            {activity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA Footer */}
        <div className="mt-16 text-center">
          <div className="bg-linear-to-r from-[#9333EA]/20 to-[#06B6D4]/20 border border-[#9333EA]/30 rounded-2xl p-8 max-w-3xl mx-auto">
            <h3 className="text-2xl font-bold text-white mb-4">
              Ready to Get Started?
            </h3>
            <p className="text-white/70 mb-6">
              Book a free consultation and we'll walk you through our process in
              detail
            </p>
            <a
              href="/book-consultation"
              className="inline-flex items-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold text-lg hover:scale-105 transition-transform duration-300 shadow-2xl shadow-[#9333EA]/30"
            >
              <Calendar className="w-5 h-5" />
              Book Free Consultation
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
