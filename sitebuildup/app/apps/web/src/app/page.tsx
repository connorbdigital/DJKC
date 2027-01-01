// @ts-nocheck
"use client";
import { useState, useEffect, useRef } from "react";
import GuaranteeBadge from "@/components/GuaranteeBadge";
import ClientLogosSection from "@/components/homepage/ClientLogosSection";
import LazySection from "@/components/LazySection";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle,
  Star,
  Shield,
  Phone,
  Mail,
  Smartphone,
  Globe,
  Bot,
  TrendingUp,
  Zap,
  Code,
  Users,
  Clock,
  Award,
  ChevronDown,
  X,
  MessageCircle,
  Sparkles,
  BarChart2,
  Send,
  Play,
  Minus,
  Plus,
  Lightbulb,
  Target,
  Rocket,
  LineChart,
  MousePointer2,
  Package,
} from "lucide-react";

import {
  trackCTAClick,
  setupScrollTracking,
  setupTimeTracking,
} from "@/utils/analytics";
import {
  ALL_SERVICES,
  PREMADE_BUNDLES,
  SERVICE_CATEGORIES,
} from "@/data/allServicesPricing";

/* No count-up hook any more: the counters it animated were invented figures.
   The hero strip below renders counts derived from priceList.ts, statically. */

// ─── DATA ────────────────────────────────────────────────────────────────────
import {
  fromPrice,
  PRICE_LIST,
  SERVICE_COUNT,
  TIER_COUNT,
  WEBSITE_FROM,
  gbp,
} from "@/data/priceList";
import { BUSINESS } from "@/data/business";
import PageTopImage from "@/components/PageTopImage";

const WEB_TIERS = PRICE_LIST.find((s) => s.id === "web-development")?.tiers ?? [];

/* Top published tiers for the larger-organisations band — derived, not typed,
   so the scale claim can never drift from the price list. */
const TOP_TIER_OF = (id: string) =>
  Math.max(...(PRICE_LIST.find((s) => s.id === id)?.tiers.map((t) => t.price) ?? [0]));
const TOP_ECOMMERCE = TOP_TIER_OF("ecommerce-development");
const TOP_APPS = TOP_TIER_OF("mobile-app-development");

/* Hero facts are read off the canonical price list, not typed: the strip used
   to say "6 core services" long after the list grew to fifteen. */
const HERO_FACTS = [
  { value: String(BUSINESS.foundedYear), suffix: "", label: "Founded" },
  { value: String(SERVICE_COUNT), suffix: "", label: "Fixed-price services" },
  { value: String(TIER_COUNT), suffix: "", label: "Published price tiers" },
  { value: "30", suffix: "", label: "Min free strategy call" },
];

/* The canonical service names as one list, for the direct-answer passage in
   the services section: what the agency is and what it sells, said first. */
const SERVICE_LIST_TEXT = (() => {
  const names = PRICE_LIST.map((service) => service.name);
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
})();

const SERVICES = [
  {
    id: "web",
    icon: Globe,
    gradient: "from-[#4F46E5] to-[#7C3AED]",
    title: "Website Design",
    desc: "Fast, beautiful websites that turn visitors into paying customers.",
    from: fromPrice("web-development"),
    href: "/services/website-design",
  },
  {
    id: "mobile",
    icon: Smartphone,
    gradient: "from-[#9333EA] to-[#4F46E5]",
    title: "Mobile Apps",
    desc: "iOS & Android apps built for real-world performance and growth.",
    from: fromPrice("mobile-app-development"),
    href: "/services/mobile-apps",
  },
  {
    id: "ai",
    icon: Bot,
    gradient: "from-[#9333EA] to-[#4F46E5]",
    title: "AI Automation",
    desc: "Automate repetitive admin, enquiries and follow-ups — built around your workflows.",
    from: fromPrice("ai-chatbot-integration"),
    href: "/services/ai-automation",
  },
  {
    id: "seo",
    icon: TrendingUp,
    gradient: "from-[#7C3AED] to-[#9333EA]",
    title: "SEO & Marketing",
    desc: "Rank higher, get more traffic, and generate more qualified leads.",
    from: fromPrice("seo-marketing"),
    fromSuffix: "/month",
    href: "/services/seo-marketing",
  },
  {
    id: "ecom",
    icon: BarChart2,
    gradient: "from-[#9333EA] to-[#6366F1]",
    title: "E-Commerce",
    desc: "Online stores engineered to convert browsers into loyal buyers.",
    from: fromPrice("ecommerce-development"),
    href: "/services/e-commerce",
  },
  {
    id: "auto",
    icon: Zap,
    gradient: "from-[#A855F7] to-[#9333EA]",
    title: "Business Automation",
    desc: "Eliminate repetitive tasks and scale without extra headcount.",
    from: fromPrice("automation-workflows"),
    href: "/services/business-automation",
  },
];

/* The three cards that used to live here had results nobody measured:
   "+312% more enquiries" for a law firm, "12K+ downloads in month one", "28h saved
   a week" — with industries instead of client names. They are gone. Real work goes
   in CASE_STUDIES (data/business.ts) once a client agrees to be named. */


/* 150+ projects, 98% success, 4x ROI, 12M+ users: none of it measurable, all of it
   gone. See CASE_STUDIES in data/business.ts. */


const PROCESS = [
  {
    icon: Lightbulb,
    n: "01",
    title: "Discovery Call",
    desc: "A free 30-minute session to understand your goals, budget and timeline. No pressure, just clarity.",
  },
  {
    icon: Target,
    n: "02",
    title: "Strategy & Proposal",
    desc: "A transparent, fixed-price proposal with a clear roadmap and firm delivery dates. No surprises.",
  },
  {
    icon: Code,
    n: "03",
    title: "Build & Iterate",
    desc: "Weekly check-ins plus a live staging site so you see progress and can give real-time feedback.",
  },
  {
    icon: Rocket,
    n: "04",
    title: "Launch & Scale",
    desc: "We launch, monitor, and support your project — then help you grow from there.",
  },
];

// Testimonials removed — invented quotes are a DMCCA 2024 offence and we
// have no verifiable client reviews yet. The homepage shows our written
// commitments instead (see TestimonialsSection).

