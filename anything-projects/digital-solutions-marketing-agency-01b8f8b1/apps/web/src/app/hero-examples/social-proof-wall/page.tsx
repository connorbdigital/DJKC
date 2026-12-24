// @ts-nocheck
"use client";

const projects = [
  {
    title: "FinTech Dashboard",
    type: "Web App",
    emoji: "💳",
    color: "#3b82f6",
    metric: "+£890K ARR",
  },
  {
    title: "Fashion Brand",
    type: "E-Commerce",
    emoji: "👗",
    color: "#ec4899",
    metric: "+312% CVR",
  },
  {
    title: "SaaS Platform",
    type: "Product",
    emoji: "⚙️",
    color: "#9333ea",
    metric: "10K users",
  },
  {
    title: "Delivery App",
    type: "Mobile",
    emoji: "🛵",
    color: "#f59e0b",
    metric: "4.9★ App Store",
  },
  {
    title: "Law Firm",
    type: "Website",
    emoji: "⚖️",
    color: "#10b981",
    metric: "3× leads",
  },
  {
    title: "Gym Chain",
    type: "Booking App",
    emoji: "💪",
    color: "#ef4444",
    metric: "£240K saved",
  },
  {
    title: "Edu Platform",
    type: "LMS",
    emoji: "🎓",
    color: "#6366f1",
    metric: "50K students",
  },
  {
    title: "Restaurant Group",
    type: "Ordering App",
    emoji: "🍽️",
    color: "#f97316",
    metric: "+28% AOV",
  },
  {
    title: "Accounting SaaS",
    type: "Automation",
    emoji: "📊",
    color: "#14b8a6",
    metric: "40hrs/wk saved",
  },
  {
    title: "Beauty Brand",
    type: "Shopify",
    emoji: "💄",
    color: "#d946ef",
    metric: "£180K launch",
  },
  {
    title: "PropTech Startup",
    type: "Platform",
    emoji: "🏠",
    color: "#0ea5e9",
    metric: "£1.2M raised",
  },
  {
    title: "AI Analytics",
    type: "SaaS",
    emoji: "🤖",
    color: "#a855f7",
    metric: "Seed funded",
  },
];

const testimonials = [
  {
    name: "Alex M.",
    role: "Founder, FinTech startup",
    text: "The team delivered in half the time we expected. Our ARR jumped £890K in 8 months.",
    avatar: "👨‍💼",
  },
  {
    name: "Sarah K.",
    role: "CEO, Fashion brand",
    text: "312% increase in conversion. We were sceptical but the numbers speak for themselves.",
    avatar: "👩‍💼",
  },
  {
    name: "James T.",
    role: "CTO, SaaS platform",
    text: "React Native app got approved first try. Users can't tell it's not fully native.",
    avatar: "👨‍💻",
  },
];

