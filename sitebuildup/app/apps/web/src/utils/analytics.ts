// @ts-nocheck
// Google Analytics 4 Configuration and Tracking
export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-XXXXXXXXXX";

// Initialize Google Analytics
export const initGA = () => {
  if (typeof window === "undefined") return;

  // Load gtag script
  const script = document.createElement("script");
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  script.async = true;
  document.head.appendChild(script);

  // Initialize gtag
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }

  gtag("js", new Date());
  gtag("config", GA_MEASUREMENT_ID, {
    page_title: document.title,
    page_location: window.location.href,
    // Enhanced ecommerce tracking
    send_page_view: true,
    // GDPR compliance
    anonymize_ip: true,
    // Better attribution
    allow_google_signals: true,
    allow_ad_personalization_signals: false,
  });

  // Make gtag available globally
  window.gtag = gtag;
};

// Track page views
export const trackPageView = (url, title) => {
  if (typeof window === "undefined" || !window.gtag) return;

  window.gtag("config", GA_MEASUREMENT_ID, {
    page_title: title,
    page_location: url,
  });
};

// Track custom events
export const trackEvent = (action, category, label, value) => {
  if (typeof window === "undefined" || !window.gtag) return;

  window.gtag("event", action, {
    event_category: category,
    event_label: label,
    value: value,
  });
};

// Track conversions
export const trackConversion = (
  conversionName,
  value = null,
  currency = "GBP",
) => {
  if (typeof window === "undefined" || !window.gtag) return;

  window.gtag("event", "conversion", {
    send_to: `${GA_MEASUREMENT_ID}/${conversionName}`,
    value: value,
    currency: currency,
  });
};

// Track form submissions
export const trackFormSubmission = (formName, formData = {}) => {
  trackEvent("form_submit", "engagement", formName, 1);

  // Track specific form fields if needed
  if (formData.service) {
    trackEvent("service_interest", "lead_generation", formData.service, 1);
  }

  if (formData.budget) {
    trackEvent("budget_range", "lead_qualification", formData.budget, 1);
  }
};

// Track consultation bookings
export const trackConsultationBooking = (service, budget) => {
  // Track as conversion
  trackConversion("consultation_booking", 1);

  // Track additional details
  trackEvent("consultation_booked", "conversions", service, 1);
  trackEvent("consultation_budget", "lead_qualification", budget, 1);
};

// Track service page views
export const trackServiceView = (serviceName) => {
  trackEvent("service_page_view", "engagement", serviceName, 1);
};

// Track portfolio item views
export const trackPortfolioView = (projectName) => {
  trackEvent("portfolio_view", "engagement", projectName, 1);
};

// Track scroll depth
export const setupScrollTracking = () => {
  if (typeof window === "undefined") return;

  let scrollDepths = [25, 50, 75, 90];
  let trackedDepths = [];

  const trackScrollDepth = () => {
    const scrollPercent = Math.round(
      (window.scrollY / (document.body.scrollHeight - window.innerHeight)) *
        100,
    );

    scrollDepths.forEach((depth) => {
      if (scrollPercent >= depth && !trackedDepths.includes(depth)) {
        trackedDepths.push(depth);
        trackEvent("scroll_depth", "engagement", `${depth}%`, depth);
      }
    });
  };

  window.addEventListener("scroll", trackScrollDepth, { passive: true });
};

// Track time on page
export const setupTimeTracking = () => {
  if (typeof window === "undefined") return;

  let timeCheckpoints = [30, 60, 120, 300]; // seconds
  let trackedTimes = [];
  let startTime = Date.now();

  const checkTimeOnPage = () => {
    const timeOnPage = Math.round((Date.now() - startTime) / 1000);

    timeCheckpoints.forEach((checkpoint) => {
      if (timeOnPage >= checkpoint && !trackedTimes.includes(checkpoint)) {
        trackedTimes.push(checkpoint);
        trackEvent("time_on_page", "engagement", `${checkpoint}s`, checkpoint);
      }
    });
  };

  const interval = setInterval(checkTimeOnPage, 10000); // Check every 10 seconds

  // Clean up on page unload
  window.addEventListener("beforeunload", () => {
    clearInterval(interval);
  });
};

