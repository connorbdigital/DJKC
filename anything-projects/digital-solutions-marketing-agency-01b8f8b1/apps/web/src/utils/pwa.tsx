// @ts-nocheck
// PWA utilities and installation manager

export class PWAManager {
  constructor() {
    this.deferredPrompt = null;
    this.isInstalled = false;
    this.isSupported = "serviceWorker" in navigator;

    this.init();
  }

  async init() {
    if (!this.isSupported) {
      console.warn("PWA not supported in this browser");
      return;
    }

    // Register service worker
    await this.registerServiceWorker();

    // Listen for install prompt
    this.setupInstallPrompt();

    // Check if already installed
    this.checkInstallation();

    // Setup update checking
    this.setupUpdateNotifications();
  }

  async registerServiceWorker() {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js", {
        scope: "/",
      });

      console.log("Service Worker registered successfully:", registration);

      // Listen for updates
      registration.addEventListener("updatefound", () => {
        const newWorker = registration.installing;
        newWorker.addEventListener("statechange", () => {
          if (
            newWorker.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            this.showUpdateNotification();
          }
        });
      });

      return registration;
    } catch (error) {
      console.error("Service Worker registration failed:", error);
      throw error;
    }
  }

  setupInstallPrompt() {
    window.addEventListener("beforeinstallprompt", (e) => {
      console.log("Install prompt available");
      e.preventDefault();
      this.deferredPrompt = e;
      this.showInstallUI();
    });

    window.addEventListener("appinstalled", () => {
      console.log("PWA installed successfully");
      this.isInstalled = true;
      this.hideInstallUI();
      this.trackInstallation();
    });
  }

  async showInstall() {
    if (!this.deferredPrompt) {
      console.log("No install prompt available");
      return false;
    }

    try {
      this.deferredPrompt.prompt();
      const result = await this.deferredPrompt.userChoice;
      console.log("Install prompt result:", result.outcome);

      this.deferredPrompt = null;
      return result.outcome === "accepted";
    } catch (error) {
      console.error("Install prompt failed:", error);
      return false;
    }
  }

  checkInstallation() {
    // Check if running in standalone mode
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone;

    if (isStandalone) {
      this.isInstalled = true;
      this.hideInstallUI();
    }
  }

  showInstallUI() {
    // Create install banner
    const banner = this.createInstallBanner();
    document.body.appendChild(banner);

    // Animate in
    setTimeout(() => banner.classList.add("pwa-banner-show"), 100);
  }

  hideInstallUI() {
    const banner = document.querySelector(".pwa-install-banner");
    if (banner) {
      banner.classList.remove("pwa-banner-show");
      setTimeout(() => banner.remove(), 300);
    }
  }

  createInstallBanner() {
    const banner = document.createElement("div");
    banner.className = "pwa-install-banner";
    banner.innerHTML = `
      <div class="pwa-banner-content">
        <div class="pwa-banner-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 11 5.16-1.26 9-5.45 9-11V7l-10-5z" fill="currentColor"/>
          </svg>
        </div>
        <div class="pwa-banner-text">
          <div class="pwa-banner-title">Install Pro Web Services</div>
          <div class="pwa-banner-subtitle">Get faster access and offline features</div>
        </div>
        <div class="pwa-banner-actions">
          <button class="pwa-install-btn" onclick="window.pwaManager.showInstall()">Install</button>
          <button class="pwa-dismiss-btn" onclick="window.pwaManager.hideInstallUI()">×</button>
        </div>
      </div>
    `;

    // Add styles
    const style = document.createElement("style");
    style.textContent = `
      .pwa-install-banner {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        background: linear-gradient(135deg, #9333EA, #4F46E5);
        color: white;
        z-index: 10000;
        transform: translateY(-100%);
        transition: transform 0.3s ease;
        box-shadow: 0 4px 20px rgba(147, 51, 234, 0.3);
      }
      
      .pwa-banner-show {
        transform: translateY(0);
      }
      
      .pwa-banner-content {
        display: flex;
        align-items: center;
        padding: 16px 20px;
        max-width: 1200px;
        margin: 0 auto;
        gap: 16px;
      }
      
      .pwa-banner-icon {
        flex-shrink: 0;
        width: 40px;
        height: 40px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      
      .pwa-banner-text {
        flex: 1;
        min-width: 0;
      }
      
      .pwa-banner-title {
        font-weight: 600;
        font-size: 16px;
        margin-bottom: 2px;
      }
      
      .pwa-banner-subtitle {
        font-size: 14px;
        opacity: 0.9;
      }
      
      .pwa-banner-actions {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      
      .pwa-install-btn {
        background: rgba(255, 255, 255, 0.2);
        border: 1px solid rgba(255, 255, 255, 0.3);
        color: white;
        padding: 8px 16px;
        border-radius: 8px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
      }
      
      .pwa-install-btn:hover {
        background: rgba(255, 255, 255, 0.3);
        transform: translateY(-1px);
      }
      
      .pwa-dismiss-btn {
        background: none;
        border: none;
        color: white;
        font-size: 24px;
        cursor: pointer;
        padding: 4px;
        opacity: 0.7;
        transition: opacity 0.2s;
      }
      
      .pwa-dismiss-btn:hover {
        opacity: 1;
      }
      
      @media (max-width: 640px) {
        .pwa-banner-content {
          padding: 12px 16px;
          gap: 12px;
        }
        
        .pwa-banner-title {
          font-size: 15px;
        }
        
        .pwa-banner-subtitle {
          font-size: 13px;
        }
        
        .pwa-install-btn {
          padding: 6px 12px;
          font-size: 14px;
        }
      }
    `;

    if (!document.querySelector("#pwa-banner-styles")) {
      style.id = "pwa-banner-styles";
      document.head.appendChild(style);
    }

    return banner;
  }

  showUpdateNotification() {
    const notification = document.createElement("div");
    notification.className = "pwa-update-notification";
    notification.innerHTML = `
      <div class="pwa-update-content">
        <div class="pwa-update-text">
          <div class="pwa-update-title">Update Available</div>
          <div class="pwa-update-subtitle">A new version is ready to install</div>
        </div>
        <button class="pwa-update-btn" onclick="window.pwaManager.applyUpdate()">
          Update Now
        </button>
      </div>
    `;

    // Add update notification styles
    const style = document.createElement("style");
    style.textContent = `
      .pwa-update-notification {
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #1F2937;
        color: white;
        border-radius: 12px;
        padding: 16px;
        max-width: 320px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        animation: slideInUp 0.3s ease;
      }
      
      .pwa-update-content {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      
      .pwa-update-text {
        flex: 1;
      }
      
      .pwa-update-title {
        font-weight: 600;
        margin-bottom: 4px;
      }
      
      .pwa-update-subtitle {
        font-size: 14px;
        opacity: 0.8;
      }
      
      .pwa-update-btn {
        background: #9333EA;
        border: none;
        color: white;
        padding: 8px 16px;
        border-radius: 8px;
        font-weight: 500;
        cursor: pointer;
        transition: background 0.2s;
      }
      
      .pwa-update-btn:hover {
        background: #7C3AED;
      }
      
      @keyframes slideInUp {
        from {
          transform: translateY(100%);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }
    `;

    if (!document.querySelector("#pwa-update-styles")) {
      style.id = "pwa-update-styles";
      document.head.appendChild(style);
    }

    document.body.appendChild(notification);

    // Auto-hide after 10 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.remove();
      }
    }, 10000);
  }

  async applyUpdate() {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration && registration.waiting) {
        registration.waiting.postMessage({ type: "SKIP_WAITING" });
        window.location.reload();
      }
    } catch (error) {
      console.error("Update failed:", error);
    }
  }

  setupUpdateNotifications() {
    navigator.serviceWorker.addEventListener("message", (event) => {
      if (event.data && event.data.type === "NEW_VERSION_AVAILABLE") {
        this.showUpdateNotification();
      }
    });
  }

  trackInstallation() {
    // Track installation in analytics
    if (window.gtag) {
      window.gtag("event", "pwa_install", {
        event_category: "PWA",
        event_label: "App Installed",
        value: 1,
      });
    }
  }

  // Background sync for forms
  async scheduleSync(tag, data) {
    if (
      "serviceWorker" in navigator &&
      "sync" in window.ServiceWorkerRegistration.prototype
    ) {
      try {
        // Store data for sync
        await this.storeDataForSync(tag, data);

        // Register sync
        const registration = await navigator.serviceWorker.ready;
        await registration.sync.register(tag);

        console.log("Background sync scheduled:", tag);
        return true;
      } catch (error) {
        console.error("Background sync failed:", error);
        return false;
      }
    }
    return false;
  }

  async storeDataForSync(key, data) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("sync-store", 1);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("sync-data")) {
          db.createObjectStore("sync-data");
        }
      };

      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction(["sync-data"], "readwrite");
        const store = transaction.objectStore("sync-data");

        const putRequest = store.put(data, key);
        putRequest.onsuccess = () => resolve();
        putRequest.onerror = () => reject(putRequest.error);
      };

      request.onerror = () => reject(request.error);
    });
  }
}

