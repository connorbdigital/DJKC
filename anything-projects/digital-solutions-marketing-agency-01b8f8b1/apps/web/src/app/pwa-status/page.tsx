// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import {
  Check,
  X,
  Wifi,
  WifiOff,
  Download,
  Smartphone,
  Zap,
  Shield,
  RefreshCw,
} from "lucide-react";

export default function PWAStatusPage() {
  const [pwaStatus, setPwaStatus] = useState({
    serviceWorker: false,
    offline: false,
    installable: false,
    installed: false,
    backgroundSync: false,
    pushNotifications: false,
    cacheStatus: "unknown",
  });

  const [isOnline, setIsOnline] = useState(true);
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    checkPWAStatus();
    setupOnlineStatus();
    setupInstallPrompt();
  }, []);

  const checkPWAStatus = async () => {
    const status = { ...pwaStatus };

    // Check Service Worker
    if ("serviceWorker" in navigator) {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        status.serviceWorker = !!registration;
      } catch (error) {
        console.error("Service Worker check failed:", error);
      }
    }

    // Check if running as PWA
    status.installed =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone;

    // Check Background Sync support
    status.backgroundSync =
      "serviceWorker" in navigator &&
      "sync" in window.ServiceWorkerRegistration.prototype;

    // Check Push Notifications support
    status.pushNotifications =
      "serviceWorker" in navigator && "PushManager" in window;

    // Check cache status
    if ("caches" in window) {
      try {
        const cacheNames = await caches.keys();
        status.cacheStatus = cacheNames.length > 0 ? "active" : "empty";
      } catch (error) {
        status.cacheStatus = "error";
      }
    }

    setPwaStatus(status);
  };

  const setupOnlineStatus = () => {
    setIsOnline(navigator.onLine);

    window.addEventListener("online", () => setIsOnline(true));
    window.addEventListener("offline", () => setIsOnline(false));
  };

  const setupInstallPrompt = () => {
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      setInstallPrompt(e);
      setPwaStatus((prev) => ({ ...prev, installable: true }));
    });
  };

  const handleInstall = async () => {
    if (!installPrompt) return;

    try {
      installPrompt.prompt();
      const result = await installPrompt.userChoice;

      if (result.outcome === "accepted") {
        setPwaStatus((prev) => ({
          ...prev,
          installable: false,
          installed: true,
        }));
      }

      setInstallPrompt(null);
    } catch (error) {
      console.error("Install failed:", error);
    }
  };

  const clearCache = async () => {
    try {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map((name) => caches.delete(name)));
      setPwaStatus((prev) => ({ ...prev, cacheStatus: "empty" }));
    } catch (error) {
      console.error("Cache clear failed:", error);
    }
  };

  const testOffline = () => {
    // This would typically be done by disconnecting network
    alert(
      "To test offline mode, disconnect your internet connection and navigate to any page.",
    );
  };

  const StatusItem = ({ icon: Icon, title, description, status, action }) => (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all duration-300">
      <div className="flex items-start space-x-4">
        <div
          className={`p-3 rounded-xl ${status ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}
        >
          <Icon size={24} />
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-white">{title}</h3>
            <div
              className={`w-3 h-3 rounded-full ${status ? "bg-green-400" : "bg-red-400"}`}
            ></div>
          </div>

          <p className="text-white/70 text-sm mb-3">{description}</p>

          {action && (
            <button
              onClick={action.onClick}
              className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
            >
              {action.label}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] py-16 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Smartphone size={32} className="text-white" />
          </div>

          <h1 className="text-4xl font-bold text-white mb-4">
            PWA Status Dashboard
          </h1>

          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Monitor the Progressive Web App features and capabilities of Pro Web
            Services
          </p>
        </div>

        {/* Connection Status */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {isOnline ? (
                <Wifi className="text-green-400" size={24} />
              ) : (
                <WifiOff className="text-red-400" size={24} />
              )}
              <span className="text-white font-medium">
                Connection Status: {isOnline ? "Online" : "Offline"}
              </span>
            </div>

            <div
              className={`px-4 py-2 rounded-full text-sm font-medium ${
                isOnline
                  ? "bg-green-500/20 text-green-400"
                  : "bg-red-500/20 text-red-400"
              }`}
            >
              {isOnline ? "Connected" : "Disconnected"}
            </div>
          </div>
        </div>

        {/* PWA Features */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <StatusItem
            icon={Shield}
            title="Service Worker"
            description="Background processes for offline functionality and caching"
            status={pwaStatus.serviceWorker}
          />

          <StatusItem
            icon={Download}
            title="App Installation"
            description="Install the app on your device for native-like experience"
            status={pwaStatus.installed}
            action={
              pwaStatus.installable
                ? {
                    label: "Install App",
                    onClick: handleInstall,
                  }
                : null
            }
          />

          <StatusItem
            icon={RefreshCw}
            title="Background Sync"
            description="Sync data automatically when connection is restored"
            status={pwaStatus.backgroundSync}
          />

          <StatusItem
            icon={Zap}
            title="Push Notifications"
            description="Receive important updates and notifications"
            status={pwaStatus.pushNotifications}
          />
        </div>

        {/* Cache Management */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6 mb-8">
          <h3 className="text-xl font-semibold text-white mb-4">
            Cache Management
          </h3>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 mb-2">
                Cache Status:{" "}
                <span className="text-white font-medium capitalize">
                  {pwaStatus.cacheStatus}
                </span>
              </p>
              <p className="text-white/60 text-sm">
                Cached content allows offline browsing and faster load times
              </p>
            </div>

            <button
              onClick={clearCache}
              className="bg-red-500/20 text-red-400 px-4 py-2 rounded-lg text-sm font-medium border border-red-500/30 hover:bg-red-500/30 transition-all duration-200"
            >
              Clear Cache
            </button>
          </div>
        </div>

        {/* Testing Tools */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-white mb-4">
            Testing Tools
          </h3>

          <div className="grid sm:grid-cols-2 gap-4">
            <button
              onClick={testOffline}
              className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-medium hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
            >
              Test Offline Mode
            </button>

            <button
              onClick={() => (window.location.href = "/offline")}
              className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-6 py-3 rounded-lg font-medium hover:bg-white/20 transition-all duration-200"
            >
              View Offline Page
            </button>
          </div>
        </div>

        {/* PWA Score */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-full px-6 py-3">
            <Check className="text-green-400" size={20} />
            <span className="text-white font-medium">
              PWA Implementation:{" "}
              {Object.values(pwaStatus).filter(Boolean).length}/7 Features
              Active
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
