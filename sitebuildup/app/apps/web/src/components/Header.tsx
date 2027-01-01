// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import { Menu, X, ChevronDown, Zap } from "lucide-react";
import DarkModeToggle from "@/components/DarkModeToggle";
import NotificationBell from "@/components/NotificationBell";
import { LanguageSwitcher } from "@/components/LocaleProvider";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Services", href: "#services" },
  { label: "Industries", href: "/industries" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Pricing", href: "/pricing" },
  { label: "Bundles", href: "/bundle-builder" },
  { label: "Blog", href: "/blog" },
  { label: "Company", href: "#company" },
  { label: "Contact", href: "#contact" },
];

const SERVICE_LINKS = [
  { name: "Website Design", href: "/services/website-design" },
  { name: "Mobile Apps", href: "/services/mobile-apps" },
  { name: "AI Automation", href: "/services/ai-automation" },
  { name: "Business Automation", href: "/services/business-automation" },
  { name: "E-Commerce", href: "/services/e-commerce" },
  { name: "SEO & Marketing", href: "/services/seo-marketing" },
  { name: "AI Search Visibility (GEO)", href: "/services/generative-engine-optimisation" },
  { name: "Answer Engine Optimisation", href: "/services/answer-engine-optimisation" },
  { name: "🏭 Industries We Serve", href: "/industries" },
  { name: "⚙️ Technology Stack", href: "/technology" },
  { name: "🛒 Bundle Builder", href: "/bundle-builder" },
  { name: "📋 All Pricing", href: "/pricing" },
];