const FAQS = [
  {
    q: "How much does a website cost?",
    a: `Every website tier is published before you enquire: ${WEB_TIERS.map((t) => `${t.name.toLowerCase()} ${gbp(t.price)}`).join(", ")}. Every project gets a fixed-price quote before work starts — what we quote is what you pay.`,
  },
  {
    q: "How long will my project take?",
    a: "Starter websites: 2–3 weeks. Professional sites: 3–5 weeks. Mobile apps: 8–16 weeks. AI automation: 2–8 weeks. We give you a firm delivery date in your proposal and we honour it.",
  },
  {
    q: "Can you redesign my existing website?",
    a: "Yes. A redesign is priced like any website build — from the published web tiers, fixed in writing before work starts. We migrate your content and the pages that matter, and redirect old URLs to their replacements so your search visibility carries over instead of being lost in the relaunch.",
  },
  {
    q: "Do you build WordPress websites?",
    a: "Our own builds use modern code (TypeScript, React/Next.js), not WordPress themes — faster to load and easier to keep secure. If your current site runs on WordPress, we can rebuild and migrate it onto our stack at a fixed price from the published web tiers.",
  },
  {
    q: "Do you offer payment plans?",
    a: "Yes — 50% upfront, 50% on completion for most projects. For larger builds we can arrange monthly instalments. Ask us and we'll find what works for your cash flow.",
  },
  {
    q: "Will I be able to update the site myself?",
    a: "Yes. Every website comes with a user-friendly CMS so you can edit text, images and pages without touching code. We provide a walkthrough on handover.",
  },
  {
    q: "What happens after launch?",
    a: "Every project includes a post-launch support period (1–12 months depending on tier). We also offer monthly maintenance retainers for ongoing peace of mind.",
  },
  {
    q: "Do you work with businesses outside London?",
    a: "Yes. Our studio is in London, and we work with clients across the UK and internationally. Everything runs smoothly via video calls, Slack and our client portal.",
  },
  {
    q: "How do I know I'll get a real return on my investment?",
    a: "We agree KPIs with you upfront, not just deliverables, and report on them monthly. We also protect you contractually: if we miss the agreed delivery date for reasons within our control, you get 10% of the project fee back for every week we're late, up to 50%.",
  },
];

const COMPARE_ROWS = [
  { f: "Fixed-price quotes", us: true, free: false, big: false },
  { f: "Dedicated project manager", us: true, free: false, big: true },
  {
    f: "ROI reporting & KPI tracking",
    us: true,
    free: false,
    big: "Sometimes",
  },
  { f: "Transparent timelines", us: true, free: "Varies", big: false },
  {
    f: "UK-based team, same timezone",
    us: true,
    free: "Varies",
    big: "Varies",
  },
  {
    f: "Full-service (web + app + AI + SEO)",
    us: true,
    free: false,
    big: true,
  },
  { f: "SMB-friendly pricing", us: true, free: true, big: false },
  {
    f: "Post-launch support included",
    us: true,
    free: false,
    big: "Extra cost",
  },
];

// ─── PARTICLE CANVAS ─────────────────────────────────────────────────────────
function ParticleCanvas() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Respect reduced-motion preference — render a static frame instead
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = canvas.getContext("2d");

    const resize = () => {
      // Use the parent element's dimensions, falling back to window
      const parent = canvas.parentElement;
      canvas.width = (parent ? parent.offsetWidth : 0) || window.innerWidth;
      canvas.height = (parent ? parent.offsetHeight : 0) || window.innerHeight;
    };

    // Small delay so the DOM is fully painted before reading dimensions
    const initTimeout = setTimeout(() => {
      resize();

      const COLORS = ["#9333EA", "#4F46E5", "#7C3AED", "#A855F7", "#C084FC"];
      const count = Math.min(
        45,
        Math.floor((canvas.width * canvas.height) / 22000),
      );
      const particles = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2 + 0.5,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        opacity: Math.random() * 0.6 + 0.2,
      }));

      let raf;
      let running = true;
      let inView = true;

      const draw = () => {
        if (!running || !inView || document.hidden) {
          raf = null;
          return; // paused — resumed by visibility handlers
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 150) {
              ctx.beginPath();
              ctx.strokeStyle = `rgba(147,51,234,${(1 - dist / 150) * 0.15})`;
              ctx.lineWidth = 0.8;
              ctx.moveTo(particles[i].x, particles[i].y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.stroke();
            }
          }
        }
        particles.forEach((p) => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle =
            p.color +
            Math.round(p.opacity * 255)
              .toString(16)
              .padStart(2, "0");
          ctx.fill();
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
          if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        });
        raf = requestAnimationFrame(draw);
      };

      const start = () => {
        if (!raf && running && inView && !document.hidden) {
          raf = requestAnimationFrame(draw);
        }
      };

      if (prefersReducedMotion) {
        // Draw one static frame — the look, none of the CPU cost
        running = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach((p) => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle =
            p.color +
            Math.round(p.opacity * 255)
              .toString(16)
              .padStart(2, "0");
          ctx.fill();
        });
        return;
      }

      draw();

      // Pause when the hero scrolls out of view — the biggest win
      const hero = canvas.closest("section") || canvas.parentElement;
      let observer;
      if (hero && typeof IntersectionObserver !== "undefined") {
        observer = new IntersectionObserver(
          (entries) => {
            inView = entries[0].isIntersecting;
            if (inView) start();
          },
          { threshold: 0 },
        );
        observer.observe(hero);
      }

      // Pause when the tab is hidden
      const onVisibility = () => {
        if (!document.hidden) start();
      };
      document.addEventListener("visibilitychange", onVisibility);
      window.addEventListener("resize", resize);

      // Store cleanup ref
      canvas._cleanup = () => {
        running = false;
        if (raf) cancelAnimationFrame(raf);
        if (observer) observer.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        window.removeEventListener("resize", resize);
      };
    }, 50);

    return () => {
      clearTimeout(initTimeout);
      if (canvas._cleanup) canvas._cleanup();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        opacity: 0.7,
      }}
    />
  );
}