export default function SocialProofWallHero() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#030308",
        fontFamily: "var(--font-body, 'Plus Jakarta Sans', sans-serif)",
        overflowX: "hidden",
        position: "relative",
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
          background: "rgba(14,165,233,0.2)",
          border: "1px solid rgba(14,165,233,0.4)",
          borderRadius: "100px",
          padding: "6px 14px",
          fontSize: "12px",
          color: "#7dd3fc",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        🌟 Variant 6: Social Proof Wall
      </div>

      {/* Background project grid */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          overflow: "hidden",
          zIndex: 0,
          opacity: 0.4,
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(6, 1fr)",
            gap: "12px",
            padding: "20px",
            transform: "rotate(-3deg) scale(1.2)",
            transformOrigin: "center",
          }}
        >
          {[...projects, ...projects].map((p, i) => (
            <div
              key={i}
              style={{
                background: `${p.color}15`,
                border: `1px solid ${p.color}25`,
                borderRadius: "16px",
                padding: "16px 12px",
                textAlign: "center",
              }}
            >
              <span style={{ fontSize: "24px" }}>{p.emoji}</span>
              <p
                style={{
                  fontSize: "10px",
                  color: "rgba(255,255,255,0.5)",
                  marginTop: "6px",
                  fontWeight: 600,
                  margin: "6px 0 0",
                }}
              >
                {p.title}
              </p>
              <p
                style={{
                  fontSize: "11px",
                  color: p.color,
                  fontWeight: 700,
                  margin: "4px 0 0",
                }}
              >
                {p.metric}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          position: "fixed",
          inset: 0,
          background:
            "radial-gradient(ellipse at center, rgba(3,3,8,0.5) 0%, rgba(3,3,8,0.85) 100%)",
          zIndex: 1,
        }}
      />

      <div
        style={{
          position: "relative",
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          padding: "100px 24px 60px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "100px",
            padding: "6px 16px",
            fontSize: "13px",
            color: "rgba(255,255,255,0.7)",
            marginBottom: "28px",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
          }}
        >
          <span
            style={{
              width: "6px",
              height: "6px",
              borderRadius: "50%",
              background: "#22c55e",
              display: "inline-block",
            }}
          />
          127 projects shipped • £4.2M generated
        </div>
        <h1
          style={{
            fontFamily: "var(--font-heading, 'Syne', sans-serif)",
            fontSize: "clamp(40px, 7vw, 88px)",
            fontWeight: 800,
            color: "#fff",
            lineHeight: 1.05,
            marginBottom: "20px",
            maxWidth: "800px",
          }}
        >
          Join 127 businesses
          <br />
          <span
            style={{
              background: "linear-gradient(135deg, #c084fc, #818cf8)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            we've helped grow
          </span>
        </h1>
        <p
          style={{
            fontSize: "18px",
            color: "rgba(255,255,255,0.6)",
            maxWidth: "520px",
            lineHeight: 1.7,
            marginBottom: "40px",
          }}
        >
          Custom websites, apps & AI automation. Every project in the background
          is a real business we helped scale.
        </p>
        <div
          style={{
            display: "flex",
            gap: "16px",
            flexWrap: "wrap",
            justifyContent: "center",
            marginBottom: "64px",
          }}
        >
          <a
            href="/book-consultation"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              background: "linear-gradient(135deg, #9333ea, #4f46e5)",
              borderRadius: "16px",
              padding: "18px 36px",
              fontSize: "17px",
              fontWeight: 700,
              color: "#fff",
              textDecoration: "none",
              boxShadow: "0 8px 40px rgba(147,51,234,0.4)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
            }}
          >
            Start Your Project →
          </a>
          <a
            href="/portfolio"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: "16px",
              padding: "18px 36px",
              fontSize: "17px",
              fontWeight: 600,
              color: "#fff",
              textDecoration: "none",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
            }}
          >
            See All Work
          </a>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "16px",
            maxWidth: "900px",
            width: "100%",
          }}
        >
          {testimonials.map((t) => (
            <div
              key={t.name}
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "20px",
                padding: "24px",
                textAlign: "left",
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  marginBottom: "12px",
                }}
              >
                <span style={{ fontSize: "32px" }}>{t.avatar}</span>
                <div>
                  <p
                    style={{
                      fontSize: "14px",
                      fontWeight: 700,
                      color: "#fff",
                      margin: 0,
                    }}
                  >
                    {t.name}
                  </p>
                  <p
                    style={{
                      fontSize: "12px",
                      color: "rgba(255,255,255,0.45)",
                      margin: 0,
                    }}
                  >
                    {t.role}
                  </p>
                </div>
                <div
                  style={{
                    marginLeft: "auto",
                    color: "#f59e0b",
                    fontSize: "13px",
                  }}
                >
                  ★★★★★
                </div>
              </div>
              <p
                style={{
                  fontSize: "14px",
                  color: "rgba(255,255,255,0.65)",
                  lineHeight: 1.6,
                  fontStyle: "italic",
                  margin: 0,
                }}
              >
                "{t.text}"
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
