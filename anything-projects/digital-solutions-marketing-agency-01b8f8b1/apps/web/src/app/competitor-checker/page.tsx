// @ts-nocheck
"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  Search,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  Loader2,
  Globe,
  TrendingUp,
  ArrowRight,
} from "lucide-react";

const STATUS_STYLES = {
  pass: {
    icon: CheckCircle,
    color: "#10B981",
    bg: "rgba(16,185,129,0.08)",
    border: "rgba(16,185,129,0.25)",
    label: "Pass",
  },
  warn: {
    icon: AlertTriangle,
    color: "#F59E0B",
    bg: "rgba(245,158,11,0.08)",
    border: "rgba(245,158,11,0.25)",
    label: "Improve",
  },
  fail: {
    icon: XCircle,
    color: "#EF4444",
    bg: "rgba(239,68,68,0.08)",
    border: "rgba(239,68,68,0.25)",
    label: "Fix",
  },
  info: {
    icon: Info,
    color: "#3B82F6",
    bg: "rgba(59,130,246,0.08)",
    border: "rgba(59,130,246,0.25)",
    label: "OK",
  },
};

function ScoreRing({ score }) {
  const color = score >= 80 ? "#10B981" : score >= 60 ? "#F59E0B" : "#EF4444";
  const angle = (score / 100) * 360;
  return (
    <div
      className="relative w-36 h-36 rounded-full flex items-center justify-center shrink-0"
      style={{
        background: `conic-gradient(${color} ${angle}deg, rgba(255,255,255,0.08) ${angle}deg)`,
      }}
    >
      <div className="w-28 h-28 rounded-full bg-[#0a0a1a] flex flex-col items-center justify-center">
        <span className="text-4xl font-black text-white">{score}</span>
        <span className="text-white/40 text-xs">/ 100</span>
      </div>
    </div>
  );
}

export default function CompetitorCheckerPage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const runAudit = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/competitor-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Audit failed");
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const counts = result?.checks
    ? {
        pass: result.checks.filter((c) => c.status === "pass").length,
        warn: result.checks.filter((c) => c.status === "warn").length,
        fail: result.checks.filter((c) => c.status === "fail").length,
      }
    : null;

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30]">
      <Header />

      <div className="max-w-4xl mx-auto px-4 py-16">
        {/* Hero */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-[#9333EA]/10 border border-[#9333EA]/20 rounded-full px-4 py-2 mb-6">
            <Globe size={16} className="text-[#9333EA]" />
            <span className="text-[#9333EA] text-sm font-semibold">
              Free Instant Audit
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-white mb-4">
            Website Competitor Checker
          </h1>
          <p className="text-lg text-white/60 max-w-2xl mx-auto">
            Enter any website — yours or a competitor's — and get an instant
            17-point audit covering SEO, technical health, AI visibility and
            social sharing. See exactly where they're weak.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={runAudit}
          className="flex flex-col sm:flex-row gap-3 mb-12"
        >
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="competitor-website.co.uk"
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-white placeholder-white/30 focus:outline-hidden focus:border-[#9333EA] text-lg"
          />
          <button
            type="submit"
            disabled={loading || !url.trim()}
            className="inline-flex items-center justify-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            {loading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Auditing...
              </>
            ) : (
              <>
                <Search size={20} />
                Run Audit
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="bg-red-500/10 border border-red-500/25 rounded-xl p-4 text-red-300 mb-8">
            {error}
          </div>
        )}

        {/* Results */}
        {result && (
          <div>
            {result.reachable === false ? (
              <div className="bg-red-500/10 border border-red-500/25 rounded-2xl p-8 text-center">
                <XCircle size={40} className="text-red-400 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-white mb-2">
                  Couldn't audit {result.url}
                </h2>
                <p className="text-white/60">{result.error}</p>
              </div>
            ) : (
              <>
                {/* Score card */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-8 flex flex-col sm:flex-row items-center gap-8">
                  <ScoreRing score={result.score} />
                  <div className="flex-1 text-center sm:text-left">
                    <h2 className="text-2xl font-bold text-white mb-2 break-all">
                      {result.url}
                    </h2>
                    <div className="flex flex-wrap gap-3 justify-center sm:justify-start mb-4">
                      <span className="flex items-center gap-1.5 text-green-400 text-sm font-semibold">
                        <CheckCircle size={16} /> {counts.pass} passed
                      </span>
                      <span className="flex items-center gap-1.5 text-yellow-400 text-sm font-semibold">
                        <AlertTriangle size={16} /> {counts.warn} to improve
                      </span>
                      <span className="flex items-center gap-1.5 text-red-400 text-sm font-semibold">
                        <XCircle size={16} /> {counts.fail} critical
                      </span>
                    </div>
                    <p className="text-white/50 text-sm">
                      Text-to-code ratio: {result.textRatio}% · HTML size:{" "}
                      {result.htmlSizeKb}KB
                    </p>
                  </div>
                </div>

                {/* Checks */}
                <div className="space-y-3">
                  {result.checks.map((check, i) => {
                    const style =
                      STATUS_STYLES[check.status] || STATUS_STYLES.info;
                    const Icon = style.icon;
                    return (
                      <div
                        key={i}
                        className="rounded-xl p-5 flex items-start gap-4"
                        style={{
                          background: style.bg,
                          border: `1px solid ${style.border}`,
                        }}
                      >
                        <Icon
                          size={22}
                          className="shrink-0 mt-0.5"
                          style={{ color: style.color }}
                        />
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="text-white font-bold">
                              {check.name}
                            </h3>
                            <span
                              className="text-xs font-bold px-2 py-0.5 rounded-full"
                              style={{
                                color: style.color,
                                background: "rgba(255,255,255,0.06)",
                              }}
                            >
                              {style.label}
                            </span>
                          </div>
                          <p className="text-white/60 text-sm">
                            {check.detail}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* CTA */}
                <div className="mt-12 bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-2xl p-8 text-center">
                  <TrendingUp
                    size={40}
                    className="text-[#9333EA] mx-auto mb-4"
                  />
                  <h2 className="text-2xl font-bold text-white mb-3">
                    Want to Beat This Score?
                  </h2>
                  <p className="text-white/70 mb-6 max-w-xl mx-auto">
                    We fix every issue in this report — and the ones automated
                    tools can't see. Free consultation, fixed-price quote, no
                    obligation.
                  </p>
                  <a
                    href="/book-consultation"
                    className="inline-flex items-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-opacity"
                  >
                    Book My Free Consultation <ArrowRight size={20} />
                  </a>
                </div>
              </>
            )}
          </div>
        )}

        {/* What we check */}
        {!result && !loading && (
          <div className="bg-white/3 border border-white/8 rounded-2xl p-8">
            <h2 className="text-xl font-bold text-white mb-4">
              What the audit checks
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                "Title & meta descriptions",
                "Heading structure",
                "Open Graph social tags",
                "Schema / structured data",
                "Canonical URLs",
                "Text-to-code ratio",
                "Image alt text",
                "robots.txt & sitemap.xml",
                "llms.txt (AI visibility)",
                "Analytics detection",
                "HTTPS security",
                "Mobile viewport",
                "Favicon",
                "Page weight",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 text-white/60 text-sm"
                >
                  <CheckCircle
                    size={14}
                    className="text-[#10B981] shrink-0"
                  />
                  {item}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
