// @ts-nocheck
"use client";
import { useEffect } from "react";

export default function PerformanceOptimizer() {
  useEffect(() => {
    // Preload critical resources
    const preloadCriticalResources = () => {
      const criticalPaths = ["/api/health-check"];

      criticalPaths.forEach((path) => {
        const link = document.createElement("link");
        link.rel = "prefetch";
        link.href = path;
        document.head.appendChild(link);
      });
    };

    // Defer non-critical JavaScript
    const deferNonCriticalJS = () => {
      const scripts = document.querySelectorAll('script[data-defer="true"]');
      scripts.forEach((script) => {
        script.defer = true;
      });
    };

    // Optimize font loading
    const optimizeFonts = () => {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          document.body.classList.add("fonts-loaded");
        });
      }
    };

    // Reduce layout shifts
    const preventLayoutShift = () => {
      // Add min-height to avoid CLS on dynamic content
      const dynamicContainers = document.querySelectorAll(
        "[data-dynamic-content]",
      );
      dynamicContainers.forEach((container) => {
        if (!container.style.minHeight) {
          container.style.minHeight = "100px";
        }
      });
    };

    // Run optimizations
    if (typeof window !== "undefined") {
      preloadCriticalResources();
      deferNonCriticalJS();
      optimizeFonts();
      preventLayoutShift();
    }

    // Service Worker for caching
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("/sw.js")
          .then((registration) => {
            console.log("SW registered:", registration);
          })
          .catch((error) => {
            console.log("SW registration failed:", error);
          });
      });
    }
  }, []);

  return null; // This component doesn't render anything
}
