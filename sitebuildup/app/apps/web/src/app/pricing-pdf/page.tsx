// @ts-nocheck
"use client";

import { useState } from "react";
import {
  Globe,
  Smartphone,
  Bot,
  TrendingUp,
  ShoppingCart,
  Zap,
  CheckCircle,
  Star,
  Phone,
  Mail,
  ArrowRight,
  Download,
  Shield,
  Award,
  Clock,
  Users,
  Settings,
} from "lucide-react";

const COMPANY = {
  name: "SiteBuildUp",
  tagline: "Digital Solutions That Drive Real Results",
  phone: "+44 7842 630368",
  email: "hello@sitebuildup.co.uk",
  website: "sitebuildup.co.uk",
  year: 2026,
};

const PACKAGES = [
  {
    icon: Globe,
    title: "Website Design",
    color: "#4F46E5",
    gradient: "linear-gradient(135deg, #4F46E5, #06B6D4)",
    tiers: [
      {
        name: "Starter",
        price: "£995",
        note: "one-time",
        features: [
          "Up to 5 pages",
          "Mobile responsive",
          "Basic SEO setup",
          "Contact form",
          "Stock images",
        ],
      },
      {
        name: "Business",
        price: "£1,995",
        note: "one-time",
        popular: true,
        features: [
          "Up to 10 pages",
          "Premium custom layout",
          "SEO & keyword research",
          "Blog setup",
          "Analytics integration",
          "1 month support",
        ],
      },
      {
        name: "E-Commerce",
        price: "£2,495",
        note: "one-time",
        features: [
          "Shopify / WooCommerce",
          "100 product uploads",
          "Payment gateway",
          "Shipping config",
          "Conversion design",
          "1 month support",
        ],
      },
      {
        name: "Custom Build",
        price: "From £4,995",
        note: "",
        features: [
          "Bespoke UX/UI",
          "500+ product store",
          "API integrations",
          "Subscriptions/memberships",
          "Custom features",
        ],
      },
    ],
  },
  {
    icon: Smartphone,
    title: "Mobile Apps",
    color: "#9333EA",
    gradient: "linear-gradient(135deg, #9333EA, #4F46E5)",
    tiers: [
      {
        name: "MVP App",
        price: "From £3,995",
        note: "",
        features: [
          "iOS + Android",
          "Core features only",
          "Basic UI/UX",
          "App store submission",
          "1 month support",
        ],
      },
      {
        name: "Growth App",
        price: "From £6,995",
        note: "",
        popular: true,
        features: [
          "iOS + Android",
          "Advanced features",
          "Custom UI/UX",
          "Push notifications",
          "Analytics",
          "3 months support",
        ],
      },
      {
        name: "Enterprise App",
        price: "From £12,995",
        note: "",
        features: [
          "Full bespoke build",
          "Backend + API",
          "Advanced integrations",
          "Security audit",
          "Dedicated support",
        ],
      },
    ],
  },
  {
    icon: Bot,
    title: "AI Automation",
    color: "#06B6D4",
    gradient: "linear-gradient(135deg, #06B6D4, #9333EA)",
    tiers: [
      {
        name: "Starter AI",
        price: "£1,495",
        note: "one-time",
        features: [
          "AI chatbot setup",
          "Lead capture",
          "FAQ automation",
          "Email integration",
          "30-day support",
        ],
      },
      {
        name: "Business AI",
        price: "£2,995",
        note: "one-time",
        popular: true,
        features: [
          "Custom-trained chatbot",
          "CRM integration",
          "Workflow automation",
          "Analytics dashboard",
          "60-day support",
        ],
      },
      {
        name: "Full Automation",
        price: "From £4,995",
        note: "",
        features: [
          "End-to-end automation",
          "Multi-platform AI",
          "Custom AI models",
          "Dedicated system",
          "Ongoing support",
        ],
      },
    ],
  },
  {
    icon: TrendingUp,
    title: "SEO & Marketing",
    color: "#10B981",
    gradient: "linear-gradient(135deg, #10B981, #06B6D4)",
    tiers: [
      {
        name: "Local SEO",
        price: "£499/mo",
        note: "monthly",
        features: [
          "Local keyword targeting",
          "Google Business setup",
          "Monthly reporting",
          "On-page SEO",
          "Citation building",
        ],
      },
      {
        name: "Growth SEO",
        price: "£849/mo",
        note: "monthly",
        popular: true,
        features: [
          "Comprehensive SEO",
          "Content strategy",
          "Link building",
          "Competitor analysis",
          "Weekly reporting",
        ],
      },
      {
        name: "Enterprise SEO",
        price: "£1,495/mo",
        note: "monthly",
        features: [
          "Full SEO management",
          "Content creation",
          "PR & outreach",
          "Technical audits",
          "Dedicated manager",
        ],
      },
    ],
  },
  {
    icon: Settings,
    title: "Workflow Automation",
    color: "#10B981",
    gradient: "linear-gradient(135deg, #10B981, #06B6D4)",
    tiers: [
      {
        name: "Starter",
        price: "£997",
        note: "one-time",
        features: [
          "3 automated workflows",
          "Zapier / Make setup",
          "CRM integration",
          "Documentation included",
          "2 week delivery",
        ],
      },
      {
        name: "Business",
        price: "£2,497",
        note: "one-time",
        popular: true,
        features: [
          "10 automated workflows",
          "Multi-app integrations",
          "Custom triggers & logic",
          "Reporting dashboard",
          "Team training session",
          "3–4 week delivery",
        ],
      },
      {
        name: "Enterprise",
        price: "£5,997",
        note: "one-time",
        features: [
          "Unlimited workflows",
          "Custom API integrations",
          "AI-powered decision logic",
          "Dedicated automation manager",
          "Ongoing monitoring",
          "6–8 week delivery",
        ],
      },
    ],
  },
];

