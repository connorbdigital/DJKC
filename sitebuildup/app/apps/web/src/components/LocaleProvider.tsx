// @ts-nocheck
"use client";
import { useState, useEffect, createContext, useContext } from "react";
import { detectCurrencyCode, formatMoney } from "@/lib/currency";

/**
 * Lightweight multi-language foundation.
 * Supports en-GB (default), en-US, en-AU.
 * Stores preference in localStorage, exposes t() helper, and converts GBP
 * prices into the visitor's currency (detected from their browser locale
 * region on first visit, GBP default) via lib/currency.ts.
 */

const LOCALES = {
  "en-GB": {
    flag: "🇬🇧",
    shortLabel: "UK",
    label: "United Kingdom",
    code: "GB",
    currency: "GBP",
    strings: {
      book_call: "Book Free Strategy Call",
      view_work: "View Our Work",
      from_price: "From",
      per_month: "/mo",
      get_started: "Get Started",
      learn_more: "Learn More",
      contact_us: "Contact Us",
      services: "Services",
      pricing: "Pricing",
      portfolio: "Portfolio",
      about: "About",
      blog: "Blog",
      resources: "Resources",
      signin: "Sign In",
      signup: "Sign Up",
      hero_title_1: "We Build Digital",
      hero_title_2: "Products That",
      hero_title_3: "Generate Revenue",
      hero_sub:
        "Custom websites, mobile apps & AI automation for ambitious UK businesses. No templates. No compromises. Just results that compound.",
      trusted_by: "Trusted by ambitious brands",
      free_consultation: "Free Consultation",
    },
  },
  "en-US": {
    flag: "🇺🇸",
    shortLabel: "US",
    label: "United States",
    code: "US",
    currency: "USD",
    strings: {
      book_call: "Book Free Strategy Call",
      view_work: "View Our Work",
      from_price: "From",
      per_month: "/mo",
      get_started: "Get Started",
      learn_more: "Learn More",
      contact_us: "Contact Us",
      services: "Services",
      pricing: "Pricing",
      portfolio: "Portfolio",
      about: "About",
      blog: "Blog",
      resources: "Resources",
      signin: "Sign In",
      signup: "Sign Up",
      hero_title_1: "We Build Digital",
      hero_title_2: "Products That",
      hero_title_3: "Generate Revenue",
      hero_sub:
        "Custom websites, mobile apps & AI automation for ambitious American businesses. No templates. No compromises. Just results that compound.",
      trusted_by: "Trusted by ambitious brands",
      free_consultation: "Free Consultation",
    },
  },
  "en-AU": {
    flag: "🇦🇺",
    shortLabel: "AU",
    label: "Australia",
    code: "AU",
    currency: "AUD",
    strings: {
      book_call: "Book Free Strategy Call",
      view_work: "View Our Work",
      from_price: "From",
      per_month: "/mo",
      get_started: "Get Started",
      learn_more: "Learn More",
      contact_us: "Contact Us",
      services: "Services",
      pricing: "Pricing",
      portfolio: "Portfolio",
      about: "About",
      blog: "Blog",
      resources: "Resources",
      signin: "Sign In",
      signup: "Sign Up",
      hero_title_1: "We Build Digital",
      hero_title_2: "Products That",
      hero_title_3: "Generate Revenue",
      hero_sub:
        "Custom websites, mobile apps & AI automation for ambitious Australian businesses. No templates. No compromises. Just results that compound.",
      trusted_by: "Trusted by ambitious brands",
      free_consultation: "Free Consultation",
    },
  },
};

const LocaleContext = createContext(null);

export function LocaleProvider({ children }) {
  const [locale, setLocaleState] = useState("en-GB");
  const [currencyCode, setCurrencyCode] = useState("GBP");

  useEffect(() => {
    const saved = localStorage.getItem("locale");
    if (saved && LOCALES[saved]) {
      setLocaleState(saved);
      setCurrencyCode(LOCALES[saved].currency || "GBP");
    } else {
      // First visit: currency follows the visitor's locale region.
      setCurrencyCode(detectCurrencyCode());
    }
  }, []);

  const setLocale = (newLocale) => {
    if (!LOCALES[newLocale]) return;
    setLocaleState(newLocale);
    setCurrencyCode(LOCALES[newLocale].currency || "GBP");
    localStorage.setItem("locale", newLocale);
    document.documentElement.setAttribute("lang", newLocale);
  };

  const t = (key) =>
    LOCALES[locale]?.strings[key] || LOCALES["en-GB"].strings[key] || key;

  const formatPrice = (gbpAmount) => formatMoney(gbpAmount, currencyCode);

  return (
    <LocaleContext.Provider
      value={{ locale, setLocale, t, formatPrice, currencyCode, locales: LOCALES }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    // Fallback for components outside provider
    return {
      locale: "en-GB",
      setLocale: () => {},
      t: (k) => k,
      formatPrice: (p) => `£${p.toLocaleString()}`,
      currencyCode: "GBP",
      locales: LOCALES,
    };
  }
  return ctx;
}

/**
 * Compact language switcher for the header/footer.
 */
export function LanguageSwitcher({ compact = false }) {
  const { locale, setLocale, locales } = useLocale();
  const [open, setOpen] = useState(false);

  if (compact) {
    return (
      <div style={{ display: "flex", gap: "4px" }}>
        {Object.entries(locales).map(([code, cfg]) => (
          <button
            key={code}
            onClick={() => setLocale(code)}
            title={cfg.label}
            style={{
              background:
                locale === code ? "rgba(147,51,234,0.2)" : "transparent",
              border:
                "1px solid " +
                (locale === code ? "rgba(147,51,234,0.4)" : "transparent"),
              borderRadius: "8px",
              padding: "4px 8px",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
              color: locale === code ? "#c084fc" : "rgba(255,255,255,0.6)",
            }}
          >
            {cfg.shortLabel || cfg.label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          background: "rgba(255,255,255,0.06)",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: "10px",
          padding: "8px 12px",
          fontSize: "13px",
          color: "rgba(255,255,255,0.7)",
          cursor: "pointer",
        }}
      >
        {locales[locale].shortLabel || locales[locale].label} ▾
      </button>
      {open && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            right: 0,
            marginTop: "6px",
            background: "#050510",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "12px",
            padding: "6px",
            minWidth: "140px",
            zIndex: 100,
            boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
          }}
        >
          {Object.entries(locales).map(([code, cfg]) => (
            <button
              key={code}
              onClick={() => {
                setLocale(code);
                setOpen(false);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                width: "100%",
                background:
                  locale === code ? "rgba(147,51,234,0.15)" : "transparent",
                border: "none",
                borderRadius: "8px",
                padding: "8px 12px",
                fontSize: "13px",
                color: locale === code ? "#c084fc" : "rgba(255,255,255,0.7)",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span>{cfg.flag}</span> {cfg.label}
              {locale === code && <span style={{ marginLeft: "auto" }}>✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
