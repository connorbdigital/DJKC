// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import {
  TrendingUp,
  Brain,
  Globe,
  Smartphone,
  Shield,
  ArrowRight,
  BarChart3,
  Users,
  Zap,
} from "lucide-react";

export default function MarketInsights() {
  const [counters, setCounters] = useState({
    aiGrowth: 0,
    devices: 0,
    pwaMarket: 0,
    securityIncrease: 0,
    digitalTransformation: 0,
    cloudAdoption: 0,
  });

  // Animate counters on mount
  useEffect(() => {
    const targets = {
      aiGrowth: 230,
      devices: 1.4,
      pwaMarket: 10.4,
      securityIncrease: 45,
      digitalTransformation: 70,
      cloudAdoption: 85,
    };

    const animateCounters = () => {
      const duration = 2500;
      const steps = 60;
      const increment = duration / steps;

      let step = 0;
      const timer = setInterval(() => {
        step++;
        const progress = step / steps;

        setCounters({
          aiGrowth: Math.floor(targets.aiGrowth * progress),
          devices: parseFloat((targets.devices * progress).toFixed(1)),
          pwaMarket: parseFloat((targets.pwaMarket * progress).toFixed(1)),
          securityIncrease: Math.floor(targets.securityIncrease * progress),
          digitalTransformation: Math.floor(
            targets.digitalTransformation * progress,
          ),
          cloudAdoption: Math.floor(targets.cloudAdoption * progress),
        });

        if (step >= steps) {
          clearInterval(timer);
          setCounters(targets);
        }
      }, increment);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          animateCounters();
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );

    const element = document.getElementById("market-insights");
    if (element) observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const insights = [
    {
      title: "AI Integration Surge",
      value: `+${counters.aiGrowth}%`,
      description: "Businesses implementing AI solutions in 2026",
      detail:
        "AI adoption has accelerated dramatically, with machine learning and automation now standard business tools across all sectors.",
      icon: Brain,
      color: "from-[#9333EA] to-[#4F46E5]",
      trend: "+230%",
    },
    {
      title: "5G Device Deployment",
      value: `${counters.devices}B`,
      description: "Devices connected to 5G networks in 2026",
      detail:
        "5G connectivity is revolutionising mobile experiences with ultra-low latency and enhanced capabilities.",
      icon: Globe,
      color: "from-[#4F46E5] to-[#06B6D4]",
      trend: "1.4B devices",
    },
    {
      title: "PWA Market Growth",
      value: `£${counters.pwaMarket}B`,
      description: "Progressive Web Apps market value by 2028",
      detail:
        "PWAs are bridging the gap between web and mobile, offering app-like experiences without app store dependencies.",
      icon: Smartphone,
      color: "from-[#06B6D4] to-[#8B5CF6]",
      trend: "£10.4B",
    },
    {
      title: "Cybersecurity Investment",
      value: `+${counters.securityIncrease}%`,
      description: "Increase in security spending in 2026",
      detail:
        "Cybersecurity has become a top priority with increased investment in threat detection and prevention.",
      icon: Shield,
      color: "from-[#8B5CF6] to-[#EC4899]",
      trend: "+45%",
    },
    {
      title: "Digital Transformation",
      value: `${counters.digitalTransformation}%`,
      description: "Businesses prioritising digital initiatives in 2026",
      detail:
        "Despite economic pressures, companies continue investing in digital transformation for competitive advantage.",
      icon: BarChart3,
      color: "from-[#EC4899] to-[#F59E0B]",
      trend: "70%",
    },
    {
      title: "Cloud Adoption",
      value: `${counters.cloudAdoption}%`,
      description: "Enterprises using cloud-native solutions in 2026",
      detail:
        "Cloud-first strategies have become standard, with multi-cloud and hybrid approaches leading adoption.",
      icon: Users,
      color: "from-[#F59E0B] to-[#EF4444]",
      trend: "85%",
    },
  ];

  // Filter out insights with zero or null values for display
  const activeInsights = insights
    .filter((insight) => {
      // Extract numeric value from insight.value
      const numericValue = parseFloat(insight.value.replace(/[^\d.]/g, ""));
      return numericValue > 0 && !isNaN(numericValue);
    })
    .slice(0, 4); // Show only top 4 trends

  return (
    <section
      id="market-insights"
      className="py-12 sm:py-20 px-4 sm:px-6 relative overflow-hidden"
    >
      {/* Background decoration */}
      <div className="absolute inset-0 bg-linear-to-br from-[#9333EA]/5 to-[#4F46E5]/5 pointer-events-none" />
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-[#4F46E5]/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-[#9333EA]/10 rounded-full blur-3xl pointer-events-none animate-pulse delay-1000" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
            <TrendingUp className="w-4 h-4 text-[#9333EA] mr-2 animate-pulse" />
            <span className="text-sm text-white/90 font-medium">
              2025-2026 Technology Market Insights
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-white mb-4 sm:mb-6">
            Market{" "}
            <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Intelligence
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-white/80 max-w-3xl mx-auto mb-6 sm:mb-8 px-4">
            Real-time data and insights driving digital innovation across
            industries. Stay ahead with the latest technology trends shaping the
            future.
          </p>
        </div>

        {/* Insights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-12">
          {activeInsights.map((insight, index) => (
            <div
              key={index}
              className="group backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all duration-500 transform hover:scale-105 hover:border-white/30"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              {/* Icon and Trend */}
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`w-14 h-14 bg-linear-to-r ${insight.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg`}
                >
                  <insight.icon size={28} className="text-white" />
                </div>
                <div className="flex items-center space-x-1">
                  <TrendingUp size={16} className="text-green-400" />
                  <span className="text-green-400 text-sm font-semibold">
                    {insight.trend}
                  </span>
                </div>
              </div>

              {/* Value */}
              <div className="mb-3">
                <div className="text-3xl sm:text-4xl font-bold text-white mb-1 group-hover:text-transparent group-hover:bg-linear-to-r group-hover:from-[#9333EA] group-hover:to-[#4F46E5] group-hover:bg-clip-text transition-all duration-300">
                  {insight.value}
                </div>
                <div className="text-white/80 font-semibold text-sm mb-2">
                  {insight.title}
                </div>
                <div className="text-white/60 text-xs mb-3 leading-relaxed">
                  {insight.description}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-linear-to-r ${insight.color} rounded-full transition-all duration-1000 ease-out`}
                    style={{
                      width: `${(() => {
                        switch (index) {
                          case 0:
                            return Math.min(
                              100,
                              (counters.aiGrowth / 230) * 100,
                            );
                          case 1:
                            return Math.min(
                              100,
                              (counters.devices / 1.4) * 100,
                            );
                          case 2:
                            return Math.min(
                              100,
                              (counters.pwaMarket / 10.4) * 100,
                            );
                          case 3:
                            return Math.min(
                              100,
                              (counters.securityIncrease / 45) * 100,
                            );
                          case 4:
                            return Math.min(
                              100,
                              (counters.digitalTransformation / 70) * 100,
                            );
                          case 5:
                            return Math.min(
                              100,
                              (counters.cloudAdoption / 85) * 100,
                            );
                          default:
                            return 0;
                        }
                      })()}%`,
                      animationDelay: `${index * 200}ms`,
                    }}
                  ></div>
                </div>
              </div>

              {/* Detail */}
              <p className="text-white/70 text-xs leading-relaxed">
                {insight.detail}
              </p>

              {/* Hover Gradient Overlay */}
              <div
                className={`absolute inset-0 bg-linear-to-r ${insight.color} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300 pointer-events-none`}
              ></div>
            </div>
          ))}
        </div>

        {/* Key Trends Summary */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-white mb-4">
              Key Technology Trends 2025-2026
            </h3>
            <p className="text-white/80">
              These insights shape our development approach and service
              offerings to deliver cutting-edge solutions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center mt-1">
                  <span className="text-white text-xs font-bold">1</span>
                </div>
                <div>
                  <h4 className="text-white font-semibold text-sm">
                    AI-First Development
                  </h4>
                  <p className="text-white/70 text-xs leading-relaxed">
                    Integration of AI capabilities in all new projects
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-linear-to-r from-[#4F46E5] to-[#06B6D4] rounded-full flex items-center justify-center mt-1">
                  <span className="text-white text-xs font-bold">2</span>
                </div>
                <div>
                  <h4 className="text-white font-semibold text-sm">
                    Mobile-First Strategy
                  </h4>
                  <p className="text-white/70 text-xs leading-relaxed">
                    Progressive Web Apps and cross-platform solutions
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-linear-to-r from-[#06B6D4] to-[#8B5CF6] rounded-full flex items-center justify-center mt-1">
                  <span className="text-white text-xs font-bold">3</span>
                </div>
                <div>
                  <h4 className="text-white font-semibold text-sm">
                    Security by Design
                  </h4>
                  <p className="text-white/70 text-xs leading-relaxed">
                    Built-in security measures from project inception
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-linear-to-r from-[#8B5CF6] to-[#EC4899] rounded-full flex items-center justify-center mt-1">
                  <span className="text-white text-xs font-bold">4</span>
                </div>
                <div>
                  <h4 className="text-white font-semibold text-sm">
                    Cloud-Native Architecture
                  </h4>
                  <p className="text-white/70 text-xs leading-relaxed">
                    Scalable, resilient cloud-first solutions
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-linear-to-r from-[#EC4899] to-[#F59E0B] rounded-full flex items-center justify-center mt-1">
                  <span className="text-white text-xs font-bold">5</span>
                </div>
                <div>
                  <h4 className="text-white font-semibold text-sm">
                    Performance Optimisation
                  </h4>
                  <p className="text-white/70 text-xs leading-relaxed">
                    5G-ready applications with enhanced speed
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-linear-to-r from-[#F59E0B] to-[#EF4444] rounded-full flex items-center justify-center mt-1">
                  <span className="text-white text-xs font-bold">6</span>
                </div>
                <div>
                  <h4 className="text-white font-semibold text-sm">
                    User Experience Focus
                  </h4>
                  <p className="text-white/70 text-xs leading-relaxed">
                    Data-driven UX design and conversion optimisation
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mt-8">
            <a
              href="/services"
              className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300 transform hover:scale-105 shadow-lg shadow-[#9333EA]/25"
            >
              <Zap size={20} />
              <span>Explore Our Services</span>
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
