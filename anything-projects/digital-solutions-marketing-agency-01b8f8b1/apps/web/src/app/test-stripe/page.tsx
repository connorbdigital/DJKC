// @ts-nocheck
"use client";
import { useState } from "react";
import Header from "@/components/Header";

export default function StripeTestPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [logs, setLogs] = useState([]);
  const [diagnostic, setDiagnostic] = useState(null);
  const [diagLoading, setDiagLoading] = useState(false);

  const addLog = (message, type = "info") => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, { timestamp, message, type }]);
    console.log(`[${timestamp}] ${message}`);
  };

  const testBasicCheckout = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    setLogs([]);

    addLog("🧪 Starting basic Stripe test...", "info");

    const testData = {
      serviceName: "Test Website Development",
      price: 995, // £995
      guestEmail: "test@example.com",
      guestName: "Test Customer",
      description: "Professional website development service",
      timeline: "2-4 weeks",
      tier: "Professional",
    };

    addLog(
      `📤 Sending test data: ${JSON.stringify(testData, null, 2)}`,
      "info",
    );

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(testData),
      });

      addLog(
        `📥 Response status: ${response.status}`,
        response.ok ? "success" : "error",
      );

      const data = await response.json();
      addLog(
        `Response data: ${JSON.stringify(data, null, 2)}`,
        response.ok ? "success" : "error",
      );

      if (response.ok && data.url) {
        setSuccess(`✅ Checkout session created successfully!`);
        addLog("✅ SUCCESS - Stripe checkout URL generated", "success");

        if (confirm("Test passed! Open Stripe checkout page?")) {
          window.location.href = data.url;
        }
      } else {
        setError(`❌ ${data.error || "Unknown error"}`);
        addLog(
          `❌ FAILED: ${data.error || data.details || "Unknown error"}`,
          "error",
        );
      }
    } catch (err) {
      addLog(`❌ Exception: ${err.message}`, "error");
      setError(`❌ ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testFullCheckout = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    setLogs([]);

    addLog("🚀 Starting full checkout test...", "info");

    const fullData = {
      serviceName: "Premium Web Development Package",
      price: 3995, // £3,995
      guestEmail: "customer@example.com",
      guestName: "John Smith",
      description: "Complete website with custom design, CMS, and SEO",
      features: [
        "Custom Design",
        "Responsive Layout",
        "CMS Integration",
        "SEO Optimization",
        "Analytics Setup",
      ],
      timeline: "4-6 weeks",
      tier: "Premium",
      metadata: {
        project_type: "full_website",
        includes_hosting: "true",
      },
    };

    addLog(`📤 Sending data: ${JSON.stringify(fullData, null, 2)}`, "info");

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fullData),
      });

      addLog(
        `📥 Response status: ${response.status}`,
        response.ok ? "success" : "error",
      );

      const data = await response.json();
      addLog(
        `Response: ${JSON.stringify(data, null, 2)}`,
        response.ok ? "success" : "error",
      );

      if (response.ok && data.url) {
        setSuccess(`✅ Checkout created! Amount: £${data.amount}`);
        addLog(`✅ SUCCESS - Session ID: ${data.sessionId}`, "success");

        if (confirm("Full test passed! Open Stripe checkout?")) {
          window.location.href = data.url;
        }
      } else {
        setError(`❌ ${data.error || "Unknown error"}`);
        addLog(`❌ FAILED: ${JSON.stringify(data)}`, "error");
      }
    } catch (err) {
      addLog(`❌ Exception: ${err.message}`, "error");
      setError(`❌ ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const clearLogs = () => {
    setLogs([]);
    setError(null);
    setSuccess(null);
  };

  const runDiagnostic = async () => {
    setDiagLoading(true);
    setDiagnostic(null);
    setLogs([]);

    addLog("🔍 Running Stripe diagnostic...", "info");

    try {
      const response = await fetch("/api/stripe-diagnostic");
      const data = await response.json();
      setDiagnostic(data);

      if (data.status.includes("✅")) {
        addLog("✅ Stripe key format is valid", "success");
      } else {
        addLog("❌ Stripe key has format issues", "error");
      }
    } catch (error) {
      addLog(`❌ Diagnostic failed: ${error.message}`, "error");
    } finally {
      setDiagLoading(false);
    }
  };

  return (
    <>
      <Header />

      <div className="min-h-screen bg-linear-to-br from-[#0a0a1e] via-[#1a1a3e] to-[#0a0a1e] pt-32 pb-20 px-4">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-black text-white mb-4">
              🧪 Stripe Checkout{" "}
              <span className="bg-linear-to-r from-[#9333EA] to-[#06B6D4] bg-clip-text text-transparent">
                Test Lab
              </span>
            </h1>
            <p className="text-white/70 text-lg">
              Debug and test your Stripe integration with detailed logging
            </p>
          </div>

          {/* DIAGNOSTIC SECTION */}
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-8 mb-6">
            <h2 className="text-2xl font-bold text-blue-400 mb-4 flex items-center gap-2">
              🔍 Stripe Key Diagnostic
            </h2>
            <p className="text-white/70 mb-4">
              Check if your Stripe API key is properly configured and working
            </p>

            <button
              onClick={runDiagnostic}
              disabled={diagLoading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {diagLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Running Diagnostic...
                </>
              ) : (
                <>🔍 Run Full Diagnostic</>
              )}
            </button>

            {diagnostic && (
              <div className="mt-6 bg-black/30 border border-white/10 rounded-lg p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">
                    {diagnostic.status.includes("✅") ? "✅" : "❌"}
                  </span>
                  <span className="text-white font-bold text-xl">
                    {diagnostic.status}
                  </span>
                </div>

                {/* Key Information */}
                <div className="bg-white/5 rounded-lg p-4">
                  <div className="text-white/50 text-sm mb-2">
                    Key Information:
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="text-white/70">Length:</div>
                    <div className="text-white font-mono">
                      {diagnostic.keyInfo.length} chars
                    </div>
                    <div className="text-white/70">Starts with:</div>
                    <div className="text-white font-mono">
                      {diagnostic.keyInfo.starts}
                    </div>
                    <div className="text-white/70">Ends with:</div>
                    <div className="text-white font-mono">
                      {diagnostic.keyInfo.ends}
                    </div>
                    <div className="text-white/70">Type:</div>
                    <div className="text-white font-bold">
                      {diagnostic.keyInfo.type}
                    </div>
                    <div className="text-white/70">Expected:</div>
                    <div className="text-white/50">
                      {diagnostic.keyInfo.expectedLength}
                    </div>
                    <div className="text-white/70">Webhook Secret:</div>
                    <div className="text-white/50">
                      {diagnostic.webhookSecretSet}
                    </div>
                  </div>
                </div>

                {/* API Test Results */}
                {diagnostic.apiTest && (
                  <div
                    className={`rounded-lg p-4 ${
                      diagnostic.apiTest.status.includes("✅")
                        ? "bg-green-500/10 border border-green-500/30"
                        : "bg-red-500/10 border border-red-500/30"
                    }`}
                  >
                    <div
                      className={`font-bold mb-3 flex items-center gap-2 ${
                        diagnostic.apiTest.status.includes("✅")
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {diagnostic.apiTest.status}
                    </div>

                    {diagnostic.apiTest.status.includes("✅") ? (
                      <div className="space-y-3">
                        <p className="text-green-300 text-sm">
                          {diagnostic.apiTest.message}
                        </p>
                        <div className="bg-black/30 rounded-sm p-3 text-sm">
                          <div className="text-white/70 mb-2">
                            Account Details:
                          </div>
                          <div className="text-white">
                            Currency: {diagnostic.apiTest.accountCurrency}
                          </div>
                          <div className="text-white">
                            Products: {diagnostic.apiTest.productsCount} found
                          </div>
                        </div>
                        <div className="space-y-1">
                          {diagnostic.apiTest.tested.map((test, i) => (
                            <div key={i} className="text-green-300 text-sm">
                              {test}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <p className="text-red-300 text-sm font-semibold">
                          {diagnostic.apiTest.message}
                        </p>
                        <div className="bg-black/30 rounded-sm p-3 text-sm space-y-1">
                          <div className="text-white/70">
                            Error Type:{" "}
                            <span className="text-red-300">
                              {diagnostic.apiTest.type}
                            </span>
                          </div>
                          <div className="text-white/70">
                            Code:{" "}
                            <span className="text-red-300">
                              {diagnostic.apiTest.code}
                            </span>
                          </div>
                          <div className="text-white/70">
                            Message:{" "}
                            <span className="text-red-300">
                              {diagnostic.apiTest.error}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {diagnostic.issues && diagnostic.issues.length > 0 && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                    <div className="text-red-400 font-bold mb-3 flex items-center gap-2">
                      ❌ Issues Found:
                    </div>
                    <ul className="space-y-2">
                      {diagnostic.issues.map((issue, i) => (
                        <li key={i} className="text-red-300 text-sm">
                          {issue}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {diagnostic.warnings && diagnostic.warnings.length > 0 && (
                  <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                    <div className="text-yellow-400 font-bold mb-3 flex items-center gap-2">
                      ⚠️ Warnings:
                    </div>
                    <ul className="space-y-2">
                      {diagnostic.warnings.map((warning, i) => (
                        <li key={i} className="text-yellow-300 text-sm">
                          {warning}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {diagnostic.ready && (
                  <div className="bg-linear-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-lg p-4">
                    <div className="text-green-400 font-bold text-lg flex items-center gap-2">
                      {diagnostic.ready}
                    </div>
                  </div>
                )}

                {diagnostic.fix && (
                  <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-lg p-4">
                    <div className="text-white font-bold mb-3">
                      🔧 How to Fix:
                    </div>
                    <ol className="text-white/80 space-y-2 text-sm">
                      {diagnostic.fix.map((step, i) => (
                        <li key={i} className="pl-2">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {diagnostic.nextStep && !diagnostic.fix && (
                  <div className="bg-white/5 rounded-lg p-4">
                    <div className="text-white/50 text-sm mb-2">Next Step:</div>
                    <div className="text-white">{diagnostic.nextStep}</div>
                  </div>
                )}

                {diagnostic.howToFix && (
                  <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-lg p-4">
                    <div className="text-white font-bold mb-3">
                      🔧 Setup Instructions:
                    </div>
                    <ol className="text-white/80 space-y-2 text-sm">
                      {diagnostic.howToFix.map((step, i) => (
                        <li key={i} className="pl-2">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Test Card */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-6">
            {/* Test Buttons */}
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <button
                onClick={testBasicCheckout}
                disabled={loading}
                className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-xl font-bold hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Testing...
                  </>
                ) : (
                  <>💳 Test Basic Checkout (£995)</>
                )}
              </button>

              <button
                onClick={testFullCheckout}
                disabled={loading}
                className="bg-linear-to-r from-green-500 to-emerald-600 text-white px-8 py-4 rounded-xl font-bold hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Testing...
                  </>
                ) : (
                  <>🚀 Test Full Checkout (£3,995)</>
                )}
              </button>
            </div>

            {/* Status Messages */}
            {error && (
              <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 mb-4">
                <p className="text-red-400 font-semibold text-lg">{error}</p>
                <p className="text-red-300/80 text-sm mt-2">
                  Check the logs below for details
                </p>
              </div>
            )}

            {success && (
              <div className="bg-green-500/20 border border-green-500/50 rounded-xl p-4 mb-4">
                <p className="text-green-400 font-semibold text-lg">
                  {success}
                </p>
                <p className="text-green-300/80 text-sm mt-2">
                  ✅ Stripe is working correctly!
                </p>
              </div>
            )}

            {/* Debug Logs */}
            <div className="bg-black/40 border border-white/20 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white font-bold flex items-center gap-2">
                  📋 Debug Logs
                </h3>
                {logs.length > 0 && (
                  <button
                    onClick={clearLogs}
                    className="text-white/60 hover:text-white text-sm transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="space-y-2 max-h-96 overflow-y-auto font-mono text-sm">
                {logs.length === 0 ? (
                  <p className="text-white/40">
                    No logs yet. Click a test button above to start.
                  </p>
                ) : (
                  logs.map((log, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-lg ${
                        log.type === "error"
                          ? "bg-red-500/20 border border-red-500/30 text-red-300"
                          : log.type === "success"
                            ? "bg-green-500/20 border border-green-500/30 text-green-300"
                            : "bg-white/5 border border-white/10 text-white/80"
                      }`}
                    >
                      <span className="text-white/50 text-xs">
                        [{log.timestamp}]
                      </span>{" "}
                      {log.message}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Setup Guide */}
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-6">
              <h3 className="text-blue-400 font-bold mb-4 flex items-center gap-2">
                ℹ️ Setup Guide
              </h3>
              <ol className="text-white/80 text-sm space-y-3 list-decimal list-inside">
                <li>
                  Get Stripe key from{" "}
                  <a
                    href="https://dashboard.stripe.com/apikeys"
                    target="_blank"
                    className="text-[#9333EA] hover:underline"
                  >
                    Dashboard
                  </a>
                </li>
                <li>
                  Add{" "}
                  <code className="bg-black/30 px-2 py-1 rounded-sm">
                    STRIPE_SECRET_KEY
                  </code>{" "}
                  to secrets
                </li>
                <li>Wait 15-30 seconds for reload</li>
                <li>Run tests above to verify</li>
              </ol>
            </div>

            {/* Test Card Info */}
            <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6">
              <h3 className="text-green-400 font-bold mb-4 flex items-center gap-2">
                💳 Test Card Info
              </h3>
              <div className="text-white/80 text-sm space-y-2">
                <div className="bg-black/30 p-3 rounded-sm font-mono">
                  <div>Card: 4242 4242 4242 4242</div>
                  <div>Expiry: Any future date</div>
                  <div>CVC: Any 3 digits</div>
                  <div>ZIP: Any 5 digits</div>
                </div>
                <p className="text-xs text-white/60 mt-2">
                  * Test mode only - no real charges
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex gap-4 justify-center mt-8">
            <a
              href="/"
              className="text-white/70 hover:text-white transition-colors"
            >
              ← Home
            </a>
            <span className="text-white/30">|</span>
            <a
              href="/services"
              className="text-white/70 hover:text-white transition-colors"
            >
              Services
            </a>
            <span className="text-white/30">|</span>
            <a
              href="/book-consultation"
              className="text-white/70 hover:text-white transition-colors"
            >
              Book Consultation
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
