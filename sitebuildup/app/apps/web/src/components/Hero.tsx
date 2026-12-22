// @ts-nocheck
"use client";

import { useCounterAnimation } from "@/hooks/useCounterAnimation";
import {
  ArrowRight,
  Calendar,
  Smartphone,
  Globe,
  CheckCircle,
  Phone,
  Bot,
  TrendingUp,
  Shield,
  Sparkles,
  Star,
  Play,
  Zap,
  Award,
  Clock,
  Users,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";

const ROTATING_WORDS = [
  "Websites",
  "Mobile Apps",
  "AI Systems",
  "E-Commerce",
  "Automation",
];

/* ── Animated particle canvas ──────────────────────────────────────────── */
function ParticleCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const COLORS = ["#9333EA", "#4F46E5", "#06B6D4", "#8B5CF6"];
    const particles = Array.from({ length: 55 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.8 + 0.4,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      opacity: Math.random() * 0.5 + 0.15,
    }));

    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140) {
            const alpha = (1 - dist / 140) * 0.12;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(147,51,234,${alpha})`;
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
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ opacity: 0.65 }}
    />
  );
}

export default function Hero() {
  const counters = useCounterAnimation({
    projects: 750,
    satisfaction: 98,
    growth: 300,
    clients: 500,
  });

  const [wordIndex, setWordIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setWordIndex((i) => (i + 1) % ROTATING_WORDS.length);
        setFade(true);
      }, 300);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center pt-20 px-4 sm:px-6 overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #050510 0%, #0d0d2b 40%, #0a0a1f 100%)",
      }}
    >
      {/* ── Layered background ── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Particle network canvas */}
        <ParticleCanvas />
        {/* Large glow orbs */}
        <div
          className="absolute top-1/4 right-1/4 w-[700px] h-[700px] rounded-full opacity-[0.08] blur-3xl"
          style={{
            background: "radial-gradient(circle, #9333EA, transparent 70%)",
          }}
        />
        <div
          className="absolute bottom-1/3 left-1/5 w-[450px] h-[450px] rounded-full opacity-[0.06] blur-3xl"
          style={{
            background: "radial-gradient(circle, #4F46E5, transparent 70%)",
          }}
        />
        <div
          className="absolute top-2/3 right-1/3 w-[350px] h-[350px] rounded-full opacity-[0.05] blur-3xl"
          style={{
            background: "radial-gradient(circle, #06B6D4, transparent 70%)",
          }}
        />
        {/* Subtle grid */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgba(147,51,234,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(147,51,234,0.04) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
          }}
        />
        {/* Horizontal scan line */}
        <div
          className="absolute w-full h-px opacity-20"
          style={{
            background:
              "linear-gradient(90deg, transparent, #9333EA, transparent)",
            animation: "scanLine 6s ease-in-out infinite",
            top: "40%",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto w-full">
        {/* Top badge */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 bg-white/5 border border-[#9333EA]/30 rounded-full px-5 py-2 text-sm backdrop-blur-xs">
            <span
              className="w-2 h-2 rounded-full bg-green-400"
              style={{ animation: "heroPulse 2s infinite" }}
            />
            <span className="text-white/70">UK's #1 Digital Agency —</span>
            <span className="text-[#9333EA] font-semibold">
              Now Accepting New Clients
            </span>
          </div>
        </div>

        {/* Main heading */}
        <div className="text-center mb-6">
          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white leading-[1.05] tracking-tight mb-4">
            <span className="block">We Build</span>
            <span
              className="block min-h-[1.1em]"
              style={{
                background: "linear-gradient(90deg, #C084FC, #818CF8, #22D3EE)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                opacity: fade ? 1 : 0,
                transition: "opacity 0.3s ease",
              }}
            >
              {ROTATING_WORDS[wordIndex]}
            </span>
            <span className="block text-white">
              That{" "}
              <em
                className="not-italic"
                style={{
                  background: "linear-gradient(90deg, #10B981, #06B6D4)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Convert
              </em>
            </span>
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl text-white/65 max-w-3xl mx-auto leading-relaxed">
            Enterprise-grade digital solutions for ambitious UK businesses.{" "}
            <span className="text-white font-semibold">Average 300% ROI</span> —
            guaranteed or we work for free.
          </p>
        </div>

        {/* Trust pills */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {[
            { icon: Star, text: "Fixed prices, published", color: "#F59E0B" },
            { icon: Shield, text: "30-Day Money Back", color: "#10B981" },
            { icon: Clock, text: "14-Day Delivery", color: "#06B6D4" },
            { icon: Award, text: "UK-Based Team", color: "#9333EA" },
          ].map(({ icon: Icon, text, color }) => (
            <div
              key={text}
              className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium border backdrop-blur-xs"
              style={{
                backgroundColor: color + "15",
                borderColor: color + "30",
                color,
              }}
            >
              <Icon className="w-4 h-4" />
              <span>{text}</span>
            </div>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <a
            href="/book-consultation"
            className="group relative flex items-center justify-center gap-3 text-white px-8 py-4 rounded-2xl font-bold text-lg overflow-hidden shadow-2xl shadow-purple-900/40 hover:shadow-purple-900/60 transition-all"
            style={{ background: "linear-gradient(135deg, #9333EA, #4F46E5)" }}
          >
            {/* Shimmer effect */}
            <div
              className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)",
              }}
            />
            {/* Glow pulse */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at center, rgba(147,51,234,0.4), transparent 70%)",
                animation: "ctaPulse 2s ease-in-out infinite",
              }}
            />
            <Calendar className="w-5 h-5 relative z-10" />
            <span className="relative z-10">Get Free Strategy Session</span>
            <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
          </a>

          <a
            href="/services"
            className="group flex items-center justify-center gap-3 bg-white/5 border border-white/15 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-white/10 hover:border-white/25 transition-all backdrop-blur-xs"
          >
            <Play className="w-5 h-5 text-[#9333EA]" />
            <span>See Our Work</span>
          </a>
        </div>

        {/* 3-column service cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-5xl mx-auto mb-10">
          {[
            {
              href: "/services/ai-automation",
              icon: Bot,
              label: "AI Automation",
              sub: "Smart Workflows",
              accent: "#06B6D4",
              grad: "from-[#06B6D4] to-[#9333EA]",
            },
            {
              href: "/services/mobile-apps",
              icon: Smartphone,
              label: "Mobile Apps",
              sub: "iOS & Android",
              accent: "#9333EA",
              grad: "from-[#9333EA] to-[#4F46E5]",
            },
            {
              href: "/services/website-design",
              icon: Globe,
              label: "Website Design",
              sub: "High-Converting Sites",
              accent: "#4F46E5",
              grad: "from-[#4F46E5] to-[#06B6D4]",
            },
          ].map(({ href, icon: Icon, label, sub, accent, grad }) => (
            <a
              key={label}
              href={href}
              className="group flex items-center gap-4 p-5 rounded-2xl border transition-all duration-200 hover:scale-[1.02]"
              style={{
                background: "rgba(255,255,255,0.03)",
                borderColor: accent + "30",
              }}
            >
              <div
                className={`bg-linear-to-r ${grad} p-3 rounded-xl shrink-0`}
              >
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 text-left">
                <div className="text-white font-bold text-sm sm:text-base">
                  {label}
                </div>
                <div className="text-white/50 text-xs sm:text-sm">{sub}</div>
              </div>
              <Sparkles
                className="w-4 h-4 opacity-40 group-hover:opacity-100 transition-opacity"
                style={{ color: accent }}
              />
            </a>
          ))}
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-5xl mx-auto mb-10">
          {[
            {
              value: `${counters.projects}+`,
              label: "Projects Delivered",
              icon: Zap,
            },
            {
              value: `${counters.growth}%+`,
              label: "Average Client ROI",
              icon: TrendingUp,
            },
            {
              value: `${counters.satisfaction}%`,
              label: "Satisfaction Rate",
              icon: Star,
            },
            {
              value: `${counters.clients}+`,
              label: "Happy Clients",
              icon: Users,
            },
          ].map(({ value, label, icon: Icon }) => (
            <div
              key={label}
              className="rounded-2xl p-5 text-center border border-white/8"
              style={{ background: "rgba(255,255,255,0.03)" }}
            >
              <Icon className="w-5 h-5 text-[#9333EA] mx-auto mb-2" />
              <div className="text-2xl sm:text-3xl font-black text-white mb-1">
                {value}
              </div>
              <div className="text-white/50 text-xs sm:text-sm">{label}</div>
            </div>
          ))}
        </div>

        {/* Social proof / guarantee strip */}
        <div
          className="max-w-5xl mx-auto rounded-2xl p-5 sm:p-6 border flex flex-col sm:flex-row items-center justify-between gap-4"
          style={{
            background: "rgba(16,185,129,0.07)",
            borderColor: "rgba(16,185,129,0.2)",
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(16,185,129,0.15)" }}
            >
              <Shield className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <div className="text-white font-bold text-sm sm:text-base">
                Free Strategy Session — Worth £497
              </div>
              <div className="text-white/50 text-xs sm:text-sm">
                Custom digital transformation roadmap, zero obligation
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm shrink-0">
            <div className="flex items-center gap-1.5 text-green-400 font-medium">
              <CheckCircle className="w-4 h-4" /> No contracts
            </div>
            <div className="flex items-center gap-1.5 text-green-400 font-medium">
              <CheckCircle className="w-4 h-4" /> No hidden fees
            </div>
          </div>
        </div>

        {/* Bottom trust links */}
        <div className="flex flex-wrap gap-6 justify-center items-center mt-8 text-sm text-white/40">
          <a
            href="/portfolio"
            className="flex items-center gap-1.5 hover:text-white/70 transition-colors"
          >
            <TrendingUp className="w-4 h-4" /> Case Studies
          </a>
          <span className="w-1 h-1 rounded-full bg-white/20" />
          <a
            href="/services"
            className="flex items-center gap-1.5 hover:text-white/70 transition-colors"
          >
            <Globe className="w-4 h-4" /> All Services
          </a>
          <span className="w-1 h-1 rounded-full bg-white/20" />
          <a
            href="tel:07842630368"
            className="flex items-center gap-1.5 hover:text-white/70 transition-colors"
          >
            <Phone className="w-4 h-4" /> Call Now
          </a>
          <span className="w-1 h-1 rounded-full bg-white/20" />
          <a
            href="/pricing-pdf"
            className="flex items-center gap-1.5 hover:text-white/70 transition-colors"
          >
            <Award className="w-4 h-4" /> View Brochure
          </a>
        </div>
      </div>

      <style jsx global>{`
        @keyframes heroFadeIn {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scanLine {
          0% { top: 10%; opacity: 0; }
          20% { opacity: 0.2; }
          80% { opacity: 0.2; }
          100% { top: 90%; opacity: 0; }
        }
        @keyframes heroPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        #home > div > div { animation: heroFadeIn 0.8s ease both; }
        #home > div > div > *:nth-child(1) { animation-delay: 0.05s; }
        #home > div > div > *:nth-child(2) { animation-delay: 0.15s; }
        #home > div > div > *:nth-child(3) { animation-delay: 0.25s; }
        #home > div > div > *:nth-child(4) { animation-delay: 0.35s; }
        #home > div > div > *:nth-child(5) { animation-delay: 0.45s; }
        #home > div > div > *:nth-child(6) { animation-delay: 0.55s; }
        #home > div > div > *:nth-child(7) { animation-delay: 0.65s; }
        #home > div > div > *:nth-child(8) { animation-delay: 0.75s; }
      `}</style>
    </section>
  );
}
