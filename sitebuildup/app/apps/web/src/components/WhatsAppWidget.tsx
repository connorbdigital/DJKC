// @ts-nocheck
"use client";
import { useState, useEffect } from "react";

/**
 * Upgraded WhatsApp Business widget with lead capture.
 * Captures name + message intent before opening WhatsApp,
 * and logs the lead to the database for follow-up.
 */
export default function WhatsAppWidget({ phone = "447842630368" }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [intent, setIntent] = useState("Website");
  const [sent, setSent] = useState(false);
  const [showBubble, setShowBubble] = useState(false);

  useEffect(() => {
    // Show attention bubble after 8 seconds
    const t = setTimeout(() => setShowBubble(true), 8000);
    return () => clearTimeout(t);
  }, []);

  const intents = ["Website", "Mobile App", "AI Automation", "SEO", "Other"];

  const handleSend = async () => {
    // Log the lead (non-blocking)
    try {
      await fetch("/api/waitlist/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name || "WhatsApp visitor",
          email: `whatsapp-${Date.now()}@lead.sitebuildup.co.uk`,
          waitlist_type: "whatsapp_lead",
          marketing_service: intent,
          message: message || "WhatsApp enquiry",
        }),
      });
    } catch (e) {
      console.error("WhatsApp lead log failed:", e);
    }

    // Build the WhatsApp message
    const text = encodeURIComponent(
      `Hi SiteBuildUp! I'm ${name || "interested in your services"}. I'm looking for help with: ${intent}. ${message ? `Details: ${message}` : ""}`,
    );
    window.open(`https://wa.me/${phone}?text=${text}`, "_blank");
    setSent(true);
    setTimeout(() => {
      setOpen(false);
      setSent(false);
      setName("");
      setMessage("");
    }, 2000);
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: "104px",
        right: "24px",
        zIndex: 200,
        fontFamily: "var(--font-body, 'Plus Jakarta Sans', sans-serif)",
      }}
    >
      {/* Attention bubble */}
      {!open && showBubble && (
        <div
          onClick={() => {
            setOpen(true);
            setShowBubble(false);
          }}
          style={{
            position: "absolute",
            bottom: "70px",
            right: "0",
            width: "min(220px, calc(100vw - 3rem))",
            background: "#050510",
            border: "1px solid rgba(37,211,102,0.3)",
            borderRadius: "16px 16px 4px 16px",
            padding: "12px 14px",
            cursor: "pointer",
            boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            animation: "waPop 0.3s ease",
          }}
        >
          <p
            style={{
              fontSize: "12px",
              color: "#fff",
              fontWeight: 600,
              margin: 0,
            }}
          >
            👋 Need help?
          </p>
          <p
            style={{
              fontSize: "11px",
              color: "rgba(255,255,255,0.55)",
              margin: "2px 0 0",
            }}
          >
            Chat with us on WhatsApp — we reply in minutes
          </p>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowBubble(false);
            }}
            style={{
              position: "absolute",
              top: "6px",
              right: "8px",
              background: "none",
              border: "none",
              color: "rgba(255,255,255,0.4)",
              cursor: "pointer",
              fontSize: "14px",
              padding: "2px",
            }}
          >
            ×
          </button>
        </div>
      )}

      {/* Chat panel */}
      {open && (
        <div
          style={{
            position: "absolute",
            bottom: "70px",
            right: "0",
            width: "min(320px, calc(100vw - 3rem))",
            background: "#050510",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "20px",
            overflow: "hidden",
            boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
            animation: "waPop 0.25s ease",
          }}
        >
          {/* Header */}
          <div
            style={{
              background: "linear-gradient(135deg, #075E54, #128C7E)",
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                background: "rgba(255,255,255,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "16px",
              }}
            >
              💬
            </div>
            <div style={{ flex: 1 }}>
              <p
                style={{
                  color: "#fff",
                  fontSize: "14px",
                  fontWeight: 700,
                  margin: 0,
                }}
              >
                SiteBuildUp Team
              </p>
              <p
                style={{
                  color: "rgba(255,255,255,0.7)",
                  fontSize: "11px",
                  margin: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <span
                  style={{
                    width: "6px",
                    height: "6px",
                    borderRadius: "50%",
                    background: "#4ade80",
                    display: "inline-block",
                  }}
                />{" "}
                Online now
              </p>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{
                background: "none",
                border: "none",
                color: "rgba(255,255,255,0.7)",
                cursor: "pointer",
                fontSize: "18px",
                padding: "4px",
              }}
            >
              ×
            </button>
          </div>

          {/* Body */}
          {!sent ? (
            <div style={{ padding: "16px" }}>
              <div
                style={{
                  background: "rgba(255,255,255,0.06)",
                  borderRadius: "12px 12px 12px 4px",
                  padding: "10px 14px",
                  marginBottom: "14px",
                }}
              >
                <p
                  style={{
                    color: "rgba(255,255,255,0.8)",
                    fontSize: "13px",
                    margin: 0,
                    lineHeight: 1.5,
                  }}
                >
                  Hi! 👋 What can we help you build today?
                </p>
              </div>

              <p
                style={{
                  fontSize: "11px",
                  color: "rgba(255,255,255,0.4)",
                  marginBottom: "6px",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                I'm interested in...
              </p>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "6px",
                  marginBottom: "12px",
                }}
              >
                {intents.map((i) => (
                  <button
                    key={i}
                    onClick={() => setIntent(i)}
                    style={{
                      background:
                        intent === i
                          ? "rgba(37,211,102,0.2)"
                          : "rgba(255,255,255,0.06)",
                      border: `1px solid ${intent === i ? "rgba(37,211,102,0.5)" : "rgba(255,255,255,0.1)"}`,
                      borderRadius: "100px",
                      padding: "5px 12px",
                      fontSize: "12px",
                      color: intent === i ? "#4ade80" : "rgba(255,255,255,0.6)",
                      cursor: "pointer",
                    }}
                  >
                    {i}
                  </button>
                ))}
              </div>

              <input
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "10px",
                  padding: "10px 12px",
                  fontSize: "13px",
                  color: "#fff",
                  outline: "none",
                  marginBottom: "8px",
                }}
              />
              <textarea
                placeholder="Tell us about your project (optional)"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={2}
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "10px",
                  padding: "10px 12px",
                  fontSize: "13px",
                  color: "#fff",
                  outline: "none",
                  marginBottom: "12px",
                  resize: "none",
                  fontFamily: "inherit",
                }}
              />
              <button
                onClick={handleSend}
                style={{
                  width: "100%",
                  background: "linear-gradient(135deg, #25D366, #128C7E)",
                  border: "none",
                  borderRadius: "12px",
                  padding: "12px",
                  fontSize: "14px",
                  fontWeight: 700,
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                Chat on WhatsApp →
              </button>
            </div>
          ) : (
            <div style={{ padding: "40px 20px", textAlign: "center" }}>
              <div style={{ fontSize: "48px", marginBottom: "12px" }}>✅</div>
              <p
                style={{
                  color: "#fff",
                  fontSize: "15px",
                  fontWeight: 700,
                  margin: 0,
                }}
              >
                Opening WhatsApp...
              </p>
              <p
                style={{
                  color: "rgba(255,255,255,0.5)",
                  fontSize: "12px",
                  margin: "4px 0 0",
                }}
              >
                We'll reply within minutes
              </p>
            </div>
          )}
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => {
          setOpen(!open);
          setShowBubble(false);
        }}
        aria-label="Chat on WhatsApp"
        style={{
          width: "56px",
          height: "56px",
          borderRadius: "50%",
          background: open
            ? "#050510"
            : "linear-gradient(135deg, #25D366, #128C7E)",
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 8px 32px rgba(37,211,102,0.4)",
          fontSize: "26px",
          marginLeft: "auto",
          transition: "transform 0.2s ease",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.08)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        {open ? "✕" : "💬"}
      </button>

      <style>{`@keyframes waPop { from { opacity: 0; transform: translateY(8px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }`}</style>
    </div>
  );
}