const COMPANY_LINKS = [
  { name: "About Us", href: "/about" },
  { name: "Our Team", href: "/team" },
  { name: "Technology", href: "/technology" },
  { name: "Case Studies", href: "/portfolio" },
  { name: "Careers", href: "/careers" },
  { name: "Contact", href: "#contact" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      const isHome = window.location.pathname === "/";
      if (!isHome) return;
      const sections = NAV_ITEMS.filter((n) => n.href.startsWith("#")).map(
        (n) => n.href.replace("#", ""),
      );
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el && window.scrollY >= el.offsetTop - 120) {
          setActiveSection(sections[i]);
          break;
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (href) => {
    setMenuOpen(false);
    if (href === "/" || href === "#company") {
      window.location.href = href === "#company" ? "/about" : "/";
      return;
    }
    if (href.startsWith("#")) {
      const isHome = window.location.pathname === "/";
      if (isHome) {
        const el = document.getElementById(href.replace("#", ""));
        if (el) el.scrollIntoView({ behavior: "smooth" });
      } else {
        window.location.href = "/" + href;
      }
    } else {
      window.location.href = href;
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 bg-[#050510]/85 backdrop-blur-xl border-b border-white/5 ${
          scrolled ? "shadow-2xl shadow-black/40" : ""
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Logo */}
            <button
              onClick={() => scrollTo("/")}
              className="flex items-center gap-3 group"
            >
              <div className="relative w-9 h-9 sm:w-10 sm:h-10">
                <div className="absolute inset-0 bg-linear-to-br from-[#9333EA] to-[#4F46E5] rounded-xl rotate-6 group-hover:rotate-12 transition-transform duration-300" />
                <div className="absolute inset-0 bg-linear-to-br from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" fill="white" />
                </div>
              </div>
              <span className="text-white font-bold text-lg sm:text-xl tracking-tight hidden sm:block">
                Site<span className="text-[#9333EA]">Build</span>Up
              </span>
            </button>

            {/* Desktop Nav */}
            <nav className="hidden xl:flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const id = item.href.replace("#", "");
                const isActive = activeSection === id;

                if (item.label === "Services") {
                  return (
                    <div key={item.label} className="relative group/services">
                      <button
                        onClick={() => scrollTo(item.href)}
                        className={`flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium transition-all ${isActive ? "text-white bg-white/10" : "text-white/60 hover:text-white hover:bg-white/5"}`}
                      >
                        {item.label}
                        <ChevronDown className="w-3 h-3 opacity-60" />
                      </button>
                      <div className="absolute top-full left-0 mt-2 bg-[#050510]/98 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl py-2 min-w-[240px] opacity-0 invisible group-hover/services:opacity-100 group-hover/services:visible transition-all duration-300 delay-150 pointer-events-none group-hover/services:pointer-events-auto z-50">
                        {SERVICE_LINKS.map((s) => (
                          <a
                            key={s.href}
                            href={s.href}
                            className="flex items-center gap-2 px-4 py-2.5 text-white/60 hover:text-white hover:bg-white/5 text-sm transition-colors"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#9333EA]" />
                            {s.name}
                          </a>
                        ))}
                      </div>
                    </div>
                  );
                }

                if (item.label === "Company") {
                  return (
                    <div key={item.label} className="relative group/company">
                      <button className="flex items-center gap-1 px-4 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/5 transition-all">
                        {item.label}
                        <ChevronDown className="w-3 h-3 opacity-60" />
                      </button>
                      <div className="absolute top-full right-0 mt-2 bg-[#050510]/98 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl py-2 min-w-[180px] opacity-0 invisible group-hover/company:opacity-100 group-hover/company:visible transition-all duration-300 delay-150 pointer-events-none group-hover/company:pointer-events-auto z-50">
                        {COMPANY_LINKS.map((s) => (
                          <a
                            key={s.href}
                            href={s.href}
                            className="flex items-center gap-2 px-4 py-2.5 text-white/60 hover:text-white hover:bg-white/5 text-sm transition-colors"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#9333EA]" />
                            {s.name}
                          </a>
                        ))}
                      </div>
                    </div>
                  );
                }

                return (
                  <button
                    key={item.label}
                    onClick={() => scrollTo(item.href)}
                    className={`relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isActive ? "text-white" : "text-white/60 hover:text-white hover:bg-white/5"}`}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#9333EA]" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right side */}
            <div className="flex items-center gap-3">
              {/* Room controls live in the menu below xl: at tablet widths six
                  competing controls beside the logo read as clutter, and every
                  one of them is one tap away in the menu instead. */}
              <div className="hidden xl:block">
                <DarkModeToggle />
              </div>
              <div className="hidden xl:block">
                <NotificationBell />
              </div>
              <div className="hidden xl:block">
                <LanguageSwitcher />
              </div>
              <a
                href="/account/signin"
                className="hidden md:block text-white/60 hover:text-white text-sm font-medium transition-colors"
              >
                Sign In
              </a>
              <a
                href="/book-consultation"
                className="hidden sm:flex items-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-purple-500/20"
              >
                Free Consultation
              </a>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="xl:hidden p-2 text-white/80 hover:text-white transition-colors"
              >
                {menuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-[90] xl:hidden">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute top-16 sm:top-20 left-0 right-0 bg-[#050510]/98 backdrop-blur-xl border-b border-white/10 max-h-[80vh] overflow-y-auto">
            <nav className="px-4 py-6 space-y-1">
              <a
                href="/book-consultation"
                className="w-full flex justify-center bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 rounded-xl font-semibold mb-4 text-sm"
              >
                Free Consultation
              </a>
              {[
                { label: "Home", href: "/" },
                { label: "Portfolio", href: "/portfolio" },
                { label: "Industries", href: "/industries" },
                { label: "Pricing", href: "/pricing" },
                { label: "Blog", href: "/blog" },
                { label: "Resources", href: "/resources" },
                { label: "Demo", href: "/demo" },
                { label: "About Us", href: "/about" },
                { label: "Our Team", href: "/team" },
                { label: "Technology", href: "/technology" },
                { label: "Careers", href: "/careers" },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="block text-white/70 hover:text-white hover:bg-white/5 px-4 py-3 rounded-xl transition-all text-base font-medium"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </a>
              ))}
              <div className="border-t border-white/10 pt-4 mt-4 space-y-2">
                <p className="text-white/30 text-xs px-4 mb-2 font-semibold tracking-wider">
                  SERVICES
                </p>
                {SERVICE_LINKS.map((s) => (
                  <a
                    key={s.href}
                    href={s.href}
                    className="block text-white/60 hover:text-white hover:bg-white/5 px-4 py-2.5 rounded-xl transition-all text-sm"
                    onClick={() => setMenuOpen(false)}
                  >
                    {s.name}
                  </a>
                ))}
              </div>
              <div className="flex items-center gap-5 px-4 pt-4 mt-2">
                <DarkModeToggle />
                <NotificationBell />
                <LanguageSwitcher />
              </div>
              <div className="border-t border-white/10 pt-4 mt-4 flex flex-col gap-3">
                <a
                  href="/account/signin"
                  className="w-full text-center bg-white/10 text-white py-3 rounded-xl font-semibold text-sm hover:bg-white/20 transition-colors"
                  onClick={() => setMenuOpen(false)}
                >
                  Sign In
                </a>
                <a
                  href="/account/signup"
                  className="w-full text-center bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 rounded-xl font-semibold text-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  Sign Up Free
                </a>
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
