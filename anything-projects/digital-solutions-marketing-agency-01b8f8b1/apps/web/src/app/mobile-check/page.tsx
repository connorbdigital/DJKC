// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import { Check, X, AlertTriangle, Smartphone } from "lucide-react";

export default function MobileOptimizationCheck() {
  const [checks, setChecks] = useState([]);
  const [score, setScore] = useState(0);

  useEffect(() => {
    runChecks();
  }, []);

  const runChecks = () => {
    const results = [];
    let passedChecks = 0;

    // Check 1: Viewport Meta Tag
    const hasViewport = document.querySelector('meta[name="viewport"]');
    results.push({
      name: "Viewport Meta Tag",
      passed: !!hasViewport,
      message: hasViewport
        ? "Viewport meta tag is properly configured"
        : "Missing viewport meta tag",
      importance: "critical",
    });
    if (hasViewport) passedChecks++;

    // Check 2: Touch-friendly Buttons
    const buttons = document.querySelectorAll("button, a");
    const smallButtons = Array.from(buttons).filter((btn) => {
      const rect = btn.getBoundingClientRect();
      return rect.width < 44 || rect.height < 44;
    });
    results.push({
      name: "Touch-Friendly Elements",
      passed: smallButtons.length === 0,
      message:
        smallButtons.length === 0
          ? "All interactive elements are touch-friendly (44x44px minimum)"
          : `${smallButtons.length} elements are too small for touch`,
      importance: "high",
    });
    if (smallButtons.length === 0) passedChecks++;

    // Check 3: Responsive Images
    const images = document.querySelectorAll("img");
    const responsiveImages = Array.from(images).filter(
      (img) => img.style.maxWidth === "100%" || img.style.width === "100%",
    );
    results.push({
      name: "Responsive Images",
      passed: responsiveImages.length === images.length,
      message: `${responsiveImages.length}/${images.length} images are responsive`,
      importance: "medium",
    });
    if (responsiveImages.length === images.length) passedChecks++;

    // Check 4: Font Size
    const textElements = document.querySelectorAll("p, span, div");
    const smallText = Array.from(textElements).filter((el) => {
      const fontSize = window.getComputedStyle(el).fontSize;
      return parseInt(fontSize) < 16;
    });
    results.push({
      name: "Readable Font Sizes",
      passed: smallText.length < textElements.length * 0.1,
      message:
        smallText.length < textElements.length * 0.1
          ? "Font sizes are mobile-friendly (16px minimum)"
          : `${smallText.length} elements have small font sizes`,
      importance: "high",
    });
    if (smallText.length < textElements.length * 0.1) passedChecks++;

    // Check 5: Horizontal Scroll
    const hasHorizontalScroll = document.body.scrollWidth > window.innerWidth;
    results.push({
      name: "No Horizontal Scroll",
      passed: !hasHorizontalScroll,
      message: hasHorizontalScroll
        ? "Page has horizontal scrolling (layout issue)"
        : "No horizontal scrolling detected",
      importance: "critical",
    });
    if (!hasHorizontalScroll) passedChecks++;

    // Check 6: Loading Performance
    const performanceScore =
      window.performance && window.performance.timing
        ? window.performance.timing.loadEventEnd -
          window.performance.timing.navigationStart
        : 0;
    const fastLoad = performanceScore < 3000;
    results.push({
      name: "Fast Loading",
      passed: fastLoad,
      message: fastLoad
        ? `Page loaded in ${(performanceScore / 1000).toFixed(2)}s`
        : `Slow loading: ${(performanceScore / 1000).toFixed(2)}s`,
      importance: "high",
    });
    if (fastLoad) passedChecks++;

    setChecks(results);
    setScore(Math.round((passedChecks / results.length) * 100));
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-yellow-400";
    return "text-red-400";
  };

  const getScoreGrade = (score) => {
    if (score >= 90) return "Excellent";
    if (score >= 75) return "Good";
    if (score >= 60) return "Fair";
    return "Needs Improvement";
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-2xl mb-4">
            <Smartphone size={40} className="text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            Mobile Optimization Check
          </h1>
          <p className="text-white/70">
            Analyze your website's mobile-friendliness
          </p>
        </div>

        {/* Score Card */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8 mb-6">
          <div className="text-center">
            <div className={`text-7xl font-bold mb-2 ${getScoreColor(score)}`}>
              {score}%
            </div>
            <div className="text-2xl text-white font-semibold mb-1">
              {getScoreGrade(score)}
            </div>
            <div className="text-white/60">Mobile Optimization Score</div>
          </div>
        </div>

        {/* Checks */}
        <div className="space-y-4">
          {checks.map((check, index) => (
            <div
              key={index}
              className={`bg-white/10 backdrop-blur-xl border rounded-xl p-6 ${
                check.passed
                  ? "border-green-500/30"
                  : check.importance === "critical"
                    ? "border-red-500/30"
                    : "border-yellow-500/30"
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    check.passed
                      ? "bg-green-500/20"
                      : check.importance === "critical"
                        ? "bg-red-500/20"
                        : "bg-yellow-500/20"
                  }`}
                >
                  {check.passed ? (
                    <Check size={20} className="text-green-400" />
                  ) : check.importance === "critical" ? (
                    <X size={20} className="text-red-400" />
                  ) : (
                    <AlertTriangle size={20} className="text-yellow-400" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-white font-semibold text-lg">
                      {check.name}
                    </h3>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        check.importance === "critical"
                          ? "bg-red-500/20 text-red-300"
                          : check.importance === "high"
                            ? "bg-yellow-500/20 text-yellow-300"
                            : "bg-blue-500/20 text-blue-300"
                      }`}
                    >
                      {check.importance}
                    </span>
                  </div>
                  <p className="text-white/80">{check.message}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Recommendations */}
        <div className="mt-8 bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 backdrop-blur-xl border border-[#9333EA]/40 rounded-2xl p-6">
          <h2 className="text-white font-bold text-xl mb-4">
            💡 Recommendations
          </h2>
          <ul className="space-y-2 text-white/80">
            <li>• Ensure all tap targets are at least 44x44 pixels</li>
            <li>• Use responsive images with appropriate sizes</li>
            <li>• Keep font sizes above 16px for body text</li>
            <li>• Test on real devices across different screen sizes</li>
            <li>• Optimize images and reduce page load times</li>
            <li>• Avoid horizontal scrolling in your layouts</li>
          </ul>
        </div>

        {/* Refresh Button */}
        <div className="mt-6 text-center">
          <button
            onClick={runChecks}
            className="px-8 py-3 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
          >
            Run Check Again
          </button>
        </div>
      </div>
    </div>
  );
}
