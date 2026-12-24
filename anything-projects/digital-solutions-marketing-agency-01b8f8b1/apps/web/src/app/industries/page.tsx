// @ts-nocheck
"use client";
import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  Utensils,
  Heart,
  ShoppingBag,
  Scale,
  GraduationCap,
  Building2,
  Hammer,
  Car,
  Plane,
  Dog,
  Dumbbell,
  Home,
  ArrowRight,
  CheckCircle,
  Star,
} from "lucide-react";

const INDUSTRIES = [
  {
    id: "hospitality",
    icon: Utensils,
    title: "Restaurants & Hospitality",
    color: "from-[#F59E0B] to-[#EF4444]",
    desc: "Booking systems, digital menus, table management, and online ordering that fills seats and boosts covers.",
    services: [
      "Online Booking System",
      "Digital Menu & QR Codes",
      "Customer Loyalty App",
      "Review Management",
      "Website Design",
    ],
    results: [
      "+300% online bookings",
      "Avg 45% revenue increase",
      "90% reduction in no-shows",
    ],
    caseStudy: {
      metric: "+300%",
      label: "Revenue Growth",
      client: "London Restaurant",
    },
  },
  {
    id: "healthcare",
    icon: Heart,
    title: "Healthcare & Dental",
    color: "from-[#10B981] to-[#06B6D4]",
    desc: "Patient portals, appointment booking, and NHS-compliant digital solutions for practices and clinics.",
    services: [
      "Patient Booking Portal",
      "CRM for Patient Management",
      "Automated Reminders",
      "Before/After Gallery",
      "Local SEO",
    ],
    results: [
      "#1 Google rankings",
      "150+ monthly new patients",
      "92% online booking rate",
    ],
    caseStudy: {
      metric: "£30k",
      label: "Monthly Revenue",
      client: "Glasgow Dental Practice",
    },
  },
  {
    id: "ecommerce",
    icon: ShoppingBag,
    title: "Retail & E-Commerce",
    color: "from-[#9333EA] to-[#4F46E5]",
    desc: "Custom online stores, inventory management, and marketing automation to compete with the big players.",
    services: [
      "Custom Online Store",
      "Inventory Management",
      "Email Marketing",
      "Amazon Integration",
      "Payment Processing",
    ],
    results: [
      "£250k+ annual sales",
      "4.2% conversion rate",
      "£25k saved in fees",
    ],
    caseStudy: {
      metric: "£250k",
      label: "Annual Sales",
      client: "Birmingham Retailer",
    },
  },
  {
    id: "legal",
    icon: Scale,
    title: "Legal & Professional Services",
    color: "from-[#4F46E5] to-[#06B6D4]",
    desc: "Lead-generating websites, AI chatbots for intake, and client portals that win cases before the first meeting.",
    services: [
      "Lead Generation Website",
      "AI Client Intake Chatbot",
      "Case Management Portal",
      "Document Automation",
      "SEO for Legal Terms",
    ],
    results: [
      "+180% lead capture",
      "30 hrs/week saved",
      "£1,800/month cost savings",
    ],
    caseStudy: {
      metric: "+180%",
      label: "Lead Increase",
      client: "Leeds Law Firm",
    },
  },
  {
    id: "education",
    icon: GraduationCap,
    title: "Education & Training",
    color: "from-[#06B6D4] to-[#9333EA]",
    desc: "E-learning platforms, student portals, course management, and automated enrollment systems.",
    services: [
      "E-Learning Platform",
      "Student Portal",
      "Course Builder",
      "Certification System",
      "Payment Integration",
    ],
    results: [
      "10x more enrollments",
      "90% reduction in admin",
      "24/7 course access",
    ],
    caseStudy: {
      metric: "10x",
      label: "Enrollment Growth",
      client: "Online Training Provider",
    },
  },
  {
    id: "construction",
    icon: Hammer,
    title: "Construction & Trades",
    color: "from-[#EF4444] to-[#F59E0B]",
    desc: "Project management tools, quote calculators, and lead-generating websites for builders and tradespeople.",
    services: [
      "Quote Calculator Tool",
      "Project Management App",
      "Lead Generation SEO",
      "Client Portal",
      "Invoice Automation",
    ],
    results: [
      "+200% website leads",
      "50% faster quoting",
      "Fully paperless workflow",
    ],
    caseStudy: {
      metric: "+200%",
      label: "Online Leads",
      client: "Manchester Builder",
    },
  },
  {
    id: "fitness",
    icon: Dumbbell,
    title: "Fitness & Wellness",
    color: "from-[#10B981] to-[#9333EA]",
    desc: "Class booking apps, membership management, and workout tracking platforms for gyms and studios.",
    services: [
      "Class Booking App",
      "Membership Management",
      "Workout Tracking",
      "Push Notifications",
      "In-App Payments",
    ],
    results: [
      "10,000+ app downloads",
      "85% class attendance",
      "£50k in-app revenue",
    ],
    caseStudy: {
      metric: "10k+",
      label: "App Downloads",
      client: "Manchester Gym Chain",
    },
  },
  {
    id: "property",
    icon: Home,
    title: "Property & Real Estate",
    color: "from-[#4F46E5] to-[#EC4899]",
    desc: "Property listing platforms, virtual tour integration, and CRM systems for agents and developers.",
    services: [
      "Property Listing Platform",
      "Virtual Tour Integration",
      "Agent CRM",
      "Lead Qualification",
      "Automated Valuations",
    ],
    results: [
      "3x more viewings",
      "60% faster sales",
      "40% lower marketing costs",
    ],
    caseStudy: {
      metric: "3x",
      label: "More Viewings",
      client: "London Property Agent",
    },
  },
  {
    id: "startup",
    icon: Building2,
    title: "Startups & SaaS",
    color: "from-[#8B5CF6] to-[#EC4899]",
    desc: "MVPs built fast, SaaS platforms with subscription billing, and investor-ready demos.",
    services: [
      "MVP Development",
      "SaaS Platform",
      "Stripe Subscriptions",
      "Admin Dashboard",
      "Investor Demo",
    ],
    results: ["£500k funding raised", "£50k MRR achieved", "8 weeks to launch"],
    caseStudy: {
      metric: "£500k",
      label: "Funding Raised",
      client: "Bristol SaaS Startup",
    },
  },
];

