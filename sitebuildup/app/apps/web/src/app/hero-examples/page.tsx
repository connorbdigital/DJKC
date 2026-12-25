// @ts-nocheck
"use client";
import { useState } from "react";

const heroVariants = [
  {
    slug: "agency-proof",
    label: "Agency Proof",
    description:
      "Split layout with animated live-build mockup. Social proof everywhere — logos, counters, live notifications.",
    tag: "🏆 Conversion",
    emoji: "🏆",
    color: "#9333ea",
  },
  {
    slug: "results",
    label: "Results First",
    description:
      "Lead with a massive outcome number. Numbers do the selling — which is exactly why they have to be real ones.",
    tag: "📈 ROI",
    emoji: "📈",
    color: "#10b981",
  },
  {
    slug: "video-bg",
    label: "Cinematic Video BG",
    description:
      "Full-screen video background with frosted glass content overlay. Premium, editorial feel.",
    tag: "🎬 Premium",
    emoji: "🎬",
    color: "#475569",
  },
  {
    slug: "personalisation",
    label: "Personalised Quiz",
    description:
      "Interactive card selector — 'What does your business need?' — that morphs the hero content.",
    tag: "🎯 Interactive",
    emoji: "🎯",
    color: "#ec4899",
  },
  {
    slug: "scroll-story",
    label: "Scroll Story",
    description:
      "Scroll-driven animation that morphs through each service as you scroll. Immersive storytelling.",
    tag: "✨ Animated",
    emoji: "✨",
    color: "#f59e0b",
  },
  {
    slug: "social-proof-wall",
    label: "Social Proof Wall",
    description:
      "Client logos and project screenshots tile the background. Trust through volume.",
    tag: "🌟 Trust",
    emoji: "🌟",
    color: "#0ea5e9",
  },
  {
    slug: "demo",
    label: "Embedded Demo",
    description:
      "Interactive product tour embedded right in the hero. Show, don't tell.",
    tag: "🚀 Demo",
    emoji: "🚀",
    color: "#8b5cf6",
  },
];

export default function HeroExamplesHub() {
  const [hovered, setHovered] = useState(null);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#050510",
        fontFamily: "var(--font-body, 'Plus Jakarta Sans', sans-serif)",
      }}
    >
      <div
        style={{
          background: "rgba(255,255,255,0.03)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <a
          href="/"
          style={{ color: "rgba(255,255,255,0.6)", fontSize: "14px" }}
        >
          ← Back to site
        </a>
        <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "12px" }}>
          Hero Variants Lab
        </span>
      </div>

      <div
        style={{ maxWidth: "1100px", margin: "0 auto", padding: "60px 24px" }}
      >
        <div style={{ textAlign: "center", marginBottom: "64px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(147,51,234,0.15)",
              border: "1px solid rgba(147,51,234,0.3)",
              borderRadius: "100px",
              padding: "6px 16px",
              fontSize: "13px",
              color: "#c084fc",
              marginBottom: "20px",
            }}
          >
            🎨 7 Hero Variants
          </div>
          <h1
            style={{
              fontFamily: "var(--font-heading, 'Syne', sans-serif)",
              fontSize: "clamp(36px, 6vw, 64px)",
              fontWeight: 800,
              background: "linear-gradient(135deg, #fff 0%, #c084fc 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              marginBottom: "16px",
              lineHeight: 1.1,
            }}
          >
            Hero Section Examples
          </h1>
          <p
            style={{
              color: "rgba(255,255,255,0.6)",
              fontSize: "18px",
              maxWidth: "560px",
              margin: "0 auto",
            }}
          >
            Click any card to preview the full hero. Pick your favourite and
            we'll apply it to the live site.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "20px",
          }}
        >
          {heroVariants.map((v) => (
            <a
              key={v.slug}
              href={`/hero-examples/${v.slug}`}
              onMouseEnter={() => setHovered(v.slug)}
              onMouseLeave={() => setHovered(null)}
              style={{
                display: "block",
                background:
                  hovered === v.slug
                    ? "rgba(255,255,255,0.06)"
                    : "rgba(255,255,255,0.03)",
                border: `1px solid ${hovered === v.slug ? "rgba(147,51,234,0.5)" : "rgba(255,255,255,0.08)"}`,
                borderRadius: "20px",
                overflow: "hidden",
                textDecoration: "none",
                transition: "all 0.25s ease",
                transform:
                  hovered === v.slug ? "translateY(-4px)" : "translateY(0)",
              }}
            >
              <div
                style={{
                  height: "140px",
                  background: `linear-gradient(135deg, ${v.color}, #1a1a35)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                }}
              >
                <span style={{ fontSize: "48px" }}>{v.emoji}</span>
                <div
                  style={{
                    position: "absolute",
                    bottom: "12px",
                    right: "12px",
                    background: "rgba(0,0,0,0.4)",
                    borderRadius: "100px",
                    padding: "4px 10px",
                    fontSize: "11px",
                    color: "#fff",
                  }}
                >
                  {v.tag}
                </div>
              </div>
              <div style={{ padding: "24px" }}>
                <h3
                  style={{
                    fontFamily: "var(--font-heading, 'Syne', sans-serif)",
                    fontSize: "20px",
                    fontWeight: 700,
                    color: "#fff",
                    marginBottom: "8px",
                  }}
                >
                  {v.label}
                </h3>
                <p
                  style={{
                    color: "rgba(255,255,255,0.55)",
                    fontSize: "14px",
                    lineHeight: "1.6",
                    marginBottom: "16px",
                  }}
                >
                  {v.description}
                </p>
                <div
                  style={{
                    color: "#a78bfa",
                    fontSize: "13px",
                    fontWeight: 600,
                  }}
                >
                  Preview →
                </div>
              </div>
            </a>
          ))}
        </div>

        <div
          style={{
            marginTop: "48px",
            textAlign: "center",
            padding: "24px",
            background: "rgba(147,51,234,0.08)",
            border: "1px solid rgba(147,51,234,0.2)",
            borderRadius: "16px",
          }}
        >
          <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "14px" }}>
            💡 Once you've picked a hero, tell us which one and we'll apply it
            as your live homepage hero with your real content.
          </p>
        </div>
      </div>
    </div>
  );
}
