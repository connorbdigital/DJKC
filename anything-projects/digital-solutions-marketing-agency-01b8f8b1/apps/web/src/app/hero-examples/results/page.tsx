// @ts-nocheck
"use client";
import { useEffect, useRef, useState } from "react";

const caseStudies = [
  {
    company: "FinTech Startup",
    result: "£890K",
    metric: "ARR added in 8 months",
    service: "Web App + AI",
    color: "#3b82f6",
    quote: "The platform paid for itself in 6 weeks.",
  },
  {
    company: "Fashion Brand",
    result: "+312%",
    metric: "conversion rate increase",
    service: "E-Commerce",
    color: "#ec4899",
    quote: "Our revenue tripled after the redesign.",
  },
  {
    company: "SaaS Platform",
    result: "10,000",
    metric: "active users onboarded",
    service: "Product Build",
    color: "#9333ea",
    quote: "From idea to 10K users in 5 months.",
  },
  {
    company: "Gym Chain",
    result: "£240K",
    metric: "saved annually in admin",
    service: "AI Automation",
    color: "#10b981",
    quote: "The automation runs our entire booking system.",
  },
  {
    company: "Law Firm",
    result: "3×",
    metric: "qualified leads per month",
    service: "SEO + Website",
    color: "#f59e0b",
    quote: "We're now the top result in our city.",
  },
  {
    company: "Delivery App",
    result: "4.9★",
    metric: "App Store rating",
    service: "Mobile App",
    color: "#ef4444",
    quote: "Approved first time. Users love it.",
  },
];

function AnimatedNumber({ target, prefix = "", suffix = "" }) {
  const [display, setDisplay] = useState("0");
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          const duration = 1800;
          const start = Date.now();
          const tick = () => {
            const p = Math.min((Date.now() - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setDisplay(Math.round(target * eased).toLocaleString());
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.4 },
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [target]);

  return (
    <span ref={ref}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

export default function ResultsHero() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#030308",
        fontFamily: "var(--font-body, 'Plus Jakarta Sans', sans-serif)",
        overflowX: "hidden",
      }}
    >
      {/* Back */}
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
          background: "rgba(16,185,129,0.2)",
          border: "1px solid rgba(16,185,129,0.4)",
          borderRadius: "100px",
          padding: "6px 14px",
          fontSize: "12px",
          color: "#6ee7b7",
          backdropFilter: "blur(12px)",
        }}
      >
        📈 Variant 2: Results First
      </div>

      {/* Hero */}
      <div
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "120px 24px 60px",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontSize: "13px",
            color: "rgba(255,255,255,0.4)",
            textTransform: "uppercase",
            letterSpacing: "3px",
            marginBottom: "24px",
          }}
        >
          The numbers behind the promise
        </p>

        {/* THE big number */}
        <div style={{ marginBottom: "16px" }}>
          <span
            style={{
              fontFamily: "var(--font-heading, 'Syne', sans-serif)",
              fontSize: "clamp(72px, 14vw, 180px)",
              fontWeight: 800,
              lineHeight: 1,
              background:
                "linear-gradient(135deg, #22c55e 0%, #10b981 50%, #06b6d4 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              display: "inline-block",
            }}
          >
            <AnimatedNumber target={4.2} prefix="£" suffix="M" />
          </span>
        </div>
        <h1
          style={{
            fontFamily: "var(--font-heading, 'Syne', sans-serif)",
            fontSize: "clamp(24px, 3.5vw, 40px)",
            fontWeight: 700,
            color: "#fff",
            marginBottom: "16px",
            lineHeight: 1.2,
          }}
        >
          revenue generated for UK businesses
          <br />
          by websites, apps & automation we built
        </h1>
        <p
          style={{
            fontSize: "17px",
            color: "rgba(255,255,255,0.55)",
            maxWidth: "560px",
            margin: "0 auto 40px",
            lineHeight: 1.7,
          }}
        >
          Every project below is a real business with a real outcome. No vanity
          metrics — just revenue, growth and time saved.
        </p>

        <div
          style={{
            display: "flex",
            gap: "16px",
            justifyContent: "center",
            flexWrap: "wrap",
            marginBottom: "80px",
          }}
        >
          <a
            href="/book-consultation"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              background: "linear-gradient(135deg, #10b981, #059669)",
              borderRadius: "16px",
              padding: "18px 36px",
              fontSize: "17px",
              fontWeight: 700,
              color: "#fff",
              textDecoration: "none",
              boxShadow: "0 8px 40px rgba(16,185,129,0.35)",
            }}
          >
            Get These Results →
          </a>
          <a
            href="/portfolio"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: "16px",
              padding: "18px 36px",
              fontSize: "17px",
              fontWeight: 600,
              color: "#fff",
              textDecoration: "none",
            }}
          >
            See the Case Studies
          </a>
        </div>

        {/* Secondary stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "16px",
            maxWidth: "800px",
            margin: "0 auto 80px",
          }}
        >
          {[
            { v: 127, s: "", l: "Projects shipped" },
            { v: 98, s: "%", l: "Client retention" },
            { v: 31, s: "×", l: "Average ROI" },
            { v: 49, s: "★", l: "Rating (×10)" },
          ].map((st) => (
            <div
              key={st.l}
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "16px",
                padding: "20px 12px",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-heading, 'Syne', sans-serif)",
                  fontSize: "32px",
                  fontWeight: 800,
                  color: "#fff",
                }}
              >
                <AnimatedNumber target={st.v} suffix={st.s} />
              </div>
              <div
                style={{
                  fontSize: "12px",
                  color: "rgba(255,255,255,0.45)",
                  marginTop: "4px",
                }}
              >
                {st.l}
              </div>
            </div>
          ))}
        </div>

        {/* Case study cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "20px",
            textAlign: "left",
          }}
        >
          {caseStudies.map((c) => (
            <div
              key={c.company}
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "20px",
                padding: "28px",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "3px",
                  background: `linear-gradient(90deg, ${c.color}, transparent)`,
                }}
              />
              <p
                style={{
                  fontSize: "12px",
                  color: c.color,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  marginBottom: "12px",
                }}
              >
                {c.service}
              </p>
              <div
                style={{
                  fontFamily: "var(--font-heading, 'Syne', sans-serif)",
                  fontSize: "44px",
                  fontWeight: 800,
                  color: "#fff",
                  lineHeight: 1,
                  marginBottom: "4px",
                }}
              >
                {c.result}
              </div>
              <p
                style={{
                  fontSize: "13px",
                  color: "rgba(255,255,255,0.5)",
                  marginBottom: "16px",
                }}
              >
                {c.metric}
              </p>
              <p
                style={{
                  fontSize: "14px",
                  color: "rgba(255,255,255,0.7)",
                  fontStyle: "italic",
                  lineHeight: 1.5,
                }}
              >
                "{c.quote}"
              </p>
              <p
                style={{
                  fontSize: "12px",
                  color: "rgba(255,255,255,0.4)",
                  marginTop: "12px",
                }}
              >
                — {c.company}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
