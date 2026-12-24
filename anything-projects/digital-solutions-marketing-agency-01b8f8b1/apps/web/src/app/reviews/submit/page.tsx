// @ts-nocheck
"use client";
import { useState, useEffect } from "react";

/**
 * Review request + submission page — /reviews/submit
 * Clients land here from a post-project email. Simple star rating + text.
 */
export default function SubmitReviewPage() {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  // Pre-fill from URL params (e.g. /reviews/submit?email=x&name=y)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("email")) setEmail(params.get("email"));
    if (params.get("name")) setName(params.get("name"));
    if (params.get("service")) setServiceType(params.get("service"));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) {
      setError("Please select a star rating");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_name: name,
          client_company: company,
          client_email: email,
          service_type: serviceType,
          rating,
          review_text: reviewText,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit review");
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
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
        <div style={{ textAlign: "center", maxWidth: "440px" }}>
          <div style={{ fontSize: "72px", marginBottom: "20px" }}>🙏</div>
          <h1
            style={{
              fontFamily: "var(--font-heading,'Syne',sans-serif)",
              fontSize: "30px",
              fontWeight: 800,
              color: "#fff",
              marginBottom: "12px",
            }}
          >
            Thank you!
          </h1>
          <p
            style={{
              color: "rgba(255,255,255,0.6)",
              fontSize: "16px",
              lineHeight: 1.7,
              marginBottom: "32px",
            }}
          >
            Your review means the world to our small team. It helps other
            businesses find us and helps us keep improving.
          </p>
          <a
            href="/"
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
            Back to SiteBuildUp →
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
      <div style={{ maxWidth: "560px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(245,158,11,0.15)",
              border: "1px solid rgba(245,158,11,0.3)",
              borderRadius: "100px",
              padding: "6px 16px",
              fontSize: "13px",
              color: "#fbbf24",
              marginBottom: "16px",
            }}
          >
            ⭐ Review your experience
          </div>
          <h1
            style={{
              fontFamily: "var(--font-heading,'Syne',sans-serif)",
              fontSize: "clamp(26px,4vw,36px)",
              fontWeight: 800,
              color: "#fff",
              marginBottom: "8px",
            }}
          >
            How did we do?
          </h1>
          <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "15px" }}>
            Takes 60 seconds. Honest feedback welcome — good or bad.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "24px",
            padding: "32px",
          }}
        >
          {/* Star rating */}
          <div style={{ textAlign: "center", marginBottom: "28px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "8px",
                marginBottom: "8px",
              }}
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHovered(star)}
                  onMouseLeave={() => setHovered(0)}
                  onClick={() => setRating(star)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "40px",
                    color:
                      star <= (hovered || rating)
                        ? "#f59e0b"
                        : "rgba(255,255,255,0.15)",
                    transition: "all 0.15s ease",
                    transform:
                      star <= (hovered || rating) ? "scale(1.1)" : "scale(1)",
                    padding: "4px",
                  }}
                >
                  ★
                </button>
              ))}
            </div>
            <p
              style={{
                color: "rgba(255,255,255,0.4)",
                fontSize: "13px",
                margin: 0,
                height: "18px",
              }}
            >
              {rating === 5
                ? "Amazing — thank you! 🎉"
                : rating === 4
                  ? "Great — we're glad!"
                  : rating === 3
                    ? "Good — how could we improve?"
                    : rating === 2
                      ? "Not great — we'd love to know more"
                      : rating === 1
                        ? "Oh no — please tell us what went wrong"
                        : "Select your rating"}
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "12px",
              marginBottom: "12px",
            }}
          >
            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: "10px",
                padding: "12px 14px",
                fontSize: "14px",
                color: "#fff",
                outline: "none",
              }}
            />
            <input
              type="text"
              placeholder="Company (optional)"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: "10px",
                padding: "12px 14px",
                fontSize: "14px",
                color: "#fff",
                outline: "none",
              }}
            />
          </div>
          <input
            type="email"
            placeholder="Your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: "100%",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "10px",
              padding: "12px 14px",
              fontSize: "14px",
              color: "#fff",
              outline: "none",
              marginBottom: "12px",
            }}
          />
          <select
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
            style={{
              width: "100%",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "10px",
              padding: "12px 14px",
              fontSize: "14px",
              color: "#fff",
              outline: "none",
              marginBottom: "12px",
            }}
          >
            <option value="">What did we build for you? (optional)</option>
            <option>Website Design</option>
            <option>Mobile App</option>
            <option>AI Automation</option>
            <option>E-Commerce</option>
            <option>SEO & Marketing</option>
            <option>Other</option>
          </select>
          <textarea
            placeholder="Tell us about your experience..."
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            required
            rows={4}
            style={{
              width: "100%",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "10px",
              padding: "12px 14px",
              fontSize: "14px",
              color: "#fff",
              outline: "none",
              marginBottom: "16px",
              resize: "vertical",
              fontFamily: "inherit",
            }}
          />

          {error && (
            <p
              style={{
                color: "#f87171",
                fontSize: "13px",
                marginBottom: "12px",
              }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: "100%",
              background: "linear-gradient(135deg,#9333ea,#4f46e5)",
              border: "none",
              borderRadius: "12px",
              padding: "16px",
              fontSize: "16px",
              fontWeight: 700,
              color: "#fff",
              cursor: submitting ? "not-allowed" : "pointer",
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {submitting ? "Submitting..." : "Submit Review →"}
          </button>
        </form>
      </div>
    </div>
  );
}
