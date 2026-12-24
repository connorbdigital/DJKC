// @ts-nocheck
"use client";
import { useState, useEffect } from "react";

/**
 * Public proposal view page — /proposals/[token]
 * Client reviews the proposal and accepts or declines.
 */
export default function ViewProposalPage({ params }) {
  const token = params?.token;

  const [proposal, setProposal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [action, setAction] = useState(null);

  useEffect(() => {
    if (!token) {
      setError("No proposal token provided");
      setLoading(false);
      return;
    }
    fetch(`/api/proposals?token=${token}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load proposal");
        setProposal(data.proposal);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  const handleAction = async (decision) => {
    setAction(decision);
    try {
      const res = await fetch("/api/proposals", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, action: decision }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update proposal");
      setProposal(data.proposal);
    } catch (err) {
      setError(err.message);
      setAction(null);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#050510",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "var(--font-body,'Plus Jakarta Sans',sans-serif)",
        }}
      >
        <p style={{ color: "rgba(255,255,255,0.5)" }}>Loading proposal...</p>
      </div>
    );
  }

  if (error || !proposal) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#050510",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "var(--font-body,'Plus Jakarta Sans',sans-serif)",
          padding: "24px",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>⚠️</div>
          <h1
            style={{
              color: "#fff",
              fontSize: "22px",
              fontWeight: 700,
              marginBottom: "8px",
            }}
          >
            Proposal unavailable
          </h1>
          <p
            style={{
              color: "rgba(255,255,255,0.5)",
              fontSize: "14px",
              marginBottom: "24px",
            }}
          >
            {error || "This proposal could not be found."}
          </p>
          <a href="/" style={{ color: "#c084fc", fontSize: "14px" }}>
            ← Back to site
          </a>
        </div>
      </div>
    );
  }

  const items = Array.isArray(proposal.items)
    ? proposal.items
    : JSON.parse(proposal.items || "[]");
  const isDecided =
    proposal.status === "accepted" || proposal.status === "declined";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#050510",
        fontFamily: "var(--font-body,'Plus Jakarta Sans',sans-serif)",
        padding: "40px 24px",
      }}
    >
      <div style={{ maxWidth: "720px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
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
              marginBottom: "16px",
            }}
          >
            📋 Project Proposal
          </div>
          <h1
            style={{
              fontFamily: "var(--font-heading,'Syne',sans-serif)",
              fontSize: "32px",
              fontWeight: 800,
              color: "#fff",
              marginBottom: "8px",
            }}
          >
            Proposal for {proposal.client_name}
          </h1>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "14px" }}>
            From SiteBuildUp ·{" "}
            {new Date(proposal.created_at).toLocaleDateString("en-GB", {
              dateStyle: "long",
            })}
          </p>
        </div>

        {/* Summary */}
        {proposal.service_summary && (
          <div
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "20px",
              padding: "28px",
              marginBottom: "20px",
            }}
          >
            <p
              style={{
                color: "rgba(255,255,255,0.75)",
                fontSize: "15px",
                lineHeight: 1.7,
                margin: 0,
              }}
            >
              {proposal.service_summary}
            </p>
          </div>
        )}

        {/* Line items */}
        <div
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "20px",
            padding: "28px",
            marginBottom: "20px",
          }}
        >
          <h3
            style={{
              fontFamily: "var(--font-heading,'Syne',sans-serif)",
              fontSize: "16px",
              fontWeight: 700,
              color: "#fff",
              marginBottom: "16px",
            }}
          >
            What's included
          </h3>
          {items.map((item, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px 0",
                borderBottom:
                  i < items.length - 1
                    ? "1px solid rgba(255,255,255,0.06)"
                    : "none",
              }}
            >
              <div>
                <p
                  style={{
                    color: "#fff",
                    fontSize: "14px",
                    fontWeight: 600,
                    margin: 0,
                  }}
                >
                  {item.name}
                </p>
                {item.description && (
                  <p
                    style={{
                      color: "rgba(255,255,255,0.45)",
                      fontSize: "12px",
                      margin: "2px 0 0",
                    }}
                  >
                    {item.description}
                  </p>
                )}
              </div>
              <span
                style={{
                  color: "#c084fc",
                  fontSize: "15px",
                  fontWeight: 700,
                  flexShrink: 0,
                  marginLeft: "16px",
                }}
              >
                £{(Number(item.price) || 0).toLocaleString()}
              </span>
            </div>
          ))}
          {/* Total */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "20px",
              paddingTop: "20px",
              borderTop: "2px solid rgba(147,51,234,0.3)",
            }}
          >
            <span
              style={{
                color: "rgba(255,255,255,0.6)",
                fontSize: "15px",
                fontWeight: 600,
              }}
            >
              Total investment
            </span>
            <span
              style={{
                fontFamily: "var(--font-heading,'Syne',sans-serif)",
                color: "#c084fc",
                fontSize: "28px",
                fontWeight: 800,
              }}
            >
              £{Number(proposal.total_amount || 0).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Decision */}
        {isDecided ? (
          <div
            style={{
              background:
                proposal.status === "accepted"
                  ? "rgba(34,197,94,0.08)"
                  : "rgba(239,68,68,0.08)",
              border: `1px solid ${proposal.status === "accepted" ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`,
              borderRadius: "20px",
              padding: "40px 32px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "56px", marginBottom: "12px" }}>
              {proposal.status === "accepted" ? "🎉" : "📋"}
            </div>
            <h2
              style={{
                fontFamily: "var(--font-heading,'Syne',sans-serif)",
                fontSize: "24px",
                fontWeight: 800,
                color: proposal.status === "accepted" ? "#4ade80" : "#f87171",
                marginBottom: "8px",
              }}
            >
              Proposal {proposal.status}
            </h2>
            <p
              style={{
                color: "rgba(255,255,255,0.6)",
                fontSize: "14px",
                marginBottom: "24px",
              }}
            >
              {proposal.status === "accepted"
                ? "Amazing! We'll be in touch within 24 hours with next steps and your contract."
                : "No problem — if you'd like to discuss alternatives, we're here."}
            </p>
            {proposal.status === "accepted" && (
              <a
                href="/client-portal"
                style={{
                  display: "inline-block",
                  background: "linear-gradient(135deg,#9333ea,#4f46e5)",
                  color: "#fff",
                  textDecoration: "none",
                  padding: "14px 28px",
                  borderRadius: "12px",
                  fontWeight: 700,
                  fontSize: "15px",
                }}
              >
                Go to Client Portal →
              </a>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", gap: "12px" }}>
            <button
              onClick={() => handleAction("accepted")}
              disabled={!!action}
              style={{
                flex: 1,
                background: "linear-gradient(135deg,#059669,#0d9488)",
                border: "none",
                borderRadius: "14px",
                padding: "18px",
                fontSize: "16px",
                fontWeight: 700,
                color: "#fff",
                cursor: "pointer",
                opacity: action && action !== "accepted" ? 0.5 : 1,
              }}
            >
              {action === "accepted" ? "Accepting..." : "✓ Accept Proposal"}
            </button>
            <button
              onClick={() => handleAction("declined")}
              disabled={!!action}
              style={{
                flex: "0 0 auto",
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: "14px",
                padding: "18px 28px",
                fontSize: "15px",
                fontWeight: 600,
                color: "rgba(255,255,255,0.6)",
                cursor: "pointer",
              }}
            >
              Decline
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
