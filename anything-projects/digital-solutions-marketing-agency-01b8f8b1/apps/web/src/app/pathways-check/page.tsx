// @ts-nocheck
"use client";
import { useState } from "react";
import { CheckCircle, XCircle, Loader2, ExternalLink } from "lucide-react";

export default function PathwaysCheckPage() {
  const [checking, setChecking] = useState(false);
  const [results, setResults] = useState(null);

  const pathways = [
    { name: "Homepage", path: "/", critical: true },
    { name: "Services", path: "/services", critical: true },
    { name: "Book Consultation", path: "/book-consultation", critical: true },
    { name: "Contact", path: "/contact", critical: true },
    { name: "About", path: "/about", critical: false },
    { name: "Portfolio", path: "/portfolio", critical: false },
    { name: "Blog", path: "/blog", critical: false },
    { name: "Client Portal", path: "/client-portal", critical: true },
    { name: "Sign In", path: "/account/signin", critical: true },
    { name: "Sign Up", path: "/account/signup", critical: true },
    {
      name: "Website Design",
      path: "/services/website-design",
      critical: true,
    },
    { name: "Mobile Apps", path: "/services/mobile-apps", critical: true },
    { name: "AI Automation", path: "/services/ai-automation", critical: true },
    {
      name: "Business Automation",
      path: "/services/business-automation",
      critical: true,
    },
    { name: "E-Commerce", path: "/services/e-commerce", critical: true },
    { name: "SEO Marketing", path: "/services/seo-marketing", critical: true },
    { name: "Privacy Policy", path: "/privacy", critical: false },
    { name: "Terms of Service", path: "/terms", critical: false },
    { name: "Stripe Test", path: "/test-stripe", critical: true },
    { name: "Health Check API", path: "/api/health-check", critical: true },
  ];

  const checkPathways = async () => {
    setChecking(true);
    const checkResults = [];

    for (const pathway of pathways) {
      try {
        const response = await fetch(pathway.path, { method: "HEAD" });
        checkResults.push({
          ...pathway,
          status: response.ok ? "success" : "error",
          statusCode: response.status,
        });
      } catch (error) {
        checkResults.push({
          ...pathway,
          status: "error",
          statusCode: "N/A",
          error: error.message,
        });
      }
    }

    setResults(checkResults);
    setChecking(false);
  };

  const criticalIssues =
    results?.filter((r) => r.critical && r.status === "error").length || 0;

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8">
          <h1 className="text-3xl font-bold text-white mb-4">
            🔍 Pathways Health Check
          </h1>
          <p className="text-white/70 mb-8">
            Verify all critical pages and features are working correctly across
            your site.
          </p>

          <button
            onClick={checkPathways}
            disabled={checking}
            className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          >
            {checking ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Checking Pathways...
              </>
            ) : (
              "Run Health Check"
            )}
          </button>

          {results && (
            <div className="mt-8">
              {/* Summary */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-green-400">
                    {results.filter((r) => r.status === "success").length}
                  </div>
                  <div className="text-white/70 text-sm">Working</div>
                </div>
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-red-400">
                    {results.filter((r) => r.status === "error").length}
                  </div>
                  <div className="text-white/70 text-sm">Errors</div>
                </div>
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-400">
                    {criticalIssues}
                  </div>
                  <div className="text-white/70 text-sm">Critical Issues</div>
                </div>
              </div>

              {/* Results List */}
              <div className="space-y-2">
                <h3 className="text-white font-semibold mb-4">
                  Detailed Results:
                </h3>
                {results.map((result, index) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-4 rounded-lg border ${
                      result.status === "success"
                        ? "bg-green-500/5 border-green-500/20"
                        : "bg-red-500/5 border-red-500/20"
                    }`}
                  >
                    <div className="flex items-center gap-3 flex-1">
                      {result.status === "success" ? (
                        <CheckCircle size={20} className="text-green-400" />
                      ) : (
                        <XCircle size={20} className="text-red-400" />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-white font-medium">
                            {result.name}
                          </span>
                          {result.critical && (
                            <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-sm">
                              Critical
                            </span>
                          )}
                        </div>
                        <div className="text-white/60 text-sm">
                          {result.path}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span
                        className={`text-sm font-mono ${
                          result.status === "success"
                            ? "text-green-400"
                            : "text-red-400"
                        }`}
                      >
                        {result.statusCode}
                      </span>
                      <a
                        href={result.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#9333EA] hover:text-[#7C3AED] transition-colors"
                      >
                        <ExternalLink size={16} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recommendations */}
              {criticalIssues > 0 && (
                <div className="mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <h4 className="text-red-400 font-semibold mb-2 flex items-center gap-2">
                    <XCircle size={18} />
                    Critical Issues Detected
                  </h4>
                  <p className="text-white/80 text-sm">
                    You have {criticalIssues} critical pathway
                    {criticalIssues !== 1 ? "s" : ""} that need immediate
                    attention. These are essential features that users rely on.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
