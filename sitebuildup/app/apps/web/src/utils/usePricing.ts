// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import {
  SUPPORTED_CURRENCIES,
  CURRENCY_SYMBOLS,
  RATES_FROM_GBP,
  detectCurrencyCode,
  normalizeCurrencyCode,
  formatMoney,
} from "@/lib/currency";

/**
 * Visitor-currency pricing, GBP-canonical.
 *
 * Prices everywhere on the site are GBP numbers. This hook converts them
 * for display in the visitor's own currency (detected from their browser
 * locale region on first visit, GBP default) using the shared table in
 * lib/currency.ts - the same rates Stripe and PayPal charge with.
 * It used to default to USD and treat stored prices as dollars; prices
 * are pounds here, so formatPrice() now takes a GBP amount (number or
 * formatted string) and returns it in the visitor's currency.
 */
export default function usePricing() {
  const [currency, setCurrency] = useState("GBP");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCurrency(detectCurrencyCode());
    setLoading(false);
  }, []);

  const currencies = Object.fromEntries(
    SUPPORTED_CURRENCIES.map((code) => [
      code,
      { symbol: CURRENCY_SYMBOLS[code] || code, rate: RATES_FROM_GBP[code], name: code },
    ]),
  );

  const formatPrice = (price) => {
    const numeric =
      typeof price === "number"
        ? price
        : parseFloat(String(price).replace(/[^0-9.]/g, ""));
    if (Number.isNaN(numeric)) return String(price ?? "");
    return formatMoney(numeric, currency);
  };

  const changeCurrency = (newCurrency) => {
    const code = normalizeCurrencyCode(newCurrency);
    if (code) setCurrency(code);
  };

  return {
    userLocation: null,
    currency,
    currencies,
    formatPrice,
    changeCurrency,
    loading,
  };
}