// ─── HERO ────────────────────────────────────────────────────────────────────
function Hero() {
  const go = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  /* The eight names that used to scroll here were invented. A logo wall of
     companies that do not exist is the same defect as a made-up review, one step
     quieter, so the strip is gone until there are named clients who have agreed to
     be listed. */


  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#050510]"
    >
      {/* Background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Particle network canvas */}
        <ParticleCanvas />
        {/* Top border glow */}
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-purple-500/40 to-transparent" />
        {/* Radial vignette */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% -5%, rgba(147,51,234,0.14), transparent)",
          }}
        />
        {/* Grid, fading toward the edges so it reads as atmosphere, not graph paper */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgba(147,51,234,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(147,51,234,0.035) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
            maskImage:
              "radial-gradient(ellipse 75% 65% at 50% 40%, black, transparent)",
            WebkitMaskImage:
              "radial-gradient(ellipse 75% 65% at 50% 40%, black, transparent)",
          }}
        />
        {/* Glow orbs sized to the viewport instead of fixed pixels */}
        <div className="absolute left-1/2 top-[28%] h-[420px] w-[min(92vw,620px)] -translate-x-1/2 rounded-full bg-purple-600/10 blur-[120px]" />
        <div className="absolute right-[12%] top-[12%] h-[380px] w-[min(70vw,500px)] rounded-full bg-indigo-600/10 blur-[110px]" />
        <div className="absolute bottom-[18%] left-[8%] h-[320px] w-[min(60vw,400px)] rounded-full bg-indigo-500/10 blur-[100px]" />
        {/* Melt into the next section instead of ending on a hard line */}
        <div className="absolute inset-x-0 bottom-0 h-44 bg-linear-to-t from-[#050510] to-transparent" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center px-5 pb-20 pt-36 text-center sm:px-8 sm:pb-24 sm:pt-40 lg:pt-44">
        {/* Live badge */}
        <div className="mb-7 inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-[13px] font-semibold tracking-wide text-purple-100 shadow-[0_0_0_1px_rgba(147,51,234,0.08)] backdrop-blur-sm sm:mb-9 sm:px-5">
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)] motion-safe:animate-pulse" />
          <span className="leading-snug">Fixed prices · Published upfront · UK-based</span>
        </div>

        {/* Headline */}
        <h1 className="mb-6 max-w-4xl text-balance text-[clamp(2.6rem,7.5vw,5.5rem)] font-black leading-[1.02] tracking-[-0.035em] text-white sm:mb-7">
          Websites, apps &amp; AI
          <br className="hidden sm:block" />{" "}
          <span className="bg-linear-to-br from-[#C084FC] via-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
            for UK businesses.
          </span>
        </h1>

        {/* Subline */}
        <p className="mb-6 max-w-3xl text-pretty text-lg font-light leading-relaxed text-white/70 sm:text-xl">
          Websites, apps, AI automation, SEO and e-commerce at published fixed
          prices — what we quote is what you pay, with no hourly billing. Starter
          websites from{" "}
          <span className="font-semibold text-white">{gbp(WEBSITE_FROM)}</span>;
          full platforms, apps and stores price from the same list.
        </p>

        {/* Guarantee claim */}
        <p className="inline-flex max-w-full items-center justify-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-center text-sm font-semibold leading-snug text-emerald-200">
          <TrendingUp className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
          <span>Late delivery? 10% of the fee back per week, up to 50% — in writing.</span>
        </p>

        {/* CTAs */}
        <div className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          <a
            href="/book-consultation"
            onClick={() => trackCTAClick("Get Free Strategy Session", "hero")}
            className="group relative inline-flex min-h-[52px] items-center justify-center gap-3 overflow-hidden rounded-2xl bg-linear-to-r from-[#9333EA] to-[#4F46E5] px-7 py-4 text-base font-bold text-white shadow-[0_10px_36px_rgba(147,51,234,0.35)] transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050510] sm:text-lg"
          >
            <Calendar className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Book a Free Strategy Call</span>
            <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
          <a
            href="/bundle-builder"
            onClick={() => trackCTAClick("Build Your Bundle", "hero")}
            aria-label="Build your bundle and save up to 25%"
            className="inline-flex min-h-[52px] flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl border border-white/15 bg-white/[0.04] px-7 py-4 text-base font-semibold text-white backdrop-blur-sm transition hover:border-purple-400/50 hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050510]"
          >
            <Package className="h-5 w-5 shrink-0 text-[#C084FC]" aria-hidden="true" />
            <span>Build Your Bundle</span>
            <span className="rounded-full bg-[#9333EA]/20 px-2.5 py-1 text-xs font-bold text-purple-100">
              Save up to 25%
            </span>
          </a>
        </div>

        <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-white/55">
          <span>Free 30-minute call</span>
          <span aria-hidden="true">·</span>
          <span>No obligation</span>
          <span aria-hidden="true">·</span>
          <span>Fixed-price quote before work starts</span>
        </p>

        {/* Quick links — the flagship services, no scrolling to find them */}
        <nav
          aria-label="Popular services"
          className="mb-10 mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-2"
        >
          <span className="sr-only">Popular services:</span>
          {[
            ["Websites", "/services/website-design"],
            ["Apps", "/services/mobile-apps"],
            ["AI Automation", "/services/ai-automation"],
            ["E-Commerce", "/services/e-commerce"],
            ["SEO", "/services/seo-marketing"],
          ].map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="group inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-white/70 backdrop-blur-sm transition hover:border-purple-400/40 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
            >
              {label}
              <ArrowUpRight
                className="h-3.5 w-3.5 opacity-60 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          ))}
        </nav>

        {/* Fact strip — METRICS from data/business.ts: only numbers the owner can
            verify, rendered as final values, not animated from invented ones. */}
        <dl className="grid w-full max-w-4xl grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.35)] sm:grid-cols-4">
          {HERO_FACTS.map((m) => (
            <div key={m.label} className="bg-[#070714]/95 px-5 py-5 sm:px-6 sm:py-6">
              <div className="flex flex-col items-center text-center">
                <dt className="order-2 mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55 sm:text-xs">
                  {m.label}
                </dt>
                <dd className="order-1 text-3xl font-black tabular-nums text-white sm:text-4xl">
                  {m.value}
                  {m.suffix}
                </dd>
              </div>
            </div>
          ))}
        </dl>

        {/* Scroll indicator */}
        <button
          type="button"
          onClick={() => go("services")}
          aria-label="Scroll to services section"
          className="group mx-auto mt-10 flex flex-col items-center gap-2 rounded-full px-3 py-2 text-white/50 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em]">
            Explore services
          </span>
          <span className="h-10 w-px bg-linear-to-b from-transparent to-white/25 transition group-hover:to-purple-300/70" />
          <ChevronDown className="h-4 w-4 transition group-hover:translate-y-0.5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

// ─── SCROLL ANIMATION HOOK ───────────────────────────────────────────────────
function useScrollAnimation() {
  const [visibleCards, setVisibleCards] = useState(new Set());
  const cardRefs = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.dataset.index);
            setVisibleCards((prev) => new Set([...prev, index]));
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 },
    );

    cardRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return { visibleCards, cardRefs };
}

