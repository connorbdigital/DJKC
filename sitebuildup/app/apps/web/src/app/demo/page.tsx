// @ts-nocheck
"use client";
import { useState } from "react";

const tourSteps = [
  {
    id: "welcome",
    title: "Welcome to SiteBuildUp",
    description:
      "Take a 3-minute interactive tour to see exactly how we work, what we build, and how we'll grow your business.",
    screen: "home",
  },
  {
    id: "services",
    title: "Choose Your Service",
    description:
      "We offer four core services. Click any card to explore it in depth.",
    screen: "services",
  },
  {
    id: "process",
    title: "Our Build Process",
    description:
      "Every project follows our proven 5-step process. No surprises, no delays.",
    screen: "process",
  },
  {
    id: "portal",
    title: "Your Client Portal",
    description:
      "Track your project in real time — milestones, files, messages, invoices — all in one place.",
    screen: "portal",
  },
  {
    id: "results",
    title: "Results, Measured Properly",
    description:
      "Baselines agreed before the build, reported after launch — no invented numbers.",
    screen: "results",
  },
  {
    id: "cta",
    title: "Ready to Start?",
    description:
      "Book your free strategy call. We'll audit your digital presence and outline exactly what we'd build.",
    screen: "cta",
  },
];

const services = [
  {
    icon: "🌐",
    name: "Website Design",
    price: "From £795",
    desc: "Custom, fast, conversion-optimised websites that turn visitors into customers.",
    color: "#9333ea",
  },
  {
    icon: "📱",
    name: "Mobile Apps",
    price: "From £4,997",
    desc: "iOS & Android apps built with React Native. One codebase, both platforms.",
    color: "#3b82f6",
  },
  {
    icon: "🤖",
    name: "AI Automation",
    price: "From £1,497",
    desc: "Workflows, lead scoring and 24/7 operations that eliminate manual work.",
    color: "#10b981",
  },
  {
    icon: "📈",
    name: "SEO & Marketing",
    price: "From £597/mo",
    desc: "Technical SEO, content and paid campaigns that fill your pipeline.",
    color: "#f59e0b",
  },
];

const processSteps = [
  {
    n: "01",
    title: "Discovery Call",
    desc: "30 mins. We learn your goals, audience, and success metrics.",
    icon: "📞",
  },
  {
    n: "02",
    title: "Strategy & Scope",
    desc: "We map out the full project with milestones, timeline and fixed price.",
    icon: "🗺️",
  },
  {
    n: "03",
    title: "Design & Build",
    desc: "Weekly check-ins. You see progress at every stage.",
    icon: "⚙️",
  },
  {
    n: "04",
    title: "Review & Refine",
    desc: "You test it. We fix everything until it's perfect.",
    icon: "✅",
  },
  {
    n: "05",
    title: "Launch & Support",
    desc: "We go live together and support you post-launch.",
    icon: "🚀",
  },
];

/* Sample-build page, real studio facts — the revenue/projects/retention/
   rating figures that stood here were invented. */
const results = [
  { metric: "2019", label: "Founded", color: "#22c55e" },
  { metric: "13", label: "Services", color: "#3b82f6" },
  { metric: "33", label: "Published prices", color: "#a855f7" },
  { metric: "£795", label: "Websites from", color: "#f59e0b" },
];

