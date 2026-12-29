// @ts-nocheck
"use client";
import { useEffect } from "react";

export default function MobileTouchOptimizer() {
  useEffect(() => {
    // Prevent double-tap zoom on buttons
    const preventDoubleTapZoom = (e) => {
      if (e.target.tagName === "BUTTON" || e.target.tagName === "A") {
        e.preventDefault();
        e.target.click();
      }
    };

    // Improve touch feedback
    const addTouchFeedback = () => {
      document.querySelectorAll("button, a").forEach((element) => {
        if (!element.classList.contains("touch-optimized")) {
          element.classList.add("touch-optimized");
          element.style.minHeight = "44px"; // Apple's recommended minimum touch target
          element.style.minWidth = "44px";
        }
      });
    };

    // Run optimizations
    if (typeof window !== "undefined" && "ontouchstart" in window) {
      document.addEventListener("touchstart", preventDoubleTapZoom);
      addTouchFeedback();

      // Re-run when DOM changes
      const observer = new MutationObserver(addTouchFeedback);
      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });

      return () => {
        document.removeEventListener("touchstart", preventDoubleTapZoom);
        observer.disconnect();
      };
    }
  }, []);

  return null;
}
