// @ts-nocheck
"use client";
import { useState, useEffect, useRef } from "react";

const chapters = [
  {
    id: "intro",
    label: "01 — The Problem",
    eyebrow: "Sound familiar?",
    headline: "Your website is costing you clients",
    body: "68% of businesses lose leads because their website is slow, outdated or fails to convert. Every day you wait is revenue walking out the door.",
    visual: "🚪",
    color: "#ef4444",
  },
  {
    id: "websites",
    label: "02 — Websites",
    eyebrow: "Service 01",
    headline: "Websites built to convert visitors into revenue",
    body: "Custom-designed, blazing fast, conversion-optimised. Not a template — a revenue machine built specifically for your business.",
    visual: "🌐",
    color: "#9333ea",
  },
  {
    id: "apps",
    label: "03 — Mobile Apps",
    eyebrow: "Service 02",
    headline: "Mobile apps that live on every pocket on earth",
    body: "iOS & Android. One codebase. Half the cost. React Native apps that feel native and get approved — first time.",
    visual: "📱",
    color: "#3b82f6",
  },
  {
    id: "ai",
    label: "04 — AI Automation",
    eyebrow: "Service 03",
    headline: "AI that works while your team sleeps",
    body: "Automate lead qualification, customer support, invoicing, reporting. Eliminate 20+ hours per week of manual work — from £1,497.",
    visual: "🤖",
    color: "#10b981",
  },
  {
    id: "results",
    label: "05 — Results",
    eyebrow: "The outcome",
    headline: "Est. 2019. 13 services. Fixed prices published.",
    body: "No invented metrics: every price is published, the quote is fixed before work starts, and results are reported against a baseline we agree with you.",
    visual: "📈",
    color: "#f59e0b",
  },
  {
    id: "cta",
    label: "06 — Start",
    eyebrow: "Your turn",
    headline: "Ready to build something that grows your business?",
    body: "Book a free 30-minute strategy call. We'll audit your digital presence and tell you exactly what we'd build — no obligation.",
    visual: "🚀",
    color: "#c084fc",
  },
];

export default function ScrollStoryHero() {
  const [active, setActive] = useState(0);
  const sectionRefs = useRef([]);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const idx = sectionRefs.current.indexOf(e.target);
            if (idx !== -1) setActive(idx);
          }
        });
      },
      { threshold: 0.5 },
    );
    sectionRefs.current.forEach((r) => r && obs.observe(r));
    return () => obs.disconnect();
  }, []);

  const ch = chapters[active];

  return (
    <div
      style={{
        fontFamily: "var(--font-body, 'Plus Jakarta Sans', sans-serif)",
      }}
    >
      <div
        style={{ position: "fixed", top: "16px", left: "16px", zIndex: 100 }}
      >
        <a
          href="/hero-examples"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "rgba(0,0,0,0.5)",
            border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: "100px",
            padding: "8px 16px",
            fontSize: "13px",
            color: "rgba(255,255,255,0.7)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            textDecoration: "none",
          }}
        >
          ← All Heroes
        </a>
      </div>
      <div
        style={{
          position: "fixed",
          top: "16px",
          right: "16px",
          zIndex: 100,
          background: "rgba(0,0,0,0.5)",
          border: "1px solid rgba(255,255,255,0.15)",
          borderRadius: "100px",
          padding: "6px 14px",
          fontSize: "12px",
          color: "rgba(255,255,255,0.7)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        ✨ Variant 5: Scroll Story
      </div>

      {/* Fixed left progress rail */}
      <div
        style={{
          position: "fixed",
          left: "40px",
          top: "50%",
          transform: "translateY(-50%)",
          zIndex: 50,
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        {chapters.map((c, i) => (
          <div
            key={c.id}
            onClick={() =>
              sectionRefs.current[i]?.scrollIntoView({ behavior: "smooth" })
            }
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              cursor: "pointer",
            }}
          >
            <div
              style={{
                width: i === active ? "24px" : "8px",
                height: "3px",
                borderRadius: "2px",
                background: i === active ? ch.color : "rgba(255,255,255,0.2)",
                transition: "all 0.3s",
              }}
            />
            {i === active && (
              <span
                style={{
                  fontSize: "11px",
                  color: ch.color,
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                }}
              >
                {c.label}
              </span>
            )}
          </div>
        ))}
      </div>

      {chapters.map((c, i) => (
        <div
          key={c.id}
          ref={(el) => {
            sectionRefs.current[i] = el;
          }}
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#030308",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%,-50%)",
              width: "700px",
              height: "500px",
              background: `radial-gradient(ellipse, ${c.color}18 0%, transparent 70%)`,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              maxWidth: "800px",
              padding: "80px 24px 80px 120px",
              position: "relative",
              zIndex: 1,
            }}
          >
            <p
              style={{
                fontSize: "12px",
                color: c.color,
                textTransform: "uppercase",
                letterSpacing: "3px",
                fontWeight: 700,
                marginBottom: "16px",
              }}
            >
              {c.eyebrow}
            </p>
            <div style={{ fontSize: "80px", marginBottom: "24px" }}>
              {c.visual}
            </div>
            <h2
              style={{
                fontFamily: "var(--font-heading, 'Syne', sans-serif)",
                fontSize: "clamp(36px, 5vw, 64px)",
                fontWeight: 800,
                color: "#fff",
                lineHeight: 1.1,
                marginBottom: "20px",
              }}
            >
              {c.headline}
            </h2>
            <p
              style={{
                fontSize: "18px",
                color: "rgba(255,255,255,0.6)",
                lineHeight: 1.7,
                maxWidth: "540px",
                marginBottom: "36px",
              }}
            >
              {c.body}
            </p>
            {c.id === "cta" && (
              <a
                href="/book-consultation"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "10px",
                  background: `linear-gradient(135deg, ${c.color}, #4f46e5)`,
                  borderRadius: "16px",
                  padding: "18px 40px",
                  fontSize: "17px",
                  fontWeight: 700,
                  color: "#fff",
                  textDecoration: "none",
                  boxShadow: `0 8px 40px ${c.color}40`,
                }}
              >
                Book Free Strategy Call →
              </a>
            )}
            {i < chapters.length - 1 && (
              <button
                onClick={() =>
                  sectionRefs.current[i + 1]?.scrollIntoView({
                    behavior: "smooth",
                  })
                }
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "13px",
                  color: "rgba(255,255,255,0.4)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                Scroll ↓
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