const ADD_ONS = [
  {
    name: "AI Chatbot Integration",
    price: "From £495",
    desc: "Custom-trained for your business",
  },
  {
    name: "Booking System",
    price: "£495 – £1,495",
    desc: "Appointments, payments & reminders",
  },
  { name: "CRM Setup", price: "From £695", desc: "HubSpot, Zoho or custom" },
  {
    name: "Automation Workflows",
    price: "From £395",
    desc: "Zapier, Make or custom API",
  },
  {
    name: "Logo & Branding",
    price: "From £295",
    desc: "Full brand identity package",
  },
  {
    name: "Content Writing",
    price: "From £195/page",
    desc: "SEO-optimised copywriting",
  },
  {
    name: "Social Media Management",
    price: "From £399/mo",
    desc: "Posts, engagement & ads",
  },
  {
    name: "Google Ads Management",
    price: "From £299/mo",
    desc: "PPC campaigns + optimisation",
  },
];

const BUNDLES = [
  {
    name: "Startup Bundle",
    discount: "Save 10%",
    includes: ["Starter Website", "Local SEO (3 months)", "Logo & Branding"],
    price: "£1,789",
    was: "£1,987",
    color: "#4F46E5",
  },
  {
    name: "Growth Bundle",
    discount: "Save 15%",
    popular: true,
    includes: [
      "Business Website",
      "Starter AI Chatbot",
      "Growth SEO (3 months)",
      "CRM Setup",
    ],
    price: "£5,249",
    was: "£6,176",
    color: "#9333EA",
  },
  {
    name: "Enterprise Bundle",
    discount: "Save 20%",
    includes: [
      "Custom Website Build",
      "Enterprise Mobile App",
      "Full AI Automation",
      "Enterprise SEO (6 months)",
    ],
    price: "£19,196",
    was: "£23,985",
    color: "#06B6D4",
  },
];

/* Facts only — the 300% ROI / 150+ clients / 98% / 5-star strip that stood
   here was invented. Same four numbers as METRICS in data/business.ts. */
const STATS = [
  { value: "2019", label: "Founded" },
  { value: "13", label: "Services" },
  { value: "33", label: "Published prices" },
  { value: "£795", label: "Websites from" },
];