export default function IndustriesPage() {
  const [selected, setSelected] = useState(null);
  const active = selected ? INDUSTRIES.find((i) => i.id === selected) : null;

  return (
    <div className="min-h-screen bg-[#070714]">
      <Header />
      <main className="pt-24">
        {/* Hero */}
        <section className="py-20 px-4 text-center relative">
          <div className="absolute inset-0 bg-linear-to-b from-[#9333EA]/10 to-transparent pointer-events-none" />
          <div className="max-w-4xl mx-auto relative">
            <div className="inline-flex items-center gap-2 bg-[#9333EA]/20 border border-[#9333EA]/30 rounded-full px-4 py-2 mb-6">
              <Building2 size={16} className="text-[#9333EA]" />
              <span className="text-white/80 text-sm font-medium">
                Industry expertise
              </span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
              We speak your
              <br />
              <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent">
                industry's language
              </span>
            </h1>
            <p className="text-white/60 text-xl max-w-2xl mx-auto leading-relaxed">
              We've built solutions for 15+ industries. Click yours to see
              exactly how we can help.
            </p>
          </div>
        </section>

        {/* Industry grid */}
        <section className="px-4 pb-8">
          <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {INDUSTRIES.map((ind) => {
              const Icon = ind.icon;
              const isActive = selected === ind.id;
              return (
                <button
                  key={ind.id}
                  onClick={() => setSelected(isActive ? null : ind.id)}
                  className={`text-left p-6 rounded-2xl border transition-all ${
                    isActive
                      ? "border-[#9333EA] bg-[#9333EA]/10 scale-[1.02]"
                      : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8"
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl bg-linear-to-br ${ind.color} flex items-center justify-center mb-4`}
                  >
                    <Icon size={24} className="text-white" />
                  </div>
                  <h3 className="text-white font-black text-xl mb-2">
                    {ind.title}
                  </h3>
                  <p className="text-white/60 text-sm leading-relaxed mb-4">
                    {ind.desc}
                  </p>
                  <div className="flex items-center gap-1 text-[#9333EA] text-sm font-semibold">
                    <span>{isActive ? "Close" : "See how we help"}</span>
                    <ArrowRight
                      size={14}
                      className={`transition-transform ${isActive ? "rotate-90" : ""}`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Expanded industry detail */}
        {active && (
          <section className="px-4 py-8">
            <div className="max-w-7xl mx-auto">
              <div
                className={`bg-linear-to-br from-white/5 to-white/3 border border-[#9333EA]/30 rounded-3xl p-8 md:p-12`}
              >
                <div className="grid md:grid-cols-2 gap-12">
                  <div>
                    <h2 className="text-3xl font-black text-white mb-4">
                      {active.title}
                    </h2>
                    <p className="text-white/70 text-lg mb-8 leading-relaxed">
                      {active.desc}
                    </p>
                    <h3 className="text-white font-bold text-lg mb-4">
                      What we build for you:
                    </h3>
                    <ul className="space-y-3">
                      {active.services.map((s) => (
                        <li
                          key={s}
                          className="flex items-center gap-3 text-white/80"
                        >
                          <CheckCircle
                            size={16}
                            className="text-green-400 shrink-0"
                          />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-white font-bold text-lg mb-4">
                        Typical results:
                      </h3>
                      <div className="space-y-3">
                        {active.results.map((r) => (
                          <div
                            key={r}
                            className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3"
                          >
                            <Star
                              size={16}
                              className="text-green-400 shrink-0"
                            />
                            <span className="text-green-300 font-semibold text-sm">
                              {r}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="bg-linear-to-br from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-2xl p-6">
                      <p className="text-white/60 text-sm mb-2">
                        Real client result:
                      </p>
                      <div className="text-5xl font-black text-white mb-1">
                        {active.caseStudy.metric}
                      </div>
                      <div className="text-white/60 mb-1">
                        {active.caseStudy.label}
                      </div>
                      <div className="text-[#9333EA] text-sm font-medium">
                        {active.caseStudy.client}
                      </div>
                    </div>
                    <a
                      href="/book-consultation"
                      className="flex items-center justify-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-4 rounded-xl font-bold w-full hover:opacity-90 transition-opacity"
                    >
                      Get {active.title} Solution <ArrowRight size={18} />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Global CTA */}
        <section className="py-20 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-4xl font-black text-white mb-4">
              Don't see your industry?
            </h2>
            <p className="text-white/60 text-lg mb-8">
              We've likely worked in it. Book a free call and we'll show you
              relevant case studies.
            </p>
            <a
              href="/book-consultation"
              className="inline-flex items-center gap-3 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-opacity"
            >
              Book Free Consultation <ArrowRight size={20} />
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