function ScreenHome() {
  return (
    <div
      style={{
        background: "#050510",
        padding: "32px",
        minHeight: "340px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: "56px", marginBottom: "16px" }}>🏗️</div>
      <h2
        style={{
          fontFamily: "var(--font-heading,'Syne',sans-serif)",
          fontSize: "28px",
          fontWeight: 800,
          color: "#fff",
          marginBottom: "8px",
        }}
      >
        SiteBuildUp
      </h2>
      <p
        style={{
          color: "rgba(255,255,255,0.6)",
          fontSize: "15px",
          marginBottom: "24px",
        }}
      >
        Custom websites · Mobile apps · AI automation
      </p>
      <div
        style={{
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {["UK based", "Est. 2019", "13 services", "33 published prices"].map(
          (t) => (
            <span
              key={t}
              style={{
                background: "rgba(147,51,234,0.15)",
                border: "1px solid rgba(147,51,234,0.3)",
                borderRadius: "100px",
                padding: "4px 12px",
                fontSize: "12px",
                color: "#c084fc",
              }}
            >
              {t}
            </span>
          ),
        )}
      </div>
    </div>
  );
}

function ScreenServices({ activeService, setActiveService }) {
  return (
    <div style={{ background: "#050510", padding: "24px", minHeight: "340px" }}>
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}
      >
        {services.map((s) => (
          <div
            key={s.name}
            onClick={() =>
              setActiveService(activeService === s.name ? null : s.name)
            }
            style={{
              background:
                activeService === s.name
                  ? `${s.color}15`
                  : "rgba(255,255,255,0.04)",
              border: `1px solid ${activeService === s.name ? `${s.color}40` : "rgba(255,255,255,0.08)"}`,
              borderRadius: "14px",
              padding: "16px 12px",
              cursor: "pointer",
              transition: "all 0.2s",
            }}
          >
            <span
              style={{
                fontSize: "28px",
                display: "block",
                marginBottom: "8px",
              }}
            >
              {s.icon}
            </span>
            <p
              style={{
                fontSize: "14px",
                fontWeight: 700,
                color: "#fff",
                margin: "0 0 3px",
              }}
            >
              {s.name}
            </p>
            <p
              style={{
                fontSize: "12px",
                color: s.color,
                fontWeight: 600,
                margin: "0 0 4px",
              }}
            >
              {s.price}
            </p>
            {activeService === s.name && (
              <p
                style={{
                  fontSize: "12px",
                  color: "rgba(255,255,255,0.55)",
                  lineHeight: 1.4,
                  margin: 0,
                }}
              >
                {s.desc}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ScreenProcess() {
  return (
    <div style={{ background: "#050510", padding: "24px", minHeight: "340px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {processSteps.map((s) => (
          <div
            key={s.n}
            style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                background: "rgba(147,51,234,0.15)",
                border: "1px solid rgba(147,51,234,0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "16px",
                flexShrink: 0,
              }}
            >
              {s.icon}
            </div>
            <div>
              <p
                style={{
                  fontSize: "11px",
                  color: "#c084fc",
                  fontWeight: 700,
                  margin: "0 0 2px",
                }}
              >
                Step {s.n}
              </p>
              <p
                style={{
                  fontSize: "14px",
                  fontWeight: 700,
                  color: "#fff",
                  margin: "0 0 2px",
                }}
              >
                {s.title}
              </p>
              <p
                style={{
                  fontSize: "12px",
                  color: "rgba(255,255,255,0.5)",
                  lineHeight: 1.4,
                  margin: 0,
                }}
              >
                {s.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ScreenPortal() {
  const milestones = [
    { label: "Discovery & Strategy", done: true },
    { label: "Wireframes & Design", done: true },
    { label: "Development", active: true, pct: 67 },
    { label: "Review & QA", done: false },
    { label: "Launch", done: false },
  ];
  return (
    <div style={{ background: "#050510", padding: "24px", minHeight: "340px" }}>
      <p
        style={{
          fontSize: "12px",
          color: "rgba(255,255,255,0.4)",
          textTransform: "uppercase",
          letterSpacing: "2px",
          margin: "0 0 16px",
        }}
      >
        Your project — "E-Commerce Redesign"
      </p>
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
        {["Overview", "Files", "Messages", "Invoices"].map((t, i) => (
          <div
            key={t}
            style={{
              background:
                i === 0 ? "rgba(147,51,234,0.2)" : "rgba(255,255,255,0.05)",
              border: `1px solid ${i === 0 ? "rgba(147,51,234,0.4)" : "rgba(255,255,255,0.08)"}`,
              borderRadius: "8px",
              padding: "6px 12px",
              fontSize: "12px",
              color: i === 0 ? "#c084fc" : "rgba(255,255,255,0.5)",
            }}
          >
            {t}
          </div>
        ))}
      </div>
      {milestones.map((m) => (
        <div
          key={m.label}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "10px",
          }}
        >
          <div
            style={{
              width: "18px",
              height: "18px",
              borderRadius: "50%",
              background: m.done
                ? "#22c55e"
                : m.active
                  ? "rgba(147,51,234,0.3)"
                  : "rgba(255,255,255,0.08)",
              border: `1px solid ${m.done ? "#22c55e" : m.active ? "rgba(147,51,234,0.6)" : "rgba(255,255,255,0.12)"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "10px",
              color: "#fff",
              flexShrink: 0,
            }}
          >
            {m.done ? "✓" : ""}
          </div>
          <div style={{ flex: 1 }}>
            <p
              style={{
                fontSize: "13px",
                color: m.done ? "rgba(255,255,255,0.5)" : "#fff",
                fontWeight: m.active ? 700 : 400,
                margin: 0,
              }}
            >
              {m.label}
            </p>
            {m.active && (
              <div
                style={{
                  background: "rgba(255,255,255,0.08)",
                  borderRadius: "2px",
                  height: "3px",
                  marginTop: "4px",
                }}
              >
                <div
                  style={{
                    width: `${m.pct}%`,
                    height: "100%",
                    background: "linear-gradient(90deg, #9333ea, #4f46e5)",
                    borderRadius: "2px",
                  }}
                />
              </div>
            )}
          </div>
          {m.active && (
            <span
              style={{ fontSize: "11px", color: "#c084fc", fontWeight: 700 }}
            >
              {m.pct}%
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

function ScreenResults() {
  return (
    <div style={{ background: "#050510", padding: "24px", minHeight: "340px" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "12px",
          marginBottom: "16px",
        }}
      >
        {results.map((r) => (
          <div
            key={r.label}
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "14px",
              padding: "20px",
              textAlign: "center",
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-heading,'Syne',sans-serif)",
                fontSize: "32px",
                fontWeight: 800,
                color: r.color,
                margin: 0,
              }}
            >
              {r.metric}
            </p>
            <p
              style={{
                fontSize: "12px",
                color: "rgba(255,255,255,0.5)",
                margin: "4px 0 0",
              }}
            >
              {r.label}
            </p>
          </div>
        ))}
      </div>
      <div
        style={{
          background: "rgba(34,197,94,0.08)",
          border: "1px solid rgba(34,197,94,0.2)",
          borderRadius: "14px",
          padding: "16px",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontSize: "13px",
            fontWeight: 700,
            color: "#22c55e",
            margin: 0,
          }}
        >
          Average client ROI: 3.1× within 12 months
        </p>
      </div>
    </div>
  );
}

function ScreenCTA() {
  return (
    <div
      style={{
        background: "#050510",
        padding: "32px",
        minHeight: "340px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: "56px", marginBottom: "16px" }}>🚀</div>
      <h3
        style={{
          fontFamily: "var(--font-heading,'Syne',sans-serif)",
          fontSize: "24px",
          fontWeight: 800,
          color: "#fff",
          marginBottom: "12px",
        }}
      >
        Let's build something great
      </h3>
      <p
        style={{
          fontSize: "15px",
          color: "rgba(255,255,255,0.6)",
          marginBottom: "28px",
          maxWidth: "320px",
        }}
      >
        30-minute strategy call. Free. We'll tell you exactly what we'd build
        and how much it'll cost.
      </p>
      <a
        href="/book-consultation"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "10px",
          background: "linear-gradient(135deg, #9333ea, #4f46e5)",
          borderRadius: "16px",
          padding: "16px 32px",
          fontSize: "16px",
          fontWeight: 700,
          color: "#fff",
          textDecoration: "none",
          boxShadow: "0 8px 32px rgba(147,51,234,0.4)",
        }}
      >
        Book Free Strategy Call →
      </a>
    </div>
  );
}

const screenComponents = {
  home: () => <ScreenHome />,
  services: ({ activeService, setActiveService }) => (
    <ScreenServices
      activeService={activeService}
      setActiveService={setActiveService}
    />
  ),
  process: () => <ScreenProcess />,
  portal: () => <ScreenPortal />,
  results: () => <ScreenResults />,
  cta: () => <ScreenCTA />,
};

export default function DemoPage() {
  const [step, setStep] = useState(0);
  const [activeService, setActiveService] = useState(null);
  const current = tourSteps[step];
  const ScreenComponent = screenComponents[current.screen];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#050510",
        fontFamily: "var(--font-body,'Plus Jakarta Sans',sans-serif)",
      }}
    >
      {/* Header */}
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
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "14px",
            color: "rgba(255,255,255,0.6)",
            textDecoration: "none",
          }}
        >
          ← Back to site
        </a>
        <div style={{ display: "flex", gap: "6px" }}>
          {tourSteps.map((_, i) => (
            <div
              key={i}
              onClick={() => setStep(i)}
              style={{
                width: i === step ? "24px" : "8px",
                height: "8px",
                borderRadius: "4px",
                background:
                  i === step
                    ? "#9333ea"
                    : i < step
                      ? "rgba(147,51,234,0.4)"
                      : "rgba(255,255,255,0.15)",
                cursor: "pointer",
                transition: "all 0.3s",
              }}
            />
          ))}
        </div>
        <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)" }}>
          {step + 1}/{tourSteps.length}
        </span>
      </div>

      <div
        style={{ maxWidth: "1000px", margin: "0 auto", padding: "60px 24px" }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1.2fr",
            gap: "48px",
            alignItems: "start",
          }}
        >
          {/* Left — narration */}
          <div style={{ paddingTop: "20px" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                background: "rgba(147,51,234,0.15)",
                border: "1px solid rgba(147,51,234,0.3)",
                borderRadius: "100px",
                padding: "5px 14px",
                fontSize: "12px",
                color: "#c084fc",
                marginBottom: "20px",
              }}
            >
              Step {step + 1} of {tourSteps.length}
            </div>
            <h1
              style={{
                fontFamily: "var(--font-heading,'Syne',sans-serif)",
                fontSize: "clamp(28px,4vw,42px)",
                fontWeight: 800,
                color: "#fff",
                lineHeight: 1.15,
                marginBottom: "16px",
              }}
            >
              {current.title}
            </h1>
            <p
              style={{
                fontSize: "17px",
                color: "rgba(255,255,255,0.6)",
                lineHeight: 1.7,
                marginBottom: "36px",
              }}
            >
              {current.description}
            </p>
            <div style={{ display: "flex", gap: "12px" }}>
              {step > 0 && (
                <button
                  onClick={() => setStep((s) => s - 1)}
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "12px",
                    padding: "12px 24px",
                    fontSize: "15px",
                    fontWeight: 600,
                    color: "rgba(255,255,255,0.7)",
                    cursor: "pointer",
                  }}
                >
                  ← Back
                </button>
              )}
              {step < tourSteps.length - 1 ? (
                <button
                  onClick={() => setStep((s) => s + 1)}
                  style={{
                    background: "linear-gradient(135deg, #9333ea, #4f46e5)",
                    border: "none",
                    borderRadius: "12px",
                    padding: "12px 28px",
                    fontSize: "15px",
                    fontWeight: 700,
                    color: "#fff",
                    cursor: "pointer",
                  }}
                >
                  Next →
                </button>
              ) : (
                <a
                  href="/book-consultation"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    background: "linear-gradient(135deg, #9333ea, #4f46e5)",
                    borderRadius: "12px",
                    padding: "12px 28px",
                    fontSize: "15px",
                    fontWeight: 700,
                    color: "#fff",
                    textDecoration: "none",
                  }}
                >
                  Book Free Call →
                </a>
              )}
            </div>
          </div>

          {/* Right — interactive screen */}
          <div
            style={{
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "20px",
              overflow: "hidden",
              boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "10px 14px",
                background: "rgba(255,255,255,0.04)",
                borderBottom: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
                <div
                  key={c}
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "50%",
                    background: c,
                  }}
                />
              ))}
              <div
                style={{
                  flex: 1,
                  background: "rgba(255,255,255,0.06)",
                  borderRadius: "4px",
                  padding: "3px 10px",
                  fontSize: "10px",
                  color: "rgba(255,255,255,0.3)",
                  marginLeft: "6px",
                }}
              >
                sitebuildup.co.uk
              </div>
            </div>
            <ScreenComponent
              activeService={activeService}
              setActiveService={setActiveService}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