export const isOnline = () => {
  return navigator.onLine;
};

export const registerServiceWorker = async () => {
  if ("serviceWorker" in navigator) {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js");
      console.log("SW registered: ", registration);
      return registration;
    } catch (registrationError) {
      console.log("SW registration failed: ", registrationError);
    }
  }
};

export const promptInstall = () => {
  let deferredPrompt;

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;

    // Show custom install button
    const installBtn = document.getElementById("install-btn");
    if (installBtn) {
      installBtn.style.display = "block";
      installBtn.addEventListener("click", async () => {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        console.log(`User response to the install prompt: ${outcome}`);
        deferredPrompt = null;
        installBtn.style.display = "none";
      });
    }
  });
};

// Enhanced offline manager
export const offlineManager = {
  init() {
    window.addEventListener("online", this.handleOnline.bind(this));
    window.addEventListener("offline", this.handleOffline.bind(this));
    this.setupOfflineIndicator();
  },

  setupOfflineIndicator() {
    const indicator = document.createElement("div");
    indicator.className = "offline-indicator";
    indicator.innerHTML = `
      <div class="offline-content">
        <div class="offline-icon">📶</div>
        <div class="offline-text">You're currently offline</div>
      </div>
    `;

    const style = document.createElement("style");
    style.textContent = `
      .offline-indicator {
        position: fixed;
        top: 80px;
        left: 50%;
        transform: translateX(-50%) translateY(-100%);
        background: #F59E0B;
        color: white;
        padding: 12px 24px;
        border-radius: 25px;
        z-index: 10000;
        transition: transform 0.3s ease;
        box-shadow: 0 4px 20px rgba(245, 158, 11, 0.3);
      }
      
      .offline-show {
        transform: translateX(-50%) translateY(0);
      }
      
      .offline-content {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      
      .offline-icon {
        font-size: 16px;
      }
      
      .offline-text {
        font-weight: 500;
        font-size: 14px;
      }
    `;

    if (!document.querySelector("#offline-indicator-styles")) {
      style.id = "offline-indicator-styles";
      document.head.appendChild(style);
    }

    this.indicator = indicator;
  },

  handleOnline() {
    document.body.classList.remove("offline");
    if (this.indicator) {
      this.indicator.classList.remove("offline-show");
    }
    this.showNotification("You are back online!", "success");
  },

  handleOffline() {
    document.body.classList.add("offline");
    if (this.indicator && !this.indicator.parentNode) {
      document.body.appendChild(this.indicator);
    }
    if (this.indicator) {
      this.indicator.classList.add("offline-show");
    }
    this.showNotification(
      "You are currently offline. Some features may not work.",
      "warning",
    );
  },

  showNotification(message, type = "info") {
    const notification = document.createElement("div");
    notification.className = `fixed top-4 right-4 p-4 rounded-lg z-50 ${
      type === "success"
        ? "bg-green-500 text-white"
        : type === "warning"
          ? "bg-yellow-500 text-black"
          : "bg-blue-500 text-white"
    }`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.remove();
    }, 5000);
  },
};

