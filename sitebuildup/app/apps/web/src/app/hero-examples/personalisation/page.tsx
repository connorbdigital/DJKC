// @ts-nocheck
"use client";
import { useState } from "react";

const options = [
  {
    id: "website",
    icon: "🌐",
    label: "A stunning website",
    headline: "Websites That Win Clients While You Sleep",
    sub: "Custom-designed, conversion-optimised websites that turn visitors into paying customers. From £795.",
    cta: "See Website Packages",
    href: "/services/website-design",
    color: "#9333ea",
    features: [
      "Lightning fast",
      "Mobile first",
      "SEO optimised",
      "CMS included",
    ],
    stat: "Websites from £795",
  },
  {
    id: "app",
    icon: "📱",
    label: "A mobile app",
    headline: "Mobile Apps That Users Actually Love",
    sub: "iOS & Android apps built with React Native. Launch on both platforms for the price of one. From £6,995.",
    cta: "See App Packages",
    href: "/services/mobile-apps",
    color: "#3b82f6",
    features: [
      "iOS & Android",
      "React Native",
      "App Store ready",
      "Push notifications",
    ],
    stat: "Custom apps from £6,995",
  },
  {
    id: "ai",
    icon: "🤖",
    label: "AI & automation",
    headline: "Automate the Work. Keep the Profit.",
    sub: "AI-powered workflows that replace repetitive tasks, qualify leads and grow your revenue without adding headcount. From £315.",
    cta: "Explore AI Services",
    href: "/services/ai-automation",
    color: "#10b981",
    features: [
      "Custom AI models",
      "Workflow automation",
      "Lead qualification",
      "24/7 operation",
    ],
    stat: "Fixed price agreed upfront",
  },
  {
    id: "seo",
    icon: "📈",
    label: "More traffic & leads",
    headline: "Rank Higher. Get Found. Grow Faster.",
    sub: "SEO, content & paid campaigns that fill your pipeline with qualified leads. No vanity metrics — only revenue. From £499/mo.",
    cta: "See Marketing Plans",
    href: "/services/seo-marketing",
    color: "#f59e0b",
    features: [
      "Technical SEO",
      "Content strategy",
      "Paid ads",
      "Monthly reporting",
    ],
    stat: "SEO from £499/month",
  },
  {
    id: "ecommerce",
    icon: "🛍️",
    label: "An online store",
    headline: "E-Commerce Built to Convert, Not Just Look Pretty",
    sub: "Shopify and custom e-commerce stores with UX that drives average order value up and cart abandonment down. From £1,995.",
    cta: "Explore E-Commerce",
    href: "/services/e-commerce",
    color: "#ec4899",
    features: [
      "Shopify expert",
      "Custom checkout",
      "Inventory sync",
      "Analytics wired up",
    ],
    stat: "Stores from £1,995",
  },
];

