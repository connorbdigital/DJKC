// @ts-nocheck
"use client";
import { useState } from "react";

const steps = [
  { id: "pick", label: "Pick a service" },
  { id: "config", label: "Configure it" },
  { id: "quote", label: "Get your quote" },
  { id: "book", label: "Book a call" },
];

const services = [
  { id: "website", label: "Website Design", from: 795, icon: "🌐" },
  { id: "app", label: "Mobile App", from: 4997, icon: "📱" },
  { id: "ai", label: "AI Automation", from: 1497, icon: "🤖" },
  { id: "seo", label: "SEO & Marketing", from: 597, icon: "📈" },
];

const tiers = {
  website: [
    {
      name: "Starter",
      price: 795,
      features: ["5 pages", "1 round of revisions", "Basic SEO"],
    },
    {
      name: "Professional",
      price: 1995,
      features: ["Up to 15 pages", "3 revisions", "Full SEO", "Blog/CMS"],
    },
    {
      name: "Premium",
      price: 3995,
      features: [
        "Unlimited pages",
        "Unlimited revisions",
        "Advanced SEO",
        "E-commerce ready",
        "Priority support",
      ],
    },
  ],
  app: [
    {
      name: "MVP",
      price: 4997,
      features: ["Core features", "iOS only", "Basic UI"],
    },
    {
      name: "Full App",
      price: 9997,
      features: [
        "Full feature set",
        "iOS + Android",
        "Premium UI",
        "Push notifications",
      ],
    },
    {
      name: "Enterprise",
      price: 24997,
      features: [
        "Custom features",
        "All platforms",
        "Backend included",
        "1 year support",
      ],
    },
  ],
  ai: [
    {
      name: "Starter",
      price: 1497,
      features: ["1 automation", "Basic AI", "Monthly review"],
    },
    {
      name: "Business",
      price: 2997,
      features: [
        "3 automations",
        "Advanced AI",
        "Weekly review",
        "Lead scoring",
      ],
    },
    {
      name: "Full Stack",
      price: 5997,
      features: [
        "Unlimited automations",
        "Custom AI model",
        "Daily monitoring",
        "Full integration",
      ],
    },
  ],
  seo: [
    {
      name: "Local SEO",
      price: 597,
      features: ["Google Business", "Local keywords", "Monthly report"],
    },
    {
      name: "Growth",
      price: 997,
      features: ["Full SEO", "Content plan", "Backlinks", "Weekly calls"],
    },
    {
      name: "Dominate",
      price: 1997,
      features: [
        "Enterprise SEO",
        "Content creation",
        "PPC management",
        "Custom reporting",
      ],
    },
  ],
};