// ─── SERVICES ────────────────────────────────────────────────────────────────
function Services() {
  const { visibleCards, cardRefs } = useScrollAnimation();
  /* The six flagship cards above are the way in; the other nine canonical
     services get a compact row underneath, so "15 services" is true on the
     surface and not just in the copy beside the heading. */
  const featuredIds = [
    "web-development",
    "mobile-app-development",
    "ai-chatbot-integration",
    "seo-marketing",
    "ecommerce-development",
    "automation-workflows",
  ];
  const alsoAvailable = ALL_SERVICES.filter((s) => !featuredIds.includes(s.id)).map(
    (s) => ({
      ...s,
      cheapest: s.tiers.reduce((lo, t) => (t.price < lo.price ? t : lo), s.tiers[0]),
    })
  );

  return (
    <section
      id="services"
      className="py-20 sm:py-24 border-t border-white/5 px-4 sm:px-6 bg-[#050510] relative overflow-hidden"
    >
      {/* Background elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          style={{
            position: "absolute",
            top: "20%",
            left: "50%",
            transform: "translateX(-50%)",
            width: 800,
            height: 400,
            background: "rgba(147,51,234,0.04)",
            borderRadius: "50%",
            filter: "blur(120px)",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-[#C084FC] text-xs font-bold tracking-[0.2em] uppercase mb-4">
              Services
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-[1.05]">
              What services
              <br />
              <span className="text-white/55">do we offer?</span>
            </h2>
          </div>
          <p className="text-white/65 max-w-md text-sm leading-relaxed">
            {SERVICE_COUNT} services and {TIER_COUNT} fixed-price tiers. One
            team. What we quote is what you pay.
          </p>
        </div>

        {/* Direct answer first: one self-contained passage saying what
            SiteBuildUp is and what it sells, before the cards. */}
        <p className="text-white/70 text-base leading-relaxed max-w-3xl mb-10">
          SiteBuildUp is a UK-based digital agency offering {SERVICE_LIST_TEXT}.
          Every service has a published fixed price before you enquire, and the
          next step is a free 30-minute strategy call — no hourly billing, ever.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((s, idx) => {
            const Icon = s.icon;
            return (
              <a
                key={s.id}
                href={s.href}
                ref={(el) => (cardRefs.current[idx] = el)}
                data-index={idx}
                className="group relative rounded-3xl p-8 border border-white/10 hover:border-white/20 transition-all duration-300 flex flex-col gap-5"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  backdropFilter: "blur(16px)",
                  opacity: visibleCards.has(idx) ? 1 : 0,
                  transform: visibleCards.has(idx)
                    ? "translateY(0)"
                    : "translateY(30px)",
                  transition: `all 0.6s ease ${idx * 0.1}s`,
                }}
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`w-12 h-12 rounded-xl bg-linear-to-br ${s.gradient} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-white/50 text-xs font-mono">
                    From £{s.from.toLocaleString()}
                    {s.fromSuffix ?? ""}
                  </span>
                </div>
                <div className="flex-1">
                  <h3 className="text-white font-bold text-lg mb-2">
                    {s.title}
                  </h3>
                  <p className="text-white/65 text-sm leading-relaxed">
                    {s.desc}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-white/50 group-hover:text-[#9333EA] transition-colors text-sm font-medium">
                  Learn more{" "}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </a>
            );
          })}
        </div>

        {alsoAvailable.length > 0 && (
          <div className="mt-10">
            <p className="text-white/50 text-xs font-bold tracking-[0.2em] uppercase text-center mb-4">
              Also available — same fixed-price rule
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {alsoAvailable.map((s) => (
                <a
                  key={s.id}
                  href={s.href}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/3 border border-white/10 text-sm text-white/70 hover:text-white hover:border-[#9333EA]/50 transition-all"
                >
                  {s.name}
                  <span className="text-white/50 text-xs">
                    from {gbp(s.cheapest.price)}
                    {s.cheapest.priceNote === "/month" ? "/mo" : ""}
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="/services"
            className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white/70 hover:text-white hover:border-white/20 px-8 py-3.5 rounded-2xl font-semibold text-sm transition-all"
          >
            View All Services & Pricing <ArrowRight className="w-4 h-4" />
          </a>
          <a
            href="/book-consultation"
            className="flex items-center justify-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-3.5 rounded-2xl font-semibold text-sm hover:opacity-90 transition-all shadow-lg shadow-purple-900/30"
          >
            Get a Quote <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}

// ─── PROCESS ─────────────────────────────────────────────────────────────────
function Process() {
  return (
    <section className="py-20 sm:py-24 border-t border-white/5 bg-[#050510] relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_35%_at_50%_100%,rgba(147,51,234,0.05),transparent)]" />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-16">
          <p className="text-[#C084FC] text-xs font-bold tracking-[0.2em] uppercase mb-4">
            How It Works
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-4">
            What happens
            <br />
            after you enquire?
          </h2>
          <p className="text-white/65 max-w-md mx-auto text-sm">
            From your first call to launch day — here's exactly what working
            with us looks like.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PROCESS.map(({ icon: Icon, n, title, desc }, i) => (
            <div
              key={n}
              className="bg-white/3 border border-white/8 rounded-2xl p-6 hover:bg-white/5 hover:border-white/12 transition-all flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-xl bg-linear-to-br from-[#9333EA] to-[#4F46E5] flex items-center justify-center">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <span className="text-white/8 text-5xl font-black font-mono leading-none">
                  {n}
                </span>
              </div>
              <div>
                <h3 className="text-white font-bold text-sm mb-2">{title}</h3>
                <p className="text-white/65 text-xs leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <p className="text-white/55 text-sm mb-5">
            Most projects kick off within 5 business days of signing off.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-3.5 rounded-2xl font-bold text-sm hover:opacity-90 transition-all shadow-lg shadow-purple-900/25"
          >
            Start Your Project <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}

// ─── FEATURED WORK ───────────────────────────────────────────────────────────
function FeaturedWork() {
  /* This section used to be "Results That Speak For Themselves": a stats row of
     invented figures above three invented case studies, then "50+ projects across
     12 industries". A portfolio that has to invent its proof is worse than a
     portfolio with nothing in it, so it says what it has. */
  return (
    <section id="work" className="py-20 sm:py-24 border-t border-white/5 bg-[#050510] relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-[#9333EA]/10 blur-[100px] rounded-full pointer-events-none" />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 relative z-10 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#9333EA]/10 border border-[#9333EA]/20 mb-4">
          <Rocket className="w-4 h-4 text-[#9333EA]" />
          <span className="text-[#C084FC] text-xs font-bold tracking-[0.2em] uppercase">Our work</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
          Work we can{" "}
          <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
            point to
          </span>
        </h2>
        <p className="text-white/60 max-w-xl mx-auto text-base mb-8">
          We publish a case study when the client is named, the site is live, and
          the result was measured a way we can explain. Nothing is published yet.
          Ask on the call and we will show you the work itself, and put you in touch
          with clients who will tell you how it went.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="/book-consultation"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-white bg-linear-to-r from-[#9333EA] to-[#4F46E5] hover:opacity-90 hover:scale-105 transition-all shadow-xl shadow-purple-900/30"
          >
            Book the free 30-minute call <ArrowRight className="w-5 h-5" />
          </a>
          <a
            href="/contact"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-white bg-white/10 border border-white/20 hover:bg-white/20 transition-colors"
          >
            Ask for references
          </a>
        </div>
      </div>
    </section>
  );
}

// ─── ROI CALCULATOR ──────────────────────────────────────────────────────────
function ROICalc() {
  const [visitors, setVisitors] = useState(10000);
  const [conv, setConv] = useState(2);
  const [order, setOrder] = useState(250);
  const [spend, setSpend] = useState(2995);

  const curRev = visitors * (conv / 100) * order;
  const projRev = visitors * ((conv * 1.5) / 100) * order;
  const extra = projRev - curRev;
  const roi = spend > 0 ? Math.round(((extra * 12 - spend) / spend) * 100) : 0;

  const sliders = [
    {
      label: "Monthly website visitors",
      val: visitors,
      set: setVisitors,
      min: 500,
      max: 100000,
      step: 500,
      fmt: (v) => v.toLocaleString(),
    },
    {
      label: "Current conversion rate",
      val: conv,
      set: setConv,
      min: 0.5,
      max: 10,
      step: 0.5,
      fmt: (v) => `${v}%`,
    },
    {
      label: "Average order value",
      val: order,
      set: setOrder,
      min: 25,
      max: 5000,
      step: 25,
      fmt: (v) => `£${v}`,
    },
    {
      label: "Investment in SiteBuildUp",
      val: spend,
      set: setSpend,
      min: 995,
      max: 15000,
      step: 500,
      fmt: (v) => `£${v.toLocaleString()}`,
    },
  ];

  return (
    <section id="roi" className="py-20 sm:py-24 border-t border-white/5 bg-[#050510] relative">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(147,51,234,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(147,51,234,0.025)_1px,transparent_1px)] bg-[size:60px_60px]" />
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14">
          <p className="text-[#C084FC] text-xs font-bold tracking-[0.2em] uppercase mb-4">
            ROI Calculator
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-4">
            See your potential return
          </h2>
          <p className="text-white/65 text-sm max-w-lg mx-auto">
            Adjust the sliders with your own numbers. This is rough maths, not
            a promise — it assumes your conversion rate improves by half, and
            what you actually get depends on your market, offer and traffic.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-7">
          <div className="bg-white/3 border border-white/8 rounded-3xl p-7 space-y-7">
            {sliders.map(({ label, val, set, min, max, step, fmt }) => (
              <div key={label}>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-white/45 text-xs leading-tight max-w-[60%]">
                    {label}
                  </span>
                  <span className="text-white font-bold text-sm bg-white/5 border border-white/8 px-3 py-1 rounded-lg">
                    {fmt(val)}
                  </span>
                </div>
                <input
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={val}
                  onChange={(e) => set(Number(e.target.value))}
                  className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-white/10"
                  style={{ accentColor: "#9333EA" }}
                />
                <div className="flex justify-between mt-1.5">
                  <span className="text-white/60 text-[10px]">{fmt(min)}</span>
                  <span className="text-white/60 text-[10px]">{fmt(max)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-4">
            <div className="bg-linear-to-br from-[#9333EA]/10 to-[#4F46E5]/5 border border-[#9333EA]/20 rounded-3xl p-7 flex-1">
              <div className="space-y-5">
                <div>
                  <div className="text-white/65 text-xs mb-1.5">
                    Current monthly revenue
                  </div>
                  <div className="text-2xl font-black text-white">
                    £{Math.round(curRev).toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-white/65 text-xs mb-1.5">
                    Projected monthly revenue
                  </div>
                  <div className="text-4xl font-black text-[#10B981]">
                    £{Math.round(projRev).toLocaleString()}
                  </div>
                  <div className="text-white/50 text-[10px] mt-1">
                    Based on our average 50% conversion improvement
                  </div>
                </div>
                <div className="h-px bg-white/5" />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-white/65 text-xs mb-1">
                      Extra annual revenue
                    </div>
                    <div className="text-xl font-black text-white">
                      £{Math.round(extra * 12).toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-white/65 text-xs mb-1">
                      Estimated ROI
                    </div>
                    <div className="text-xl font-black text-[#9333EA]">
                      {roi > 0 ? `+${roi.toLocaleString()}%` : "—"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <a
              href="/book-consultation"
              className="flex items-center justify-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-4 rounded-2xl font-bold text-sm hover:opacity-90 transition-all shadow-xl shadow-purple-900/25"
            >
              <Calendar className="w-4 h-4" /> Book a Free Strategy Call
            </a>
            <p className="text-white/50 text-xs text-center">
              Illustrative only — not a projection or a promise of results.
            </p>
          </div>
        </div>
      </div>
      <style jsx global>{`
        input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:#9333EA;cursor:pointer;border:2px solid #fff;box-shadow:0 0 0 3px rgba(147,51,234,.25);}
        input[type=range]::-moz-range-thumb{width:16px;height:16px;border-radius:50%;background:#9333EA;cursor:pointer;border:2px solid #fff;}
      `}</style>
    </section>
  );
}

// ─── COMPARISON ──────────────────────────────────────────────────────────────
function Comparison() {
  const Tick = () => <CheckCircle className="w-4 h-4 text-[#10B981] mx-auto" />;
  const Cross = () => <X className="w-4 h-4 text-white/45 mx-auto" />;
  const cell = (v) =>
    v === true ? (
      <Tick />
    ) : v === false ? (
      <Cross />
    ) : (
      <span className="text-white/55 text-xs block text-center">{v}</span>
    );

  return (
    <section className="py-20 sm:py-24 border-t border-white/5 bg-[#050510]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14">
          <p className="text-[#C084FC] text-xs font-bold tracking-[0.2em] uppercase mb-4">
            Why Choose Us
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-4">
            Why not a freelancer
            <br />
            or a big agency?
          </h2>
          <p className="text-white/65 text-sm max-w-md mx-auto">
            Based on research into the UK digital agency market — here's how
            SiteBuildUp compares.
          </p>
        </div>

        <div className="bg-white/2 border border-white/8 rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[560px]">
          <div className="grid grid-cols-4 border-b border-white/5">
            <div className="p-4 sm:p-5 text-white/55 text-xs font-medium">
              Feature
            </div>
            <div className="p-4 sm:p-5 text-center bg-linear-to-b from-[#9333EA]/10 to-transparent">
              <div className="text-white font-bold text-sm">SiteBuildUp</div>
              <div className="text-[#9333EA] text-[10px] font-bold">
                Recommended
              </div>
            </div>
            <div className="p-4 sm:p-5 text-center">
              <div className="text-white/65 text-xs">Freelancer</div>
            </div>
            <div className="p-4 sm:p-5 text-center">
              <div className="text-white/65 text-xs">Big Agency</div>
            </div>
          </div>
          {COMPARE_ROWS.map((r, i) => (
            <div
              key={r.f}
              className={`grid grid-cols-4 border-b border-white/5 last:border-0 ${i % 2 ? "bg-white/[0.01]" : ""}`}
            >
              <div className="p-3 sm:p-4 text-white/65 text-xs leading-snug flex items-center">
                {r.f}
              </div>
              <div className="p-3 flex items-center justify-center bg-[#9333EA]/3">
                {cell(r.us)}
              </div>
              <div className="p-3 flex items-center justify-center">
                {cell(r.free)}
              </div>
              <div className="p-3 flex items-center justify-center">
                {cell(r.big)}
              </div>
            </div>
          ))}
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="sm:hidden text-white/65 text-xs mb-4">
            Swipe sideways to see the full comparison →
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-3.5 rounded-2xl font-bold text-sm hover:opacity-90 transition-all"
          >
            Start with SiteBuildUp <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}

// ─── PRICING ─────────────────────────────────────────────────────────────────
function Pricing() {
  const [activeTab, setActiveTab] = useState("web-development");
  const [showBundles, setShowBundles] = useState(false);

  // Compact curated tabs — one service shown at a time instead of 20+
  // stacked sections (audit: homepage pricing required excessive scrolling).
  const tabs = [
    { id: "web-development", label: "Websites" },
    { id: "mobile-app-development", label: "Apps" },
    { id: "ai-chatbot-integration", label: "AI Automation" },
    { id: "seo-marketing", label: "SEO" },
    { id: "ecommerce-development", label: "E-Commerce" },
  ];

  const activeService = ALL_SERVICES.find((s) => s.id === activeTab);
  const otherServices = ALL_SERVICES.filter(
    (s) => !tabs.some((t) => t.id === s.id),
  );

  const fmt = (price) => {
    if (price >= 1000000) return `£${(price / 1000000).toFixed(1)}M`;
    if (price >= 1000)
      return `£${(price / 1000).toFixed(price % 1000 === 0 ? 0 : 1)}k`;
    return `£${price.toLocaleString()}`;
  };

  return (
    <section id="pricing" className="py-20 sm:py-24 border-t border-white/5 bg-[#050510]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <p className="text-[#C084FC] text-xs font-bold tracking-[0.2em] uppercase mb-4">
            Pricing
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-4">
            How much
            <br />
            <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              does it cost?
            </span>
          </h2>
          <p className="text-white/65 text-sm max-w-lg mx-auto mb-8">
            Websites from {gbp(WEBSITE_FROM)} — starter, business and custom
            tiers, all published. Every service lists its price the same way:
            pick a category to compare, or open the full pricing page.
          </p>
          <div className="flex flex-wrap justify-center gap-2 mb-4">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setShowBundles(false);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === tab.id && !showBundles
                    ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white shadow-lg"
                    : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white border border-white/10"
                }`}
              >
                {tab.label}
              </button>
            ))}
            <button
              onClick={() => setShowBundles(true)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                showBundles
                  ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white shadow-lg"
                  : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white border border-white/10"
              }`}
            >
              Bundles
            </button>
          </div>
        </div>

        {showBundles && (
          <div>
            <p className="text-center text-white/50 text-sm mb-8">
              Bundle multiple services and save up to 25%.
            </p>
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {PREMADE_BUNDLES.map((bundle) => (
                <div
                  key={bundle.id}
                  className="relative bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-[#9333EA]/40 hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="absolute -top-3 left-5">
                    <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white text-xs font-bold px-3 py-1 rounded-full">
                      {bundle.badge}
                    </span>
                  </div>
                  <h3 className="text-white font-black text-xl mt-2 mb-1">
                    {bundle.name}
                  </h3>
                  <p className="text-white/50 text-sm mb-4">{bundle.tagline}</p>
                  <div className="flex items-end gap-3 mb-1">
                    <div className="text-4xl font-black text-white">
                      £{bundle.bundlePrice.toLocaleString()}
                    </div>
                    <div className="text-white/60 text-xs line-through mb-1">
                      £{bundle.originalPrice.toLocaleString()}
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 bg-green-500/15 border border-green-500/25 text-green-400 text-xs px-2.5 py-1 rounded-full font-semibold mb-5">
                    Save £{bundle.saving.toLocaleString()}
                  </div>
                  <ul className="space-y-2 mb-4">
                    {bundle.includes.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs text-white/70"
                      >
                        <CheckCircle className="w-3 h-3 text-green-400 shrink-0 mt-0.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <p className="text-white/60 text-xs mb-4">
                    ⏱ {bundle.deliveryWeeks} weeks delivery
                  </p>
                  <a
                    href="/book-consultation"
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white hover:opacity-90 transition-opacity"
                  >
                    {bundle.cta} <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {!showBundles && activeService && (
          <div>
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <div>
                <div
                  className={`inline-block text-xs font-bold px-3 py-1 rounded-full bg-linear-to-r ${activeService.gradient} text-white mb-2`}
                >
                  {activeService.isMonthly
                    ? "Monthly Plans"
                    : "One-off Packages"}
                </div>
                <h3 className="text-2xl font-black text-white">
                  {activeService.name}
                </h3>
                <p className="text-white/50 text-sm">{activeService.tagline}</p>
              </div>
              {activeService.href && (
                <a
                  href={activeService.href}
                  className="text-[#9333EA] text-sm font-semibold hover:text-[#a855f7] flex items-center gap-1 transition-colors"
                >
                  Full details <ArrowRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
            <div
              className={`grid grid-cols-1 ${
                activeService.tiers.length === 2
                  ? "md:grid-cols-2 max-w-3xl"
                  : "md:grid-cols-3"
              } gap-5`}
            >
              {activeService.tiers.map((tier, i) => {
                const popIdx = activeService.tiers.findIndex(
                  (t) => t.badge === "Most Popular" || t.badge === "Best Value",
                );
                const safeIdx = popIdx === -1 ? 1 : popIdx;
                const isPopular = i === safeIdx;
                const isBespoke =
                  tier.badge === "Bespoke" || tier.badge === "Enterprise";
                return (
                  <div
                    key={tier.name}
                    className={`relative flex flex-col rounded-2xl border transition-all duration-300 hover:-translate-y-1 ${
                      isPopular
                        ? "border-[#9333EA] bg-linear-to-b from-[#9333EA]/15 to-[#4F46E5]/5 shadow-2xl shadow-purple-900/20"
                        : "border-white/10 bg-white/5 hover:border-white/20"
                    }`}
                  >
                    {tier.badge && (
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                        <span
                          className={`text-white text-[10px] font-bold px-3 py-1.5 rounded-full whitespace-nowrap ${
                            isBespoke
                              ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5]"
                              : "bg-linear-to-r from-[#9333EA] to-[#4F46E5]"
                          }`}
                        >
                          {tier.badge}
                        </span>
                      </div>
                    )}
                    <div className="p-5 flex-1">
                      <h4 className="text-white font-black text-lg mb-1">
                        {tier.name}
                      </h4>
                      <div className="flex items-baseline gap-1 mb-3">
                        <span className="text-3xl font-black text-white">
                          {fmt(tier.price)}
                        </span>
                        <span className="text-white/65 text-xs">
                          {tier.priceNote}
                        </span>
                      </div>
                      {tier.timeline && (
                        <p className="text-white/65 text-xs mb-3">
                          ⏱ {tier.timeline}
                        </p>
                      )}
                      <div className="space-y-2">
                        {tier.features.slice(0, 6).map((f) => (
                          <div
                            key={f}
                            className="flex items-start gap-2 text-xs text-white/75"
                          >
                            <CheckCircle className="w-3 h-3 text-green-400 shrink-0 mt-0.5" />
                            {f}
                          </div>
                        ))}
                        {tier.features.length > 6 && (
                          <p className="text-white/60 text-xs">
                            +{tier.features.length - 6} more included
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="px-5 pb-5">
                      <a
                        href="/book-consultation"
                        className={`w-full flex items-center justify-center gap-1.5 py-3 rounded-xl font-bold text-xs transition-all ${
                          isPopular
                            ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white hover:opacity-90"
                            : isBespoke
                              ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white hover:opacity-90"
                              : "bg-white/8 text-white hover:bg-white/15 border border-white/10"
                        }`}
                      >
                        {isBespoke ? "Get Custom Quote" : "Get Started"}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
            {/* Compact index of the other 15+ services — no scrolling wall */}
            <div className="mt-10 pt-8 border-t border-white/5">
              <p className="text-white/65 text-xs font-semibold uppercase tracking-wider mb-4">
                Also available
              </p>
              <div className="flex flex-wrap gap-2">
                {otherServices.map((s) => (
                  <a
                    key={s.id}
                    href={s.href || "/pricing"}
                    className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white/60 text-xs hover:text-white hover:border-[#9333EA]/40 transition-colors"
                  >
                    {s.name} · from{" "}
                    {fmt(Math.min(...s.tiers.map((t) => t.price)))}
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="mt-14 bg-white/3 border border-white/8 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <p className="text-white font-bold mb-1">
              Not sure which package fits?
            </p>
            <p className="text-white/50 text-sm">
              Book a free 30-min call — we'll recommend the right option for
              your budget.
            </p>
          </div>
          <div className="flex gap-3 shrink-0">
            <a
              href="/pricing"
              className="px-5 py-3 bg-white/10 text-white rounded-xl font-semibold text-sm hover:bg-white/15 transition-colors whitespace-nowrap"
            >
              Full Pricing Page
            </a>
            <a
              href="/book-consultation"
              className="px-5 py-3 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              Free Consultation
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── BLOG ─────────────────────────────────────────────────────────────────────
function Blog() {
  const posts = [
    {
      title: "AI Automation Tools Every Business Needs in 2026",
      cat: "AI & Automation",
      time: "5 min",
      href: "/blog/ai-automation-tools-2025",
      img: "https://images.unsplash.com/photo-1677442136019-21780ecad979?w=700&q=75",
      date: "Jan 2026",
    },
    {
      title: "Mobile App vs Web App: Which Does Your Business Need?",
      cat: "Mobile",
      time: "4 min",
      href: "/blog/mobile-app-vs-web-app-2025",
      img: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=700&q=75",
      date: "Feb 2026",
    },
    {
      title: "How Much Does a Custom Website Cost in the UK? (2026)",
      cat: "Web Design",
      time: "6 min",
      href: "/blog/how-much-does-custom-website-cost-uk-2025",
      img: "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=700&q=75",
      date: "Feb 2026",
    },
  ];

  return (
    <section id="blog" className="py-20 sm:py-24 border-t border-white/5 bg-[#050510]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-[#C084FC] text-xs font-bold tracking-[0.2em] uppercase mb-4">
              Insights
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white">
              Latest from the blog
            </h2>
          </div>
          <a
            href="/blog"
            className="flex items-center gap-2 text-white/60 hover:text-white text-sm font-medium transition-colors shrink-0"
          >
            All articles <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {posts.map((p) => (
            <a
              key={p.href}
              href={p.href}
              className="group bg-white/3 border border-white/8 rounded-2xl overflow-hidden hover:bg-white/5 hover:border-white/12 transition-all"
            >
              <div className="aspect-video overflow-hidden">
                <img
                  src={p.img}
                  alt={p.title}
                  className="w-full h-full object-cover opacity-55 group-hover:opacity-75 group-hover:scale-105 transition-all duration-500"
                  loading="lazy"
                />
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-[10px] font-bold text-[#9333EA] bg-[#9333EA]/10 px-2.5 py-0.5 rounded-full">
                    {p.cat}
                  </span>
                  <span className="text-white/50 text-[10px]">
                    {p.date} · {p.time} read
                  </span>
                </div>
                <h3 className="text-white/70 font-semibold text-sm leading-snug group-hover:text-white transition-colors">
                  {p.title}
                </h3>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────
function FAQ() {
  const [open, setOpen] = useState(null);

  /* FAQPage schema mirrors the visible FAQS exactly — same source array,
     so the structured data can never claim more than the page shows. */
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };

  return (
    <section className="py-20 sm:py-24 border-t border-white/5 bg-[#050510]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-4">
            Frequently asked questions
          </h2>
          <p className="text-white/65 text-sm">
            Everything you need to know before working with us.
          </p>
        </div>
        <div className="space-y-2">
          {FAQS.map((faq, i) => (
            <div
              key={i}
              className={`border rounded-2xl transition-all ${open === i ? "border-[#9333EA]/25 bg-[#9333EA]/5" : "border-white/6 bg-white/2 hover:border-white/10"}`}
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 text-left"
              >
                <span className="text-white/75 font-medium text-sm sm:text-base leading-snug">
                  {faq.q}
                </span>
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all ${open === i ? "bg-[#9333EA] text-white" : "bg-white/5 text-white/60"}`}
                >
                  {open === i ? (
                    <Minus className="w-3 h-3" />
                  ) : (
                    <Plus className="w-3 h-3" />
                  )}
                </div>
              </button>
              {open === i && (
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 text-white/65 text-sm leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CONTACT ─────────────────────────────────────────────────────────────────
function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    service: "",
    message: "",
  });
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/contact/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          service: form.service || "General Enquiry",
        }),
      });
      if (!res.ok) throw new Error();
      setStatus("ok");
      setForm({ name: "", email: "", phone: "", service: "", message: "" });
    } catch {
      setStatus("err");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-20 sm:py-24 border-t border-white/5 bg-[#050510] relative overflow-hidden"
    >
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-[#9333EA]/4 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-16">
          <p className="text-[#C084FC] text-xs font-bold tracking-[0.2em] uppercase mb-6">
            Free Strategy Call
          </p>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.02] mb-5">
            Let's build something
            <br />
            <span className="bg-linear-to-br from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              extraordinary.
            </span>
          </h2>
          <p className="text-white/65 text-lg max-w-xl mx-auto">
            Tell us about your project. We'll come back within 24 hours with a
            transparent, fixed-price quote.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-7 items-start">
          {/* Left sidebar */}
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white/3 border border-white/8 rounded-2xl p-6">
              <h3 className="text-white font-bold text-sm mb-5">
                Get in touch directly
              </h3>
              <div className="space-y-4">
                {[
                  {
                    icon: Phone,
                    label: "Call",
                    val: "+44 (0) 7842 630 368",
                    href: "tel:+447842630368",
                    col: "#9333EA",
                  },
                  {
                    icon: Mail,
                    label: "Email",
                    val: "hello@sitebuildup.co.uk",
                    href: "mailto:hello@sitebuildup.co.uk",
                    col: "#9333EA",
                  },
                  {
                    icon: MessageCircle,
                    label: "WhatsApp",
                    val: "Message us instantly",
                    href: "https://wa.me/447842630368",
                    col: "#25D366",
                  },
                ].map(({ icon: Icon, label, val, href, col }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 group"
                  >
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center transition-all"
                      style={{
                        background: `${col}18`,
                        border: `1px solid ${col}30`,
                      }}
                    >
                      <Icon className="w-4 h-4" style={{ color: col }} />
                    </div>
                    <div>
                      <div className="text-white/55 text-[10px]">{label}</div>
                      <div className="text-white text-sm font-medium group-hover:text-white/80 transition-colors">
                        {val}
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            <div className="bg-linear-to-br from-[#9333EA]/10 to-[#4F46E5]/5 border border-[#9333EA]/20 rounded-2xl p-5 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#9333EA] mt-0.5 shrink-0" />
              <div>
                <div className="text-white font-bold text-sm mb-1">
                  Free Strategy Session
                </div>
                <div className="text-white/65 text-xs leading-relaxed">
                  Free — zero obligation, no hard sell. Just honest advice
                  on growing your business online.
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                ["< 24 hr", "Response time"],
                ["2019", "Founded"],
                ["15", "Fixed-price services"],
                ["£0", "Consultation"],
              ].map(([v, l]) => (
                <div
                  key={l}
                  className="bg-white/3 border border-white/6 rounded-xl p-4"
                >
                  <div className="text-white font-black text-lg">{v}</div>
                  <div className="text-white/55 text-[10px]">{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-3 bg-white/3 border border-white/8 rounded-3xl p-7 sm:p-9">
            {status === "ok" ? (
              <div className="flex flex-col items-center justify-center py-14 text-center">
                <div className="w-16 h-16 rounded-full bg-[#10B981]/10 border border-[#10B981]/20 flex items-center justify-center mb-5">
                  <CheckCircle className="w-8 h-8 text-[#10B981]" />
                </div>
                <h3 className="text-white font-black text-2xl mb-2">
                  Message received!
                </h3>
                <p className="text-white/65 text-sm max-w-xs">
                  We'll review your project and respond within 24 hours with
                  ideas and a clear quote.
                </p>
                <button
                  onClick={() => setStatus(null)}
                  className="mt-7 text-[#9333EA] text-sm hover:underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <div className="mb-6">
                  <h3 className="text-white font-black text-xl mb-1">
                    Get your free quote
                  </h3>
                  <p className="text-white/55 text-xs">
                    Most projects come in under £5,000. Always transparent.
                  </p>
                </div>

                {status === "err" && (
                  <div className="bg-red-500/8 border border-red-500/15 rounded-xl p-3 text-red-400 text-sm">
                    Something went wrong. Please call us on +44 7842 630 368.
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    ["Full Name", "name", "text", "John Smith", true],
                    [
                      "Email Address",
                      "email",
                      "email",
                      "john@company.com",
                      true,
                    ],
                  ].map(([label, key, type, ph, req]) => (
                    <div key={key}>
                      <label className="text-white/65 text-[10px] tracking-wider uppercase mb-1.5 block">
                        {label}
                        {req && " *"}
                      </label>
                      <input
                        type={type}
                        required={req}
                        value={form[key]}
                        placeholder={ph}
                        onChange={(e) =>
                          setForm({ ...form, [key]: e.target.value })
                        }
                        className="w-full px-4 py-3 bg-white/5 border border-white/8 rounded-xl text-white text-sm placeholder-white/15 focus:outline-hidden focus:border-[#9333EA]/40 focus:ring-1 focus:ring-[#9333EA]/15 transition-all"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-white/65 text-[10px] tracking-wider uppercase mb-1.5 block">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      placeholder="+44 7XXX XXX XXX"
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      className="w-full px-4 py-3 bg-white/5 border border-white/8 rounded-xl text-white text-sm placeholder-white/15 focus:outline-hidden focus:border-[#9333EA]/40 focus:ring-1 focus:ring-[#9333EA]/15 transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-white/65 text-[10px] tracking-wider uppercase mb-1.5 block">
                      Service Needed
                    </label>
                    <select
                      value={form.service}
                      onChange={(e) =>
                        setForm({ ...form, service: e.target.value })
                      }
                      className="w-full px-4 py-3 bg-white/5 border border-white/8 rounded-xl text-white text-sm focus:outline-hidden focus:border-[#9333EA]/40 transition-all"
                    >
                      <option value="" className="bg-[#050510]">
                        Select a service...
                      </option>
                      {[
                        "Website Design",
                        "Mobile App",
                        "AI Automation",
                        "SEO & Marketing",
                        "E-Commerce",
                        "Business Automation",
                        "Not sure yet",
                      ].map((s) => (
                        <option key={s} value={s} className="bg-[#050510]">
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-white/65 text-[10px] tracking-wider uppercase mb-1.5 block">
                    About Your Project *
                  </label>
                  <textarea
                    required
                    value={form.message}
                    rows={4}
                    placeholder="What are you looking to build or achieve? Budget range? Any deadline?"
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-white/5 border border-white/8 rounded-xl text-white text-sm placeholder-white/15 focus:outline-hidden focus:border-[#9333EA]/40 focus:ring-1 focus:ring-[#9333EA]/15 transition-all resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2.5 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-4 rounded-xl font-bold text-sm hover:from-[#7C3AED] hover:to-[#3730A3] transition-all disabled:opacity-60 shadow-xl shadow-purple-900/20"
                >
                  {loading ? (
                    <div
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                      style={{ animation: "spin .7s linear infinite" }}
                    />
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Send My Project Brief — It's
                      Free
                    </>
                  )}
                </button>
                <p className="text-white/55 text-xs text-center">
                  Response within 24 hours. No spam, ever.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
      <style
        jsx
        global
      >{`@keyframes spin{to{transform:rotate(360deg);}}`}</style>
    </section>
  );
}

// ─── PAGE ────────────────────────────────────────────────────────────────────
export default function HomePage() {
  useEffect(() => {
    setupScrollTracking();
    setupTimeTracking();
  }, []);

  return (
    <div className="min-h-screen bg-[#050510]">
      <main>
        <Hero />
        {/* Top imagery — the studio and the work, before the service list */}
        <section aria-label="Inside the studio" className="mx-auto w-full max-w-6xl px-5 pb-4 sm:px-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <PageTopImage
              src="/images/top-webdesign.jpg"
              alt="Website design work on studio monitors in violet light"
              imageClassName="aspect-[16/10] h-full w-full object-cover"
            />
            <PageTopImage
              src="/images/top-apps.jpg"
              alt="Smartphones showing mobile app designs"
              imageClassName="aspect-[16/10] h-full w-full object-cover"
            />
            <PageTopImage
              src="/images/top-ai.jpg"
              alt="AI automation dashboard on a studio wall screen"
              imageClassName="aspect-[16/10] h-full w-full object-cover"
            />
          </div>
        </section>
        <ClientLogosSection />
        <Services />
        <LazySection height="600px">
          <Process />
        </LazySection>
        <LazySection height="600px">
          <FeaturedWork />
        </LazySection>
        <LazySection height="500px">
          <Comparison />
        </LazySection>
        <LazySection height="500px">
          <ROICalc />
        </LazySection>
        <LazySection height="900px">
          <Pricing />
        </LazySection>
        <section aria-labelledby="larger-builds" className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 sm:p-12">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-[#C084FC]">
              Larger organisations
            </p>
            <h2 id="larger-builds" className="max-w-2xl text-3xl font-black leading-tight text-white sm:text-4xl">
              Planning a platform, store or app at bigger scope?
            </h2>
            <p className="mt-4 max-w-3xl leading-relaxed text-white/65">
              The same published fixed prices run all the way up: e-commerce tiers
              to £9,995 and app tiers to £6,995, written proposals and contracts as
              standard, and anything beyond the published tiers quoted fixed in
              writing before work starts. Bundling services saves up to 25%.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="/enterprise"
                className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-[#9333EA] to-[#4F46E5] px-6 py-3 font-bold text-white transition hover:opacity-90"
              >
                For larger organisations <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="/book-consultation"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3 font-semibold text-white transition hover:border-purple-400/50"
              >
                Book a scoping call
              </a>
            </div>
          </div>
        </section>
        <LazySection height="500px">
          <Blog />
        </LazySection>
        <LazySection height="600px">
          <FAQ />
        </LazySection>
        <LazySection height="500px">
          <Contact />
        </LazySection>
      </main>
      <div className="mx-auto w-full max-w-6xl px-5 pb-24 sm:px-8">
        <GuaranteeBadge />
      </div>
    </div>
  );
}