// Enhanced ecommerce tracking for service purchases
export const trackPurchase = (
  transactionId,
  items,
  value,
  currency = "GBP",
) => {
  if (typeof window === "undefined" || !window.gtag) return;

  window.gtag("event", "purchase", {
    transaction_id: transactionId,
    value: value,
    currency: currency,
    items: items.map((item) => ({
      item_id: item.id,
      item_name: item.name,
      item_category: item.category,
      price: item.price,
      quantity: item.quantity || 1,
    })),
  });
};

// Track add to cart (for service packages)
export const trackAddToCart = (item) => {
  if (typeof window === "undefined" || !window.gtag) return;

  window.gtag("event", "add_to_cart", {
    currency: "GBP",
    value: item.price,
    items: [
      {
        item_id: item.id,
        item_name: item.name,
        item_category: item.category,
        price: item.price,
        quantity: 1,
      },
    ],
  });
};

// Track user engagement with chatbot
export const trackChatbotInteraction = (action, message = "") => {
  trackEvent("chatbot_interaction", "engagement", action, 1);

  if (message) {
    trackEvent("chatbot_message", "engagement", message.substring(0, 50), 1);
  }
};

// Setup all tracking
export const initializeTracking = () => {
  if (typeof window === "undefined") return;

  // Initialize GA
  initGA();

  // Setup advanced tracking
  setTimeout(() => {
    setupScrollTracking();
    setupTimeTracking();
  }, 1000);
};

// GDPR Compliance helper
export const hasAnalyticsConsent = () => {
  if (typeof window === "undefined") return false;
  return localStorage.getItem("analytics_consent") === "true";
};

export const setAnalyticsConsent = (consent) => {
  if (typeof window === "undefined") return;

  localStorage.setItem("analytics_consent", consent.toString());

  if (consent) {
    initializeTracking();
  } else {
    // Disable tracking
    window.gtag &&
      window.gtag("consent", "update", {
        analytics_storage: "denied",
        ad_storage: "denied",
      });
  }
};

// ─── ADDITIONAL HELPERS ───────────────────────────────────────────────────────

// Track CTA button clicks (hero, pricing, etc.)
export const trackCTAClick = (label, location = "unknown") => {
  trackEvent("cta_click", "engagement", label, 1);
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", "cta_click", {
      event_category: "engagement",
      event_label: label,
      cta_location: location,
    });
  }
};

// Track WhatsApp button clicks
export const trackWhatsAppClick = (location = "unknown") => {
  trackEvent("whatsapp_click", "engagement", location, 1);
};

// Track phone number clicks
export const trackPhoneClick = (location = "unknown") => {
  trackEvent("phone_click", "engagement", location, 1);
};

// Track when user starts interacting with a form
export const trackFormStart = (formName) => {
  trackEvent("form_start", "lead_generation", formName, 1);
};

// Track begin_checkout (GA4 ecommerce standard event)
export const trackBeginCheckout = (items = [], value = 0, currency = "GBP") => {
  if (typeof window === "undefined" || !window.gtag) return;
  window.gtag("event", "begin_checkout", {
    currency,
    value,
    items,
  });
};

// Consultation booked — high-value conversion
export const trackConsultationBooked = (service = "general") => {
  trackConversion("consultation_booked", 497);
  trackEvent("consultation_booked", "conversion", service, 497);
};

// Alias for easy scroll tracking init (wraps existing setupScrollTracking)
export const initScrollDepthTracking = setupScrollTracking;

/* First-party events: our own endpoint, our own table, no identifier.
   Sent only when the visitor's cookie choice allows analytics (the choice
   is stored under "cookie-consent"), so measurement starts where consent
   starts. A beacon that fails is invisible: counting must never interrupt
   the page being counted. */
export const hasFirstPartyConsent = () => {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem("cookie-consent");
    if (!raw) return false;
    return JSON.parse(raw)?.analytics === true;
  } catch {
    return false;
  }
};

export const trackFirstParty = (eventType, metadata = {}) => {
  if (typeof window === "undefined" || !hasFirstPartyConsent()) return;
  try {
    const body = JSON.stringify({
      eventType,
      page: window.location.pathname,
      metadata,
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/analytics/web", body);
      return;
    }
    fetch("/api/analytics/web", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    /* Counting is a courtesy, never a condition of the page working. */
  }
};
