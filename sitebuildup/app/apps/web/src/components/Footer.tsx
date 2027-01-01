// @ts-nocheck
"use client";
import { useState } from "react";
import { Zap, Mail, Phone, MapPin, Briefcase as Linkedin, ArrowRight, CheckCircle } from "lucide-react";
import { BUSINESS } from "@/data/business";
import { FOOTER_AREAS } from "@/data/locations";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to subscribe");
      }
      setSubscribed(true);
      setEmail("");
    } catch (err) {
      console.error("Newsletter subscribe error:", err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const year = new Date().getFullYear();

  const sections = [
    {
      title: "Services",
      links: [
        { label: "Website Design", href: "/services/website-design" },
        { label: "Mobile Apps", href: "/services/mobile-apps" },
        { label: "AI Automation", href: "/services/ai-automation" },
        { label: "Business Automation", href: "/services/business-automation" },
        { label: "E-Commerce", href: "/services/e-commerce" },
        { label: "SEO & Marketing", href: "/services/seo-marketing" },
        { label: "AI Search Visibility (GEO)", href: "/services/generative-engine-optimisation" },
        { label: "Answer Engine Optimisation", href: "/services/answer-engine-optimisation" },
        { label: "Backend Development", href: "/services/backend-development" },
        { label: "Frontend Development", href: "/services/frontend-development" },
        { label: "Booking Systems", href: "/services/booking-systems" },
        { label: "CRM Setup", href: "/services/crm-setup" },
        { label: "Membership Portals", href: "/services/membership-portals" },
        { label: "Design Services", href: "/services/design-services" },
        { label: "Hosting & Support", href: "/services/hosting-support" },
        { label: "Bundle Builder", href: "/bundle-builder" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About Us", href: "/about" },
        { label: "Our Work", href: "/work" },
        { label: "Our Process", href: "/process" },
        { label: "FAQ", href: "/faq" },
        { label: "Blog", href: "/blog" },
        { label: "Contact", href: "/contact" },
        { label: "For Larger Organisations", href: "/enterprise" },
        { label: "Book Consultation", href: "/book-consultation" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" },
        { label: "Cookie Policy", href: "/cookies" },
        { label: "Accessibility", href: "/accessibility" },
        { label: "Complaints", href: "/contact" },
      ],
    },
    {
      title: "Areas We Serve",
      links: [
        ...FOOTER_AREAS.map((area) => ({
          label: area.name,
          href: `/locations/${area.slug}`,
        })),
        { label: "All areas & abroad", href: "/locations" },
      ],
    },
  ];

  return (
    <footer className="bg-[#050510] border-t border-white/5 relative overflow-hidden">
      {/* Top gradient */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[1px] bg-linear-to-r from-transparent via-[#9333EA]/50 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-8">
        {/* CTA Strip */}
        <div className="relative rounded-2xl overflow-hidden mb-16">
          <div className="absolute inset-0 bg-linear-to-r from-[#9333EA] to-[#4F46E5]" />
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-6 p-8">
            <div>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                Ready to grow your business?
              </h3>
              <p className="text-white/80">
                Free, 30 minutes, no obligation. Websites from £795 inc VAT.
              </p>
            </div>
            <div className="flex gap-3 shrink-0">
              <a
                href="/book-consultation"
                className="flex items-center gap-2 bg-white text-[#9333EA] px-6 py-3 rounded-xl font-bold hover:bg-white/90 transition-colors"
              >
                Book a Free Call <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 lg:gap-12 mb-14">
          {/* Brand column */}
          <div className="col-span-2">
            <a href="/" className="flex items-center gap-3 mb-5 group">
              <div className="relative w-9 h-9">
                <div className="absolute inset-0 bg-linear-to-br from-[#9333EA] to-[#4F46E5] rounded-xl rotate-6 group-hover:rotate-12 transition-transform" />
                <div className="absolute inset-0 bg-linear-to-br from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" fill="white" />
                </div>
              </div>
              <span className="text-white font-bold text-xl">
                Site<span className="text-[#9333EA]">Build</span>Up
              </span>
            </a>

            <p className="text-white/50 text-sm leading-relaxed mb-6">
              Websites, mobile apps and AI automation for UK businesses. Fixed
              prices, honest timelines, one point of contact.
            </p>

            {/* Socials — only real profiles */}
            <div className="flex gap-3 mb-6">
              <a
                href={BUSINESS.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-[#9333EA]/20 hover:border-[#9333EA]/40 transition-all"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>

            {/* Contact — one identity */}
            <div className="space-y-3">
              <a
                href={`tel:${BUSINESS.phone}`}
                className="flex items-center gap-2 text-white/50 hover:text-white text-sm transition-colors"
              >
                <Phone className="w-4 h-4 text-[#9333EA]" />
                {BUSINESS.phoneDisplay}
              </a>
              <a
                href={`mailto:${BUSINESS.email}`}
                className="flex items-center gap-2 text-white/50 hover:text-white text-sm transition-colors"
              >
                <Mail className="w-4 h-4 text-[#9333EA]" />
                {BUSINESS.email}
              </a>
              <div className="flex items-start gap-2 text-white/50 text-sm">
                <MapPin className="w-4 h-4 text-[#9333EA] mt-0.5 shrink-0" />
                {BUSINESS.address.full}
              </div>
              <div className="flex items-start gap-2 text-white/50 text-sm">
                <span className="text-[#9333EA] mt-0.5 shrink-0 text-xs font-bold">
                  COMPLAINTS
                </span>
                <span>
                  Email{" "}
                  <a
                    href={`mailto:${BUSINESS.complaints.email}?subject=${BUSINESS.complaints.subject}`}
                    className="underline hover:text-white"
                  >
                    {BUSINESS.complaints.email}
                  </a>{" "}
                  with subject COMPLAINT — acknowledged in 2 working days.
                </span>
              </div>
            </div>
          </div>

          {/* Link columns */}
          {sections.map((sec) => (
            <div key={sec.title}>
              <h4 className="text-white text-sm font-semibold mb-4 tracking-wider">
                {sec.title.toUpperCase()}
              </h4>
              <ul className="space-y-3">
                {sec.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-white/50 hover:text-[#9333EA] text-sm transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter */}
        <div className="bg-white/3 border border-white/8 rounded-2xl p-6 mb-12">
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
            <div>
              <h4 className="text-white font-semibold mb-1">
                Stay ahead of the curve
              </h4>
              <p className="text-white/50 text-sm">
                Get monthly insights on AI, web trends & digital growth.
              </p>
            </div>
            {subscribed ? (
              <div className="flex items-center gap-2 text-green-400 text-sm font-medium">
                <CheckCircle className="w-5 h-5" /> You're subscribed!
              </div>
            ) : (
              <div className="w-full md:w-auto">
                <form
                  onSubmit={handleSubscribe}
                  className="flex gap-2 w-full md:w-auto"
                >
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    required
                    disabled={loading}
                    className="flex-1 md:w-60 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 text-sm focus:outline-hidden focus:border-[#9333EA]/50 focus:ring-1 focus:ring-[#9333EA]/30 disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2.5 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white rounded-xl text-sm font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? "..." : "Subscribe"}
                  </button>
                </form>
                {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
              </div>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/30 text-xs">
            © {year} {BUSINESS.legalName}. All rights reserved. Registered in
            England & Wales.
          </p>
          <p className="text-white/20 text-xs">
            {BUSINESS.address.full} · {BUSINESS.hoursShort} · All prices include
            VAT
          </p>
        </div>
      </div>
    </footer>
  );
}