export default function DemoHero() {
  const [step, setStep] = useState(0);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedTier, setSelectedTier] = useState(null);

  const goNext = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const goBack = () => setStep((s) => Math.max(s - 1, 0));

  const currentTiers = selectedService ? tiers[selectedService.id] : [];
  const continueBtnBg = selectedService
    ? "linear-gradient(135deg, #9333ea, #4f46e5)"
    : "rgba(255,255,255,0.06)";
  const continueBtnColor = selectedService ? "#fff" : "rgba(255,255,255,0.3)";
  const tierBtnBg = selectedTier
    ? "linear-gradient(135deg, #9333ea, #4f46e5)"
    : "rgba(255,255,255,0.06)";
  const tierBtnColor = selectedTier ? "#fff" : "rgba(255,255,255,0.3)";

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
          background: "rgba(139,92,246,0.2)",
          border: "1px solid rgba(139,92,246,0.4)",
          borderRadius: "100px",
          padding: "6px 14px",
          fontSize: "12px",
          color: "#c4b5fd",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        🚀 Variant 7: Embedded Demo
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          minHeight: "100vh",
          maxWidth: "1300px",
          margin: "0 auto",
          padding: "0 40px",
          alignItems: "center",
          gap: "60px",
        }}
      >
        {/* Left — copy */}
        <div>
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
              marginBottom: "24px",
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
            See exactly what you'll get — right now
          </div>
          <h1
            style={{
              fontFamily: "var(--font-heading, 'Syne', sans-serif)",
              fontSize: "clamp(36px, 4.5vw, 64px)",
              fontWeight: 800,
              color: "#fff",
              lineHeight: 1.1,
              marginBottom: "20px",
            }}
          >
            Configure your
            <br />
            <span
              style={{
                background: "linear-gradient(135deg, #c084fc, #818cf8)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              digital project
            </span>
            <br />
            live on this page.
          </h1>
          <p
            style={{
              fontSize: "17px",
              color: "rgba(255,255,255,0.6)",
              lineHeight: 1.7,
              marginBottom: "32px",
            }}
          >
            No sales call to get a price. Pick a service, choose your tier, see
            the exact scope — then book a call when you're ready.
          </p>
          <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
            {["Instant pricing", "No obligation", "Real scope"].map((t) => (
              <div
                key={t}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "14px",
                  color: "rgba(255,255,255,0.6)",
                }}
              >
                <span style={{ color: "#22c55e" }}>✓</span> {t}
              </div>
            ))}
          </div>
        </div>

        {/* Right — interactive demo panel */}
        <div
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "28px",
            overflow: "hidden",
            boxShadow: "0 40px 80px rgba(0,0,0,0.5)",
          }}
        >
          {/* Progress */}
          <div
            style={{
              padding: "20px 24px",
              borderBottom: "1px solid rgba(255,255,255,0.08)",
              display: "flex",
              gap: "8px",
            }}
          >
            {steps.map((s, i) => (
              <div key={s.id} style={{ flex: 1 }}>
                <div
                  style={{
                    height: "3px",
                    borderRadius: "2px",
                    background: i <= step ? "#9333ea" : "rgba(255,255,255,0.1)",
                    transition: "all 0.4s ease",
                  }}
                />
                <p
                  style={{
                    fontSize: "10px",
                    color: i === step ? "#c084fc" : "rgba(255,255,255,0.3)",
                    marginTop: "6px",
                    textAlign: "center",
                    margin: "6px 0 0",
                  }}
                >
                  {s.label}
                </p>
              </div>
            ))}
          </div>

          <div style={{ padding: "28px", minHeight: "380px" }}>
            {/* Step 0 */}
            {step === 0 && (
              <div>
                <h3
                  style={{
                    fontFamily: "var(--font-heading, 'Syne', sans-serif)",
                    fontSize: "20px",
                    fontWeight: 700,
                    color: "#fff",
                    marginBottom: "20px",
                  }}
                >
                  What do you need?
                </h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "10px",
                  }}
                >
                  {services.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        setSelectedService(s);
                        setSelectedTier(null);
                      }}
                      style={{
                        background:
                          selectedService?.id === s.id
                            ? "rgba(147,51,234,0.2)"
                            : "rgba(255,255,255,0.04)",
                        border: `1px solid ${selectedService?.id === s.id ? "rgba(147,51,234,0.5)" : "rgba(255,255,255,0.08)"}`,
                        borderRadius: "14px",
                        padding: "16px 12px",
                        textAlign: "left",
                        cursor: "pointer",
                        transition: "all 0.2s",
                        color: "inherit",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "24px",
                          display: "block",
                          marginBottom: "6px",
                        }}
                      >
                        {s.icon}
                      </span>
                      <p
                        style={{
                          fontSize: "13px",
                          fontWeight: 700,
                          color: "#fff",
                          margin: "0 0 2px",
                        }}
                      >
                        {s.label}
                      </p>
                      <p
                        style={{
                          fontSize: "11px",
                          color: "rgba(255,255,255,0.45)",
                          margin: 0,
                        }}
                      >
                        From £{s.from.toLocaleString()}
                      </p>
                    </button>
                  ))}
                </div>
                <button
                  onClick={goNext}
                  disabled={!selectedService}
                  style={{
                    width: "100%",
                    marginTop: "16px",
                    background: continueBtnBg,
                    border: "none",
                    borderRadius: "14px",
                    padding: "14px",
                    fontSize: "15px",
                    fontWeight: 700,
                    color: continueBtnColor,
                    cursor: selectedService ? "pointer" : "not-allowed",
                    transition: "all 0.2s",
                  }}
                >
                  Continue →
                </button>
              </div>
            )}

            {/* Step 1 */}
            {step === 1 && (
              <div>
                <h3
                  style={{
                    fontFamily: "var(--font-heading, 'Syne', sans-serif)",
                    fontSize: "20px",
                    fontWeight: 700,
                    color: "#fff",
                    marginBottom: "20px",
                  }}
                >
                  Choose your plan
                </h3>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  {currentTiers.map((t) => (
                    <button
                      key={t.name}
                      onClick={() => setSelectedTier(t)}
                      style={{
                        background:
                          selectedTier?.name === t.name
                            ? "rgba(147,51,234,0.2)"
                            : "rgba(255,255,255,0.04)",
                        border: `1px solid ${selectedTier?.name === t.name ? "rgba(147,51,234,0.5)" : "rgba(255,255,255,0.08)"}`,
                        borderRadius: "14px",
                        padding: "16px",
                        textAlign: "left",
                        cursor: "pointer",
                        transition: "all 0.2s",
                        color: "inherit",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <div>
                        <p
                          style={{
                            fontSize: "14px",
                            fontWeight: 700,
                            color: "#fff",
                            margin: "0 0 4px",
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
                          {t.features.join(" · ")}
                        </p>
                      </div>
                      <span
                        style={{
                          fontFamily: "var(--font-heading, 'Syne', sans-serif)",
                          fontSize: "18px",
                          fontWeight: 800,
                          color: "#c084fc",
                          flexShrink: 0,
                          marginLeft: "12px",
                        }}
                      >
                        £{t.price.toLocaleString()}
                      </span>
                    </button>
                  ))}
                </div>
                <div
                  style={{ display: "flex", gap: "10px", marginTop: "16px" }}
                >
                  <button
                    onClick={goBack}
                    style={{
                      flex: "0 0 auto",
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "14px",
                      padding: "14px 20px",
                      fontSize: "14px",
                      color: "rgba(255,255,255,0.6)",
                      cursor: "pointer",
                    }}
                  >
                    ← Back
                  </button>
                  <button
                    onClick={goNext}
                    disabled={!selectedTier}
                    style={{
                      flex: 1,
                      background: tierBtnBg,
                      border: "none",
                      borderRadius: "14px",
                      padding: "14px",
                      fontSize: "15px",
                      fontWeight: 700,
                      color: tierBtnColor,
                      cursor: selectedTier ? "pointer" : "not-allowed",
                    }}
                  >
                    See My Quote →
                  </button>
                </div>
              </div>
            )}

            {/* Step 2 */}
            {step === 2 && selectedService && selectedTier && (
              <div>
                <div
                  style={{
                    background: "rgba(147,51,234,0.1)",
                    border: "1px solid rgba(147,51,234,0.25)",
                    borderRadius: "20px",
                    padding: "24px",
                    marginBottom: "16px",
                    textAlign: "center",
                  }}
                >
                  <p
                    style={{
                      fontSize: "13px",
                      color: "rgba(255,255,255,0.5)",
                      margin: "0 0 8px",
                    }}
                  >
                    Your estimated investment
                  </p>
                  <p
                    style={{
                      fontFamily: "var(--font-heading, 'Syne', sans-serif)",
                      fontSize: "48px",
                      fontWeight: 800,
                      color: "#c084fc",
                      margin: 0,
                    }}
                  >
                    £{selectedTier.price.toLocaleString()}
                  </p>
                  <p
                    style={{
                      fontSize: "13px",
                      color: "rgba(255,255,255,0.5)",
                      margin: "4px 0 0",
                    }}
                  >
                    {selectedService.label} · {selectedTier.name} Plan
                  </p>
                </div>
                <div style={{ marginBottom: "16px" }}>
                  <p
                    style={{
                      fontSize: "12px",
                      color: "rgba(255,255,255,0.4)",
                      marginBottom: "10px",
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                    }}
                  >
                    Included in this plan
                  </p>
                  {selectedTier.features.map((f) => (
                    <div
                      key={f}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        padding: "6px 0",
                        borderBottom: "1px solid rgba(255,255,255,0.05)",
                      }}
                    >
                      <span style={{ color: "#22c55e", fontSize: "13px" }}>
                        ✓
                      </span>
                      <span
                        style={{
                          fontSize: "14px",
                          color: "rgba(255,255,255,0.75)",
                        }}
                      >
                        {f}
                      </span>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                  <button
                    onClick={goBack}
                    style={{
                      flex: "0 0 auto",
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "14px",
                      padding: "14px 20px",
                      fontSize: "14px",
                      color: "rgba(255,255,255,0.6)",
                      cursor: "pointer",
                    }}
                  >
                    ← Adjust
                  </button>
                  <button
                    onClick={goNext}
                    style={{
                      flex: 1,
                      background: "linear-gradient(135deg, #9333ea, #4f46e5)",
                      border: "none",
                      borderRadius: "14px",
                      padding: "14px",
                      fontSize: "15px",
                      fontWeight: 700,
                      color: "#fff",
                      cursor: "pointer",
                    }}
                  >
                    Book Strategy Call →
                  </button>
                </div>
              </div>
            )}

            {/* Step 3 */}
            {step === 3 && (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <div style={{ fontSize: "64px", marginBottom: "16px" }}>🎉</div>
                <h3
                  style={{
                    fontFamily: "var(--font-heading, 'Syne', sans-serif)",
                    fontSize: "24px",
                    fontWeight: 800,
                    color: "#fff",
                    marginBottom: "12px",
                  }}
                >
                  Ready to start!
                </h3>
                <p
                  style={{
                    fontSize: "15px",
                    color: "rgba(255,255,255,0.6)",
                    lineHeight: 1.6,
                    marginBottom: "24px",
                  }}
                >
                  Book your free 30-minute strategy call. We'll confirm the
                  scope, timeline, and get started.
                </p>
                <a
                  href="/book-consultation"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "10px",
                    background: "linear-gradient(135deg, #9333ea, #4f46e5)",
                    borderRadius: "16px",
                    padding: "18px 36px",
                    fontSize: "17px",
                    fontWeight: 700,
                    color: "#fff",
                    textDecoration: "none",
                    boxShadow: "0 8px 40px rgba(147,51,234,0.4)",
                  }}
                >
                  Book Free Call →
                </a>
                <button
                  onClick={() => {
                    setStep(0);
                    setSelectedService(null);
                    setSelectedTier(null);
                  }}
                  style={{
                    display: "block",
                    margin: "16px auto 0",
                    background: "none",
                    border: "none",
                    fontSize: "13px",
                    color: "rgba(255,255,255,0.4)",
                    cursor: "pointer",
                  }}
                >
                  Start over
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
