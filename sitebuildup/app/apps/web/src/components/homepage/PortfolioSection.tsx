// @ts-nocheck
"use client";
import {
  ArrowRight,
  TrendingUp,
  Users,
  DollarSign,
  Clock,
  ExternalLink,
} from "lucide-react";

export default function PortfolioSection() {
  const caseStudies = [
    {
      title: "Urban Fashion E-commerce",
      industry: "Fashion & Retail",
      image:
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop",
      challenge:
        "Outdated website with poor mobile experience and low conversion rates",
      solution:
        "Custom Shopify e-commerce platform with AI-powered product recommendations",
      results: [
        { metric: "+340%", label: "Sales Increase", icon: TrendingUp },
        { metric: "50K+", label: "Monthly Visitors", icon: Users },
        { metric: "£850K", label: "Annual Revenue", icon: DollarSign },
        { metric: "4 weeks", label: "Launch Time", icon: Clock },
      ],
      testimonial:
        "SiteBuildUp transformed our business completely. Sales quadrupled!",
      tags: ["E-commerce", "Shopify", "Mobile App", "SEO"],
    },
    {
      title: "HealthTrack Medical App",
      industry: "Healthcare & Wellness",
      image:
        "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=600&fit=crop",
      challenge:
        "Needed HIPAA-compliant mobile app for patient health monitoring",
      solution:
        "Native iOS & Android app with secure cloud infrastructure and real-time sync",
      results: [
        { metric: "50K+", label: "Active Users", icon: Users },
        { metric: "£500K", label: "Funding Secured", icon: DollarSign },
        { metric: "4.8★", label: "App Store Rating", icon: TrendingUp },
        { metric: "12 weeks", label: "Development", icon: Clock },
      ],
      testimonial:
        "World-class development team. The app exceeded all our expectations.",
      tags: ["Mobile App", "Healthcare", "Cloud", "Security"],
    },
    {
      title: "Prime Properties Platform",
      industry: "Real Estate",
      image:
        "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&h=600&fit=crop",
      challenge:
        "Low lead generation and poor SEO visibility for property listings",
      solution:
        "Custom CMS with advanced search, virtual tours, and comprehensive SEO strategy",
      results: [
        { metric: "+280%", label: "Lead Increase", icon: TrendingUp },
        { metric: "15K+", label: "Monthly Leads", icon: Users },
        { metric: "£1.2M", label: "Commission Value", icon: DollarSign },
        { metric: "6 weeks", label: "Launch Time", icon: Clock },
      ],
      testimonial:
        "ROI was incredible. Leads tripled within the first 3 months.",
      tags: ["Web Development", "SEO", "CMS", "Virtual Tours"],
    },
    {
      title: "LogiFlow Automation System",
      industry: "Logistics & Operations",
      image:
        "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&h=600&fit=crop",
      challenge: "Manual processes causing delays and high operational costs",
      solution:
        "AI-powered automation platform with real-time tracking and analytics",
      results: [
        { metric: "60%", label: "Cost Reduction", icon: DollarSign },
        { metric: "40hrs", label: "Saved Per Week", icon: Clock },
        { metric: "99.5%", label: "Accuracy Rate", icon: TrendingUp },
        { metric: "8 weeks", label: "Implementation", icon: Clock },
      ],
      testimonial:
        "The AI automation saved us 40+ hours per week. Game changer!",
      tags: ["AI Automation", "Business Intelligence", "API Integration"],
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
            <TrendingUp className="w-4 h-4 text-[#06B6D4]" />
            <span className="text-[#06B6D4] font-semibold text-sm">
              Real Results, Real Impact
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Success{" "}
            <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent">
              Stories
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-white/70 max-w-3xl mx-auto">
            See how we've helped businesses like yours achieve extraordinary
            results
          </p>
        </div>

        {/* Case Studies Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {caseStudies.map((study, index) => (
            <div
              key={index}
              className="group bg-linear-to-br from-[#1a1a3e] to-[#262654] border border-white/10 rounded-2xl overflow-hidden hover:border-[#9333EA]/50 transition-all duration-300 transform hover:scale-[1.02]"
            >
              {/* Image */}
              <div className="relative h-64 overflow-hidden">
                <img
                  src={study.image}
                  alt={study.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#1a1a3e] to-transparent"></div>
                <div className="absolute top-4 left-4">
                  <span className="bg-[#9333EA] text-white px-3 py-1 rounded-full text-xs font-bold">
                    {study.industry}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 sm:p-8">
                <h3 className="text-2xl font-bold text-white mb-3">
                  {study.title}
                </h3>

                <div className="space-y-3 mb-6">
                  <div>
                    <span className="text-[#9333EA] font-semibold text-sm">
                      Challenge:
                    </span>
                    <p className="text-white/70 text-sm">{study.challenge}</p>
                  </div>
                  <div>
                    <span className="text-[#06B6D4] font-semibold text-sm">
                      Solution:
                    </span>
                    <p className="text-white/70 text-sm">{study.solution}</p>
                  </div>
                </div>

                {/* Results Grid */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {study.results.map((result, idx) => (
                    <div
                      key={idx}
                      className="bg-white/5 border border-white/10 rounded-xl p-4 text-center"
                    >
                      <result.icon className="w-5 h-5 text-[#06B6D4] mx-auto mb-2" />
                      <div className="text-2xl font-black text-white mb-1">
                        {result.metric}
                      </div>
                      <div className="text-white/60 text-xs">
                        {result.label}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Testimonial */}
                <div className="bg-linear-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-xl p-4 mb-4">
                  <p className="text-white/90 text-sm italic">
                    "{study.testimonial}"
                  </p>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {study.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="bg-white/10 text-white/70 px-3 py-1 rounded-full text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* CTA */}
                <a
                  href="/portfolio"
                  className="inline-flex items-center gap-2 text-[#9333EA] font-bold hover:text-[#06B6D4] transition-colors"
                >
                  View Full Case Study
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* CTA Footer */}
        <div className="text-center">
          <p className="text-white/60 mb-6">
            Want results like these for your business?
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold text-lg hover:scale-105 transition-transform duration-300 shadow-2xl shadow-[#9333EA]/30"
          >
            Get Your Free Strategy Session
            <ArrowRight className="w-5 h-5" />
          </a>
        </div>
      </div>
    </section>
  );
}