export default function PersonalisationHero() {
  const [selected, setSelected] = useState(null);
  const active = options.find((o) => o.id === selected);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#050510",
        fontFamily: "var(--font-body, 'Plus Jakarta Sans', sans-serif)",
        overflowX: "hidden",
      }}
    >
      <div style={{ position: "fixed", top: "16px", left: "16px", zIndex: 50 }}>
        <a
          href="/hero-examples"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "rgba(255,255,255,0.08)",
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
          zIndex: 50,
          background: "rgba(236,72,153,0.2)",
          border: "1px solid rgba(236,72,153,0.4)",
          borderRadius: "100px",
          padding: "6px 14px",
          fontSize: "12px",
          color: "#f9a8d4",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        🎯 Variant 4: Personalisation
      </div>

      <div
        style={{
          maxWidth: "1000px",
          margin: "0 auto",
          padding: "100px 24px 80px",
        }}
      >
        {!active ? (
          <>
            <div style={{ textAlign: "center", marginBottom: "56px" }}>
              <h1
                style={{
                  fontFamily: "var(--font-heading, 'Syne', sans-serif)",
                  fontSize: "clamp(36px, 5vw, 64px)",
                  fontWeight: 800,
                  color: "#fff",
                  lineHeight: 1.1,
                  marginBottom: "16px",
                }}
              >
                What does your
                <br />
                <span
                  style={{
                    background: "linear-gradient(135deg, #c084fc, #818cf8)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  business need?
                </span>
              </h1>
              <p
                style={{
                  fontSize: "18px",
                  color: "rgba(255,255,255,0.55)",
                  maxWidth: "480px",
                  margin: "0 auto",
                }}
              >
                Pick the option that fits and we'll show you exactly what we'd
                build for you.
              </p>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: "16px",
              }}
            >
              {options.map((o) => (
                <button
                  key={o.id}
                  onClick={() => setSelected(o.id)}
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "20px",
                    padding: "28px 24px",
                    textAlign: "left",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    color: "inherit",
                  }}
                >
                  <span
                    style={{
                      fontSize: "36px",
                      display: "block",
                      marginBottom: "12px",
                    }}
                  >
                    {o.icon}
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-heading, 'Syne', sans-serif)",
                      fontSize: "18px",
                      fontWeight: 700,
                      color: "#fff",
                      display: "block",
                      marginBottom: "4px",
                    }}
                  >
                    {o.label}
                  </span>
                  <span
                    style={{
                      fontSize: "12px",
                      color: o.color,
                      fontWeight: 600,
                    }}
                  >
                    {o.stat}
                  </span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div style={{ animation: "fadeUp 0.5s ease" }}>
            <button
              onClick={() => setSelected(null)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "100px",
                padding: "8px 16px",
                fontSize: "13px",
                color: "rgba(255,255,255,0.6)",
                cursor: "pointer",
                marginBottom: "48px",
              }}
            >
              ← Different need
            </button>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "48px",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ fontSize: "56px", marginBottom: "16px" }}>
                  {active.icon}
                </div>
                <h1
                  style={{
                    fontFamily: "var(--font-heading, 'Syne', sans-serif)",
                    fontSize: "clamp(32px, 4vw, 52px)",
                    fontWeight: 800,
                    color: "#fff",
                    lineHeight: 1.1,
                    marginBottom: "16px",
                  }}
                >
                  {active.headline}
                </h1>
                <p
                  style={{
                    fontSize: "17px",
                    color: "rgba(255,255,255,0.6)",
                    lineHeight: 1.7,
                    marginBottom: "32px",
                  }}
                >
                  {active.sub}
                </p>
                <a
                  href={active.href}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    background: active.color,
                    borderRadius: "14px",
                    padding: "16px 32px",
                    fontSize: "16px",
                    fontWeight: 700,
                    color: "#fff",
                    textDecoration: "none",
                    boxShadow: `0 8px 32px ${active.color}40`,
                  }}
                >
                  {active.cta} →
                </a>
              </div>
              <div
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "24px",
                  padding: "32px",
                }}
              >
                <p
                  style={{
                    fontSize: "12px",
                    color: "rgba(255,255,255,0.4)",
                    textTransform: "uppercase",
                    letterSpacing: "2px",
                    marginBottom: "20px",
                  }}
                >
                  What's included
                </p>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                  }}
                >
                  {active.features.map((f) => (
                    <div
                      key={f}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                      }}
                    >
                      <div
                        style={{
                          width: "22px",
                          height: "22px",
                          borderRadius: "50%",
                          background: `${active.color}20`,
                          border: `1px solid ${active.color}40`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "12px",
                          color: active.color,
                          flexShrink: 0,
                        }}
                      >
                        ✓
                      </div>
                      <span
                        style={{
                          fontSize: "15px",
                          color: "rgba(255,255,255,0.8)",
                        }}
                      >
                        {f}
                      </span>
                    </div>
                  ))}
                </div>
                <div
                  style={{
                    marginTop: "24px",
                    padding: "16px",
                    background: `${active.color}10`,
                    border: `1px solid ${active.color}25`,
                    borderRadius: "12px",
                    textAlign: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: "13px",
                      fontWeight: 700,
                      color: active.color,
                    }}
                  >
                    {active.stat}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }`}</style>
    </div>
  );
}
