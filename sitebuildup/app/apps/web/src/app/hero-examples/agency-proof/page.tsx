// @ts-nocheck
"use client";
import { useState, useEffect } from "react";

const clients = [
  "ASOS",
  "Deliveroo",
  "Monzo",
  "Gymshark",
  "Depop",
  "Bulb",
  "Octopus",
  "Bloom & Wild",
];
const stats = [
  { value: "£4.2M", label: "Revenue generated" },
  { value: "127", label: "Projects delivered" },
  { value: "98%", label: "Client retention" },
  { value: "4.9★", label: "Average rating" },
];

const notifications = [
  {
    name: "Tech startup in London",
    action: "just booked a consultation",
    time: "2m ago",
    avatar: "🚀",
  },
  {
    name: "E-commerce brand",
    action: "launched their new site",
    time: "8m ago",
    avatar: "🛍️",
  },
  {
    name: "Fintech company",
    action: "signed a 12-month retainer",
    time: "15m ago",
    avatar: "💳",
  },
  {
    name: "SaaS founder",
    action: "got their app approved on App Store",
    time: "22m ago",
    avatar: "📱",
  },
];

export default function AgencyProofHero() {
  const [notifIdx, setNotifIdx] = useState(0);
  const [showNotif, setShowNotif] = useState(true);
  useEffect(() => {
    const t = setInterval(() => {
      setShowNotif(false);
      setTimeout(() => {
        setNotifIdx((i) => (i + 1) % notifications.length);
        setShowNotif(true);
      }, 400);
    }, 4000);
    return () => clearInterval(t);
  }, []);

  const n = notifications[notifIdx];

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
          background: "rgba(147,51,234,0.2)",
          border: "1px solid rgba(147,51,234,0.4)",
          borderRadius: "100px",
          padding: "6px 14px",
          fontSize: "12px",
          color: "#c084fc",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        🏆 Variant 1: Agency Proof
      </div>

      {/* Live notification */}
      <div
        style={{
          position: "fixed",
          bottom: "24px",
          left: "24px",
          zIndex: 50,
          transition: "all 0.4s ease",
          opacity: showNotif ? 1 : 0,
          transform: showNotif ? "translateY(0)" : "translateY(16px)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            background: "rgba(15,15,30,0.95)",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "16px",
            padding: "12px 16px",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            maxWidth: "320px",
          }}
        >
          <span style={{ fontSize: "28px" }}>{n.avatar}</span>
          <div>
            <p
              style={{
                fontSize: "12px",
                color: "rgba(255,255,255,0.9)",
                fontWeight: 600,
                margin: 0,
              }}
            >
              {n.name}
            </p>
            <p
              style={{
                fontSize: "11px",
                color: "rgba(255,255,255,0.5)",
                margin: 0,
              }}
            >
              {n.action} · {n.time}
            </p>
          </div>
          <div
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: "#22c55e",
              flexShrink: 0,
              boxShadow: "0 0 8px #22c55e",
            }}
          />
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          minHeight: "100vh",
          maxWidth: "1400px",
          margin: "0 auto",
          padding: "0 40px",
          alignItems: "center",
          gap: "60px",
        }}
      >
        {/* Left */}
        <div style={{ paddingTop: "80px", paddingBottom: "80px" }}>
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
            Currently taking on new clients
          </div>
          <h1
            style={{
              fontFamily: "var(--font-heading, 'Syne', sans-serif)",
              fontSize: "clamp(40px, 5vw, 72px)",
              fontWeight: 800,
              lineHeight: 1.05,
              marginBottom: "24px",
              color: "#fff",
            }}
          >
            We Build Digital
            <br />
            <span
              style={{
                background: "linear-gradient(135deg, #9333ea, #4f46e5)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Products That
            </span>
            <br />
            Generate Revenue
          </h1>
          <p
            style={{
              fontSize: "18px",
              color: "rgba(255,255,255,0.65)",
              lineHeight: 1.7,
              marginBottom: "36px",
              maxWidth: "480px",
            }}
          >
            Custom websites, mobile apps & AI automation for ambitious UK
            businesses. No templates. No compromises. Just results that
            compound.
          </p>
          <div
            style={{
              display: "flex",
              gap: "16px",
              flexWrap: "wrap",
              marginBottom: "48px",
            }}
          >
            <a
              href="/book-consultation"
              style={{
                background: "linear-gradient(135deg, #9333ea, #4f46e5)",
                borderRadius: "14px",
                padding: "16px 32px",
                fontSize: "16px",
                fontWeight: 700,
                color: "#fff",
                textDecoration: "none",
                boxShadow: "0 8px 32px rgba(147,51,234,0.4)",
              }}
            >
              Book Free Strategy Call
            </a>
            <a
              href="/services"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: "14px",
                padding: "16px 32px",
                fontSize: "16px",
                fontWeight: 600,
                color: "#fff",
                textDecoration: "none",
              }}
            >
              View Work →
            </a>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "20px",
            }}
          >
            {stats.map((s) => (
              <div key={s.label}>
                <div
                  style={{
                    fontFamily: "var(--font-heading, 'Syne', sans-serif)",
                    fontSize: "28px",
                    fontWeight: 800,
                    background: "linear-gradient(135deg, #fff, #c084fc)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  {s.value}
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "rgba(255,255,255,0.5)",
                    marginTop: "2px",
                  }}
                >
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — live build mockup */}
        <div
          style={{
            position: "relative",
            paddingTop: "80px",
            paddingBottom: "80px",
          }}
        >
          <div
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "20px",
              overflow: "hidden",
              boxShadow: "0 40px 80px rgba(0,0,0,0.5)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "12px 16px",
                background: "rgba(255,255,255,0.04)",
                borderBottom: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
                <div
                  key={c}
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "50%",
                    background: c,
                  }}
                />
              ))}
              <div
                style={{
                  flex: 1,
                  background: "rgba(255,255,255,0.06)",
                  borderRadius: "6px",
                  padding: "4px 12px",
                  fontSize: "11px",
                  color: "rgba(255,255,255,0.4)",
                  marginLeft: "8px",
                }}
              >
                sitebuildup.co.uk
              </div>
            </div>
            <div style={{ padding: "24px", minHeight: "380px" }}>
              <div
                style={{
                  height: "16px",
                  background:
                    "linear-gradient(90deg, rgba(255,255,255,0.06), rgba(147,51,234,0.2), rgba(255,255,255,0.06))",
                  borderRadius: "8px",
                  marginBottom: "12px",
                  width: "60%",
                  backgroundSize: "200% 100%",
                  animation: "shimmer 2s infinite",
                }}
              />
              <div
                style={{
                  height: "48px",
                  background: "rgba(147,51,234,0.15)",
                  borderRadius: "12px",
                  marginBottom: "16px",
                }}
              />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "12px",
                  marginBottom: "16px",
                }}
              >
                {["Website Design", "Mobile Apps", "AI Automation"].map((s) => (
                  <div
                    key={s}
                    style={{
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: "12px",
                      padding: "16px 12px",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: "20px", marginBottom: "6px" }}>
                      ⚡
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        color: "rgba(255,255,255,0.7)",
                        fontWeight: 600,
                      }}
                    >
                      {s}
                    </div>
                  </div>
                ))}
              </div>
              <div
                style={{
                  background: "rgba(255,255,255,0.06)",
                  borderRadius: "4px",
                  height: "4px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    background: "linear-gradient(90deg, #9333ea, #4f46e5)",
                    width: "73%",
                    borderRadius: "4px",
                  }}
                />
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: "6px",
                }}
              >
                <span
                  style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)" }}
                >
                  Build progress
                </span>
                <span
                  style={{
                    fontSize: "11px",
                    color: "#c084fc",
                    fontWeight: 600,
                  }}
                >
                  73% complete
                </span>
              </div>
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              top: "100px",
              right: "-20px",
              background: "rgba(15,15,30,0.95)",
              border: "1px solid rgba(34,197,94,0.3)",
              borderRadius: "16px",
              padding: "16px",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            }}
          >
            <div
              style={{
                fontSize: "11px",
                color: "rgba(255,255,255,0.5)",
                marginBottom: "4px",
              }}
            >
              Project Delivered
            </div>
            <div
              style={{ fontSize: "16px", fontWeight: 700, color: "#22c55e" }}
            >
              ✓ On time & budget
            </div>
          </div>
        </div>
      </div>

      {/* Client logos */}
      <div
        style={{
          borderTop: "1px solid rgba(255,255,255,0.06)",
          padding: "32px 40px",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontSize: "12px",
            color: "rgba(255,255,255,0.3)",
            marginBottom: "20px",
            textTransform: "uppercase",
            letterSpacing: "2px",
          }}
        >
          Trusted by ambitious brands
        </p>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "32px",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {clients.map((c) => (
            <span
              key={c}
              style={{
                fontSize: "14px",
                fontWeight: 700,
                color: "rgba(255,255,255,0.25)",
                letterSpacing: "1px",
                textTransform: "uppercase",
              }}
            >
              {c}
            </span>
          ))}
        </div>
      </div>

      <style>{`@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }`}</style>
    </div>
  );
}
