// @ts-nocheck
"use client";
import { useState, useEffect } from "react";

// Generated cinematic agency background video
const VIDEO_URL =
  "/anything-uploads/959ef186-a8c6-407e-a51e-047e83c922cb.mp4";

export default function VideoBgHero() {
  const [videoLoaded, setVideoLoaded] = useState(false);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#030308",
        fontFamily: "var(--font-body, 'Plus Jakarta Sans', sans-serif)",
        position: "relative",
        overflowX: "hidden",
      }}
    >
      {/* Video background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        onLoadedData={() => setVideoLoaded(true)}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          zIndex: 0,
          opacity: videoLoaded ? 0.45 : 0,
          transition: "opacity 1.5s ease",
        }}
      >
        <source src={VIDEO_URL} type="video/mp4" />
      </video>

      {/* Gradient overlay for readability */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(3,3,8,0.7) 0%, rgba(3,3,8,0.5) 50%, rgba(3,3,8,0.9) 100%)",
          zIndex: 1,
        }}
      />

      {/* Back nav */}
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
          background: "rgba(100,116,139,0.3)",
          border: "1px solid rgba(148,163,184,0.4)",
          borderRadius: "100px",
          padding: "6px 14px",
          fontSize: "12px",
          color: "#cbd5e1",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        🎬 Variant 3: Cinematic Video
      </div>

      {/* Content */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "100px 24px 60px",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: "100px",
            padding: "6px 16px",
            fontSize: "13px",
            color: "rgba(255,255,255,0.8)",
            marginBottom: "32px",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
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
          UK's most trusted digital agency
        </div>

        <h1
          style={{
            fontFamily: "var(--font-heading, 'Syne', sans-serif)",
            fontSize: "clamp(40px, 7vw, 96px)",
            fontWeight: 800,
            color: "#fff",
            lineHeight: 1.05,
            marginBottom: "24px",
            maxWidth: "900px",
            textShadow: "0 4px 40px rgba(0,0,0,0.5)",
          }}
        >
          Digital products
          <br />
          <span
            style={{
              background: "linear-gradient(135deg, #c084fc, #818cf8, #67e8f9)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            engineered to impress
          </span>
        </h1>

        <p
          style={{
            fontSize: "19px",
            color: "rgba(255,255,255,0.75)",
            maxWidth: "560px",
            lineHeight: 1.7,
            marginBottom: "44px",
            textShadow: "0 2px 20px rgba(0,0,0,0.5)",
          }}
        >
          Websites, mobile apps and AI automation for businesses that refuse to
          blend in. Crafted with obsessive attention to detail.
        </p>

        <div
          style={{
            display: "flex",
            gap: "16px",
            flexWrap: "wrap",
            justifyContent: "center",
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
              padding: "18px 40px",
              fontSize: "17px",
              fontWeight: 700,
              color: "#fff",
              textDecoration: "none",
              boxShadow: "0 8px 40px rgba(147,51,234,0.5)",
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
              background: "rgba(255,255,255,0.1)",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: "16px",
              padding: "18px 40px",
              fontSize: "17px",
              fontWeight: 600,
              color: "#fff",
              textDecoration: "none",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
            }}
          >
            Explore Our Work
          </a>
        </div>

        {/* Trust strip */}
        <div
          style={{
            marginTop: "80px",
            display: "flex",
            gap: "40px",
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          {[
            { v: "2019", l: "Founded" },
            { v: "15", l: "Services" },
            { v: "37", l: "Published prices" },
            { v: "£795", l: "Websites from" },
          ].map((s) => (
            <div key={s.l} style={{ textAlign: "center" }}>
              <div
                style={{
                  fontFamily: "var(--font-heading, 'Syne', sans-serif)",
                  fontSize: "28px",
                  fontWeight: 800,
                  color: "#fff",
                }}
              >
                {s.v}
              </div>
              <div
                style={{
                  fontSize: "12px",
                  color: "rgba(255,255,255,0.5)",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                {s.l}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