export default function PricingBrochure() {
  return (
    <div className="bg-white min-h-screen font-sans">
      {/* ─── PRINT BUTTON ─── */}
      <div className="print:hidden sticky top-0 z-50 bg-white border-b border-gray-100 shadow-xs px-6 py-3 flex items-center justify-between">
        <span className="text-sm text-gray-500 font-medium">
          SiteBuildUp · 2026 Services &amp; Pricing Ebook
        </span>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-5 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition"
        >
          <Download className="w-4 h-4" />
          Save as PDF / Print
        </button>
      </div>

      {/* ─── COVER PAGE ─── */}
      <div
        className="relative min-h-screen flex flex-col items-center justify-center text-white text-center px-8 py-24 overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, #070714 0%, #1a0533 50%, #0c1a3a 100%)",
        }}
      >
        {/* Background orbs */}
        <div
          className="absolute top-20 left-20 w-96 h-96 rounded-full opacity-20"
          style={{
            background: "radial-gradient(circle, #9333EA, transparent)",
          }}
        />
        <div
          className="absolute bottom-20 right-20 w-96 h-96 rounded-full opacity-20"
          style={{
            background: "radial-gradient(circle, #4F46E5, transparent)",
          }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-10"
          style={{
            background: "radial-gradient(circle, #06B6D4, transparent)",
          }}
        />

        <div className="relative z-10 max-w-3xl mx-auto">
          {/* Logo badge */}
          <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-6 py-3 mb-10">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #9333EA, #4F46E5)",
              }}
            >
              <Zap className="w-4 h-4 text-white" fill="white" />
            </div>
            <span className="font-bold text-lg tracking-tight">
              Site<span className="text-[#C084FC]">Build</span>Up
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
            Services &<br />
            <span
              style={{
                background: "linear-gradient(90deg, #C084FC, #818CF8, #22D3EE)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Pricing Ebook
            </span>
          </h1>

          <p className="text-xl text-white/70 mb-4 max-w-xl mx-auto">
            Enterprise-grade digital solutions for ambitious UK businesses.
          </p>
          <p className="text-sm text-white/40 mb-12 uppercase tracking-widest">
            2026 Edition · All prices in GBP · sitebuildup.co.uk
          </p>

          {/* Stats row */}
          <div className="grid grid-cols-4 gap-4 mb-12">
            {STATS.map((s) => (
              <div
                key={s.label}
                className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-5"
              >
                <div className="text-3xl font-black text-white mb-1">
                  {s.value}
                </div>
                <div className="text-xs text-white/50 uppercase tracking-wide">
                  {s.label}
                </div>
              </div>
            ))}
          </div>

          {/* Contact strip */}
          <div className="flex flex-wrap justify-center gap-6 text-sm text-white/60">
            <span className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#C084FC]" />
              {COMPANY.phone}
            </span>
            <span className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#818CF8]" />
              {COMPANY.email}
            </span>
            <span className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#22D3EE]" />
              {COMPANY.website}
            </span>
          </div>
        </div>
      </div>

      {/* ─── INTRO / WHY US ─── */}
      <div className="bg-gray-50 px-8 py-20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-[#9333EA] font-semibold uppercase tracking-widest text-sm mb-3">
              Why SiteBuildUp?
            </p>
            <h2 className="text-4xl font-black text-gray-900 mb-4">
              Built for Growth. Priced for Business.
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-lg">
              We don't just build websites — we build revenue-generating digital
              assets that work 24/7 for your business.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              {
                icon: Shield,
                title: "UK-Based Team",
                desc: "No outsourcing. All work done in-house.",
                color: "#4F46E5",
              },
              {
                icon: Award,
                title: "Transparent Pricing",
                desc: "Every price published. Fixed quotes, no hourly billing.",
                color: "#9333EA",
              },
              {
                icon: Clock,
                title: "Fast Delivery",
                desc: "Most projects live in 2–4 weeks.",
                color: "#06B6D4",
              },
              {
                icon: Users,
                title: "Dedicated Support",
                desc: "A real human always in your corner.",
                color: "#10B981",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 text-center"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4"
                  style={{ backgroundColor: item.color + "18" }}
                >
                  <item.icon
                    className="w-6 h-6"
                    style={{ color: item.color }}
                  />
                </div>
                <h3 className="font-bold text-gray-900 mb-1 text-sm">
                  {item.title}
                </h3>
                <p className="text-gray-500 text-xs leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── SERVICE PACKAGES ─── */}
      {PACKAGES.map((pkg, pi) => (
        <div
          key={pkg.title}
          className={`px-8 py-20 ${pi % 2 === 0 ? "bg-white" : "bg-gray-50"}`}
        >
          <div className="max-w-6xl mx-auto">
            {/* Section header */}
            <div className="flex items-center gap-4 mb-12">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
                style={{ background: pkg.gradient }}
              >
                <pkg.icon className="w-7 h-7 text-white" />
              </div>
              <div>
                <p
                  className="text-xs uppercase tracking-widest font-semibold mb-1"
                  style={{ color: pkg.color }}
                >
                  Service Package
                </p>
                <h2 className="text-3xl font-black text-gray-900">
                  {pkg.title}
                </h2>
              </div>
              <div
                className="ml-auto hidden md:block w-24 h-1 rounded-full"
                style={{ background: pkg.gradient }}
              />
            </div>

            {/* Tier cards */}
            <div
              className={`grid gap-6 ${pkg.tiers.length === 4 ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-1 md:grid-cols-3"}`}
            >
              {pkg.tiers.map((tier) => (
                <div
                  key={tier.name}
                  className={`relative rounded-2xl p-6 border-2 flex flex-col ${
                    tier.popular
                      ? "border-transparent text-white"
                      : "border-gray-100 bg-white text-gray-900"
                  }`}
                  style={tier.popular ? { background: pkg.gradient } : {}}
                >
                  {tier.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-400 text-amber-900 text-xs font-black px-4 py-1 rounded-full uppercase tracking-wide">
                      Most Popular
                    </div>
                  )}
                  <div className="mb-4">
                    <h3
                      className={`font-bold text-base mb-1 ${tier.popular ? "text-white" : "text-gray-900"}`}
                    >
                      {tier.name}
                    </h3>
                    <div
                      className={`text-2xl font-black ${tier.popular ? "text-white" : "text-gray-900"}`}
                    >
                      {tier.price}
                    </div>
                    {tier.note && (
                      <div
                        className={`text-xs mt-0.5 ${tier.popular ? "text-white/70" : "text-gray-400"}`}
                      >
                        {tier.note}
                      </div>
                    )}
                  </div>
                  <ul className="space-y-2 flex-1">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <CheckCircle
                          className={`w-4 h-4 shrink-0 mt-0.5 ${tier.popular ? "text-white/80" : ""}`}
                          style={!tier.popular ? { color: pkg.color } : {}}
                        />
                        <span
                          className={
                            tier.popular ? "text-white/90" : "text-gray-600"
                          }
                        >
                          {f}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}

      {/* ─── ADD-ONS ─── */}
      <div className="px-8 py-20 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-[#9333EA] font-semibold uppercase tracking-widest text-sm mb-3">
              Enhance Your Package
            </p>
            <h2 className="text-3xl font-black text-gray-900 mb-3">
              Add-On Services
            </h2>
            <p className="text-gray-500">
              Bolt on any of the following to any package.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ADD_ONS.map((a) => (
              <div
                key={a.name}
                className="flex items-center justify-between bg-gray-50 rounded-xl px-5 py-4 border border-gray-100"
              >
                <div>
                  <div className="font-bold text-gray-900 text-sm">
                    {a.name}
                  </div>
                  <div className="text-gray-500 text-xs mt-0.5">{a.desc}</div>
                </div>
                <div className="text-right ml-4 shrink-0">
                  <span className="text-[#9333EA] font-black text-sm">
                    {a.price}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── BUNDLES ─── */}
      <div
        className="px-8 py-20"
        style={{
          background:
            "linear-gradient(135deg, #070714 0%, #1a0533 60%, #0c1a3a 100%)",
        }}
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-[#C084FC] font-semibold uppercase tracking-widest text-sm mb-3">
              Best Value
            </p>
            <h2 className="text-4xl font-black text-white mb-3">
              Bundle & Save
            </h2>
            <p className="text-white/50 max-w-xl mx-auto">
              Combine services and save up to 20% compared to individual
              pricing.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {BUNDLES.map((b) => (
              <div
                key={b.name}
                className={`relative rounded-2xl p-7 border ${b.popular ? "border-[#C084FC]/50" : "border-white/10"} bg-white/5 backdrop-blur-sm`}
              >
                {b.popular && (
                  <div
                    className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs font-black px-4 py-1 rounded-full uppercase tracking-wide"
                    style={{
                      background: "linear-gradient(90deg, #9333EA, #4F46E5)",
                      color: "white",
                    }}
                  >
                    Best Value
                  </div>
                )}
                <div
                  className="inline-block text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-wide"
                  style={{ backgroundColor: b.color + "33", color: b.color }}
                >
                  {b.discount}
                </div>
                <h3 className="text-white font-black text-xl mb-5">{b.name}</h3>
                <ul className="space-y-2 mb-6">
                  {b.includes.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-sm text-white/70"
                    >
                      <CheckCircle
                        className="w-4 h-4 shrink-0"
                        style={{ color: b.color }}
                      />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="border-t border-white/10 pt-5">
                  <div className="text-white/40 text-sm line-through mb-0.5">
                    Was {b.was}
                  </div>
                  <div className="text-white font-black text-3xl">
                    {b.price}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── PAYMENT PLANS ─── */}
      <div className="px-8 py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-[#9333EA] font-semibold uppercase tracking-widest text-sm mb-3">
              Flexible Options
            </p>
            <h2 className="text-3xl font-black text-gray-900 mb-3">
              Payment Plans Available
            </h2>
            <p className="text-gray-500">
              We make investing in your business easy.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "Pay in Full",
                note: "Best price",
                desc: "Pay 100% upfront and receive our best rate. No surprises, no monthly fees.",
                badge: "Save up to 10%",
                color: "#4F46E5",
              },
              {
                title: "50/50 Split",
                note: "Most popular",
                desc: "50% deposit to start, 50% on completion. Ideal for most website projects.",
                badge: "Zero interest",
                color: "#9333EA",
              },
              {
                title: "Monthly Plan",
                note: "Flexible",
                desc: "Spread the cost over 3–12 months. Available on projects over £2,000.",
                badge: "From 0% APR",
                color: "#06B6D4",
              },
            ].map((plan) => (
              <div
                key={plan.title}
                className="bg-white rounded-2xl p-6 border border-gray-100 shadow-xs text-center"
              >
                <div
                  className="text-xs font-bold uppercase tracking-wide rounded-full inline-block px-3 py-1 mb-4"
                  style={{
                    backgroundColor: plan.color + "15",
                    color: plan.color,
                  }}
                >
                  {plan.note}
                </div>
                <h3 className="font-black text-gray-900 text-xl mb-3">
                  {plan.title}
                </h3>
                <p className="text-gray-500 text-sm mb-4 leading-relaxed">
                  {plan.desc}
                </p>
                <div className="border-t border-gray-100 pt-4">
                  <span
                    className="font-bold text-sm"
                    style={{ color: plan.color }}
                  >
                    {plan.badge}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── GUARANTEE ─── */}
      <div className="px-8 py-16 bg-white">
        <div className="max-w-4xl mx-auto">
          <div
            className="rounded-3xl p-10 text-white text-center"
            style={{ background: "linear-gradient(135deg, #9333EA, #4F46E5)" }}
          >
            <Shield className="w-14 h-14 mx-auto mb-5 opacity-90" />
            <h2 className="text-3xl font-black mb-4">Our Guarantee</h2>
            <p className="text-white/80 max-w-xl mx-auto text-lg mb-6 leading-relaxed">
              We're so confident in our work that every project comes with a{" "}
              <strong className="text-white">30-day revision guarantee</strong>{" "}
              and a{" "}
              <strong className="text-white">results-or-refund policy</strong>{" "}
              on select packages.
            </p>
            <div className="flex flex-wrap justify-center gap-6 text-sm text-white/70">
              <span className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-white" /> No hidden fees
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-white" /> Fixed-price
                quotes
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-white" /> Transparent
                timelines
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-white" /> UK-based team
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── BACK COVER / CTA ─── */}
      <div
        className="px-8 py-24 text-white text-center relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #070714, #1a0533, #070714)",
        }}
      >
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 30% 50%, #9333EA 0%, transparent 60%), radial-gradient(circle at 70% 50%, #4F46E5 0%, transparent 60%)",
          }}
        />
        <div className="relative max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-3 bg-white/10 border border-white/20 rounded-2xl px-6 py-3 mb-10">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #9333EA, #4F46E5)",
              }}
            >
              <Zap className="w-4 h-4 text-white" fill="white" />
            </div>
            <span className="font-bold text-lg">
              Site<span className="text-[#C084FC]">Build</span>Up
            </span>
          </div>

          <h2 className="text-4xl md:text-5xl font-black mb-5 leading-tight">
            Ready to Grow
            <br />
            <span
              style={{
                background: "linear-gradient(90deg, #C084FC, #818CF8, #22D3EE)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Your Business?
            </span>
          </h2>
          <p className="text-white/60 text-lg mb-10">
            Book a free 30-minute strategy call. No pressure, no obligation —
            just honest advice.
          </p>

          <div className="flex flex-col md:flex-row gap-4 justify-center items-center mb-14">
            <a
              href={`tel:${COMPANY.phone}`}
              className="flex items-center gap-3 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-2xl font-bold text-lg hover:opacity-90 transition"
            >
              <Phone className="w-5 h-5" />
              {COMPANY.phone}
            </a>
            <a
              href={`mailto:${COMPANY.email}`}
              className="flex items-center gap-3 bg-white/10 border border-white/20 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-white/20 transition"
            >
              <Mail className="w-5 h-5" />
              {COMPANY.email}
            </a>
          </div>

          <div className="border-t border-white/10 pt-8 flex flex-wrap justify-between items-center gap-4 text-white/30 text-sm">
            <span>
              © {COMPANY.year} {COMPANY.name}. All rights reserved.
            </span>
            <span>{COMPANY.website}</span>
            <span>Prices exclude VAT where applicable.</span>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          .print\\:hidden { display: none !important; }
          body { background: white !important; }
          @page { margin: 0; size: A4; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>
    </div>
  );
}