// Enhanced cache manager
export const cacheManager = {
  async addToCache(cacheName, urls) {
    const cache = await caches.open(cacheName);
    return cache.addAll(urls);
  },

  async getFromCache(request) {
    const cache = await caches.open("dynamic-cache");
    return cache.match(request);
  },

  async clearOldCaches(currentCaches) {
    const cacheNames = await caches.keys();
    return Promise.all(
      cacheNames
        .filter((cacheName) => !currentCaches.includes(cacheName))
        .map((cacheName) => caches.delete(cacheName)),
    );
  },
};

// Enhanced background sync
export const backgroundSync = {
  async scheduleSync(tag, data) {
    if (
      "serviceWorker" in navigator &&
      "sync" in window.ServiceWorkerRegistration.prototype
    ) {
      const registration = await navigator.serviceWorker.ready;

      // Store data in IndexedDB for background sync
      await this.storeForSync(tag, data);

      // Register background sync
      await registration.sync.register(tag);
    } else {
      // Fallback: try immediate upload
      this.fallbackUpload(data);
    }
  },

  async storeForSync(tag, data) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("sync-store", 1);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("sync-data")) {
          db.createObjectStore("sync-data");
        }
      };

      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction(["sync-data"], "readwrite");
        const store = transaction.objectStore("sync-data");
        store.put(data, tag);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      };

      request.onerror = () => reject(request.error);
    });
  },

  async fallbackUpload(data) {
    try {
      await exportFetch("/api/offline-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } catch (error) {
      console.error("Fallback upload failed:", error);
    }
  },
};

// Initialize PWA manager
export function initPWA() {
  if (typeof window !== "undefined") {
    window.pwaManager = new PWAManager();
    offlineManager.init();

    console.log("PWA initialized successfully");
  }
}

// Enhanced fetch with offline support
export async function enhancedFetch(url, options = {}) {
  try {
    const response = await exportFetch(url, options);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return response;
  } catch (error) {
    console.warn("Network request failed, checking cache:", error);

    // Try to get from cache
    if ("caches" in window) {
      try {
        const cache = await caches.open("dynamic-v1");
        const cachedResponse = await cache.match(url);

        if (cachedResponse) {
          console.log("Serving from cache:", url);
          return cachedResponse;
        }
      } catch (cacheError) {
        console.error("Cache access failed:", cacheError);
      }
    }

    throw error;
  }
}

export default PWAManager;

import { exportFetch as exportFetch } from "../lib/export-server-fetch";
