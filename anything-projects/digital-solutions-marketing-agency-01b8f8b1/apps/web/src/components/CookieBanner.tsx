// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import { Cookie, X, Settings } from "lucide-react";

export default function CookieBanner() {
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState({
    necessary: true, // Always true
    analytics: false,
    marketing: false,
    functional: false,
  });

  useEffect(() => {
    // Check if user has already set preferences
    const consent = localStorage.getItem("cookie-consent");
    if (!consent) {
      setShowBanner(true);
    } else {
      const savedPreferences = JSON.parse(consent);
      setPreferences(savedPreferences);
      applyConsent(savedPreferences);
    }
  }, []);

  const applyConsent = (prefs) => {
    // Apply analytics
    if (prefs.analytics && typeof window !== "undefined") {
      // Enable Google Analytics
      window.gtag?.("consent", "update", {
        analytics_storage: "granted",
      });
    }

    // Apply marketing
    if (prefs.marketing && typeof window !== "undefined") {
      // Enable marketing pixels
      window.fbq?.("consent", "grant");
    }

    console.log("🍪 Cookie preferences applied:", prefs);
  };

  const acceptAll = () => {
    const allPreferences = {
      necessary: true,
      analytics: true,
      marketing: true,
      functional: true,
    };
    savePreferences(allPreferences);
  };

  const acceptNecessary = () => {
    const necessaryOnly = {
      necessary: true,
      analytics: false,
      marketing: false,
      functional: false,
    };
    savePreferences(necessaryOnly);
  };

  const saveCustomPreferences = () => {
    savePreferences(preferences);
    setShowSettings(false);
  };

  const savePreferences = (prefs) => {
    localStorage.setItem("cookie-consent", JSON.stringify(prefs));
    setPreferences(prefs);
    applyConsent(prefs);
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <>
      {/* Main Cookie Banner */}
      <div className="fixed bottom-0 left-0 right-0 z-[10000] bg-linear-to-r from-[#050510] to-[#1a0d30] border-t border-white/20 backdrop-blur-xl shadow-2xl">
        <div className="max-w-7xl mx-auto p-6">
          <div className="flex items-start gap-4 flex-col md:flex-row">
            {/* Icon */}
            <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center shrink-0">
              <Cookie size={24} className="text-white" />
            </div>

            {/* Content */}
            <div className="flex-1">
              <h3 className="text-white font-bold text-lg mb-2">
                🍪 We Value Your Privacy
              </h3>
              <p className="text-white/80 text-sm leading-relaxed">
                We use cookies to enhance your browsing experience, analyze site
                traffic, and personalize content. By clicking "Accept All", you
                consent to our use of cookies. You can manage your preferences
                or learn more in our{" "}
                <a href="/privacy" className="text-[#9333EA] hover:underline">
                  Privacy Policy
                </a>
                .
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3 flex-wrap">
              <button
                onClick={() => setShowSettings(true)}
                className="px-4 py-2 bg-white/10 border border-white/20 text-white rounded-lg hover:bg-white/20 transition-all text-sm font-medium flex items-center gap-2"
              >
                <Settings size={16} />
                Settings
              </button>
              <button
                onClick={acceptNecessary}
                className="px-4 py-2 bg-white/10 border border-white/20 text-white rounded-lg hover:bg-white/20 transition-all text-sm font-medium"
              >
                Necessary Only
              </button>
              <button
                onClick={acceptAll}
                className="px-6 py-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all text-sm"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Cookie Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[10001] flex items-center justify-center p-4">
          <div className="bg-linear-to-br from-[#050510] to-[#1a0d30] border border-white/20 rounded-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">
                Cookie Preferences
              </h2>
              <button
                onClick={() => setShowSettings(false)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X size={20} className="text-white/70" />
              </button>
            </div>

            {/* Cookie Categories */}
            <div className="space-y-4 mb-6">
              {/* Necessary */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-white font-semibold">
                    Necessary Cookies
                  </h3>
                  <div className="px-3 py-1 bg-green-500/20 text-green-300 rounded-full text-xs font-medium">
                    Always Active
                  </div>
                </div>
                <p className="text-white/70 text-sm">
                  Essential for the website to function properly. These cannot
                  be disabled.
                </p>
              </div>

              {/* Analytics */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-white font-semibold">
                    Analytics Cookies
                  </h3>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preferences.analytics}
                      onChange={(e) =>
                        setPreferences({
                          ...preferences,
                          analytics: e.target.checked,
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-white/10 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-white/30 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#9333EA]"></div>
                  </label>
                </div>
                <p className="text-white/70 text-sm">
                  Help us understand how visitors interact with our website
                  (Google Analytics).
                </p>
              </div>

              {/* Marketing */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-white font-semibold">
                    Marketing Cookies
                  </h3>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preferences.marketing}
                      onChange={(e) =>
                        setPreferences({
                          ...preferences,
                          marketing: e.target.checked,
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-white/10 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-white/30 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#9333EA]"></div>
                  </label>
                </div>
                <p className="text-white/70 text-sm">
                  Used to deliver personalized ads and track campaign
                  performance.
                </p>
              </div>

              {/* Functional */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-white font-semibold">
                    Functional Cookies
                  </h3>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preferences.functional}
                      onChange={(e) =>
                        setPreferences({
                          ...preferences,
                          functional: e.target.checked,
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-white/10 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-white/30 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#9333EA]"></div>
                  </label>
                </div>
                <p className="text-white/70 text-sm">
                  Remember your preferences like language and region settings.
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={acceptNecessary}
                className="flex-1 px-6 py-3 bg-white/10 border border-white/20 text-white rounded-xl hover:bg-white/20 transition-all font-medium"
              >
                Necessary Only
              </button>
              <button
                onClick={saveCustomPreferences}
                className="flex-1 px-6 py-3 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white rounded-xl font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
