// @ts-nocheck
"use client";
import { useState, useEffect } from "react";

/**
 * Public contract signing page — /contracts/sign?token=xxx
 * Client reviews contract text and types their name to sign.
 */
export default function SignContractPage() {
  const [token, setToken] = useState(null);

  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [signature, setSignature] = useState("");
  const [signing, setSigning] = useState(false);
  const [signed, setSigned] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("token");
    setToken(t);
    if (!t) {
      setError("No contract token provided");
      setLoading(false);
      return;
    }
    fetch(`/api/contracts?token=${t}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load contract");
        setContract(data.contract);
        if (data.contract.status === "signed") setSigned(true);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSign = async () => {
    if (!signature.trim()) return;
    setSigning(true);
    try {
      const res = await fetch("/api/contracts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, signature_name: signature.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to sign");
      setSigned(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSigning(false);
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
        <p style={{ color: "rgba(255,255,255,0.5)" }}>Loading contract...</p>
      </div>
    );
  }

  if (error || !contract) {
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
            Contract unavailable
          </h1>
          <p
            style={{
              color: "rgba(255,255,255,0.5)",
              fontSize: "14px",
              marginBottom: "24px",
            }}
          >
            {error || "This contract could not be found."}
          </p>
          <a href="/" style={{ color: "#c084fc", fontSize: "14px" }}>
            ← Back to site
          </a>
        </div>
      </div>
    );
  }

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
              background: "rgba(13,148,136,0.15)",
              border: "1px solid rgba(13,148,136,0.3)",
              borderRadius: "100px",
              padding: "6px 16px",
              fontSize: "13px",
              color: "#5eead4",
              marginBottom: "16px",
            }}
          >
            ✍️ Contract for signature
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
            Project Agreement
          </h1>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "14px" }}>
            Between SiteBuildUp and {contract.client_name}
          </p>
        </div>

        {signed ? (
          /* Signed state */
          <div
            style={{
              background: "rgba(34,197,94,0.08)",
              border: "1px solid rgba(34,197,94,0.3)",
              borderRadius: "24px",
              padding: "48px 32px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "64px", marginBottom: "16px" }}>🎉</div>
            <h2
              style={{
                fontFamily: "var(--font-heading,'Syne',sans-serif)",
                fontSize: "26px",
                fontWeight: 800,
                color: "#4ade80",
                marginBottom: "12px",
              }}
            >
              Contract Signed!
            </h2>
            <p
              style={{
                color: "rgba(255,255,255,0.7)",
                fontSize: "15px",
                lineHeight: 1.7,
                marginBottom: "8px",
              }}
            >
              Signed by{" "}
              <strong style={{ color: "#fff" }}>
                {contract.signature_name}
              </strong>
            </p>
            <p
              style={{
                color: "rgba(255,255,255,0.5)",
                fontSize: "13px",
                marginBottom: "32px",
              }}
            >
              on{" "}
              {new Date(contract.signed_at).toLocaleString("en-GB", {
                dateStyle: "long",
                timeStyle: "short",
              })}
            </p>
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
          </div>
        ) : (
          /* Signable state */
          <>
            {/* Contract text */}
            <div
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "20px",
                padding: "32px",
                marginBottom: "24px",
              }}
            >
              <div
                style={{
                  color: "rgba(255,255,255,0.75)",
                  fontSize: "14px",
                  lineHeight: 1.8,
                  whiteSpace: "pre-wrap",
                }}
              >
                {contract.contract_text}
              </div>
            </div>

            {/* Signature box */}
            <div
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "20px",
                padding: "32px",
              }}
            >
              <h3
                style={{
                  fontFamily: "var(--font-heading,'Syne',sans-serif)",
                  fontSize: "18px",
                  fontWeight: 700,
                  color: "#fff",
                  marginBottom: "8px",
                }}
              >
                Sign to agree
              </h3>
              <p
                style={{
                  color: "rgba(255,255,255,0.5)",
                  fontSize: "13px",
                  marginBottom: "20px",
                  lineHeight: 1.6,
                }}
              >
                Type your full legal name below. By signing, you agree to the
                terms outlined above. Your signature is legally binding and
                timestamped.
              </p>
              <input
                type="text"
                placeholder="Type your full name"
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  borderRadius: "12px",
                  padding: "16px 18px",
                  fontSize: "18px",
                  color: "#fff",
                  outline: "none",
                  marginBottom: "16px",
                  fontFamily: "var(--font-heading,'Syne',sans-serif)",
                  fontStyle: "italic",
                }}
              />
              <button
                onClick={handleSign}
                disabled={!signature.trim() || signing}
                style={{
                  width: "100%",
                  background: signature.trim()
                    ? "linear-gradient(135deg,#0d9488,#059669)"
                    : "rgba(255,255,255,0.06)",
                  border: "none",
                  borderRadius: "12px",
                  padding: "16px",
                  fontSize: "16px",
                  fontWeight: 700,
                  color: signature.trim() ? "#fff" : "rgba(255,255,255,0.3)",
                  cursor: signature.trim() ? "pointer" : "not-allowed",
                  transition: "all 0.2s",
                }}
              >
                {signing
                  ? "Signing..."
                  : `✍️ Sign as ${signature.trim() || "—"}`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
