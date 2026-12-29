// @ts-nocheck
/**
 * Defer non-critical scripts to improve initial load time
 * Call this function after the page has loaded
 */
export function deferNonCriticalScripts() {
  if (typeof window === "undefined") return;

  // Defer analytics and tracking scripts
  if (window.requestIdleCallback) {
    window.requestIdleCallback(() => {
      loadDeferredScripts();
    });
  } else {
    setTimeout(loadDeferredScripts, 2000);
  }
}

function loadDeferredScripts() {
  // Add any third-party scripts that should be deferred here
  // Example: Google Analytics, Facebook Pixel, etc.

  // Google Analytics (if needed)
  // loadScript('https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID');

  console.log("Deferred scripts loaded");
}

function loadScript(src, async = true, defer = true) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = async;
    script.defer = defer;
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

export default deferNonCriticalScripts;
