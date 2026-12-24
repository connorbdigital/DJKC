// Currency: GBP is canonical, visitors see their own currency.
//
// Every price on the site is stored as a GBP number (priceList.ts is the
// list). This module converts a GBP amount for display and for charging:
// the browser's locale region picks the currency (en-GB -> GBP, en-US ->
// USD, de-DE -> EUR...), falling back to GBP, and Stripe/PayPal charge in
// that same currency so the number a visitor sees is the number they pay.
//
// Rates are indicative mid-market figures (checked Dec 2026). They drift:
// update RATES_FROM_GBP here when they move - displays, Stripe amounts and
// PayPal amounts all read this one table, so it stays consistent.

// @ts-nocheck

export const BASE_CURRENCY = "GBP";

/** 1 GBP = this many units of the target currency. */
export const RATES_FROM_GBP: Record<string, number> = {
  GBP: 1,
  USD: 1.27,
  EUR: 1.17,
  CAD: 1.78,
  AUD: 1.92,
  NZD: 2.1,
  CHF: 1.12,
  AED: 4.66,
  SAR: 4.76,
  INR: 106,
  JPY: 197,
  SGD: 1.72,
  ZAR: 23.9,
  SEK: 13.4,
  NOK: 13.6,
  DKK: 8.73,
  PLN: 5.01,
  BRL: 6.85,
  CNY: 9.05,
  HKD: 9.92,
};

export const SUPPORTED_CURRENCIES = Object.keys(RATES_FROM_GBP);

/** Currencies with no minor unit (Stripe/PayPal amounts are whole units). */
export const ZERO_DECIMAL_CURRENCIES = new Set(["JPY"]);

export const CURRENCY_SYMBOLS: Record<string, string> = {
  GBP: "£",
  USD: "$",
  EUR: "€",
  CAD: "C$",
  AUD: "A$",
  NZD: "NZ$",
  CHF: "CHF ",
  AED: "AED ",
  SAR: "SAR ",
  INR: "₹",
  JPY: "¥",
  SGD: "S$",
  ZAR: "R",
  SEK: "kr ",
  NOK: "kr ",
  DKK: "kr ",
  PLN: "zł ",
  BRL: "R$",
  CNY: "¥",
  HKD: "HK$",
};

/** Locale used to format each currency, so server and client agree. */
export const LOCALE_FOR_CURRENCY: Record<string, string> = {
  GBP: "en-GB",
  USD: "en-US",
  EUR: "en-IE",
  CAD: "en-CA",
  AUD: "en-AU",
  NZD: "en-NZ",
  CHF: "de-CH",
  AED: "en-AE",
  SAR: "en-SA",
  INR: "en-IN",
  JPY: "en-JP",
  SGD: "en-SG",
  ZAR: "en-ZA",
  SEK: "sv-SE",
  NOK: "nb-NO",
  DKK: "da-DK",
  PLN: "pl-PL",
  BRL: "pt-BR",
  CNY: "zh-CN",
  HKD: "en-HK",
};

/** ISO country/region -> currency, for visitors outside the GBP/USD/AUD set. */
export const REGION_CURRENCY: Record<string, string> = {
  GB: "GBP",
  US: "USD",
  IE: "EUR",
  DE: "EUR",
  FR: "EUR",
  ES: "EUR",
  IT: "EUR",
  NL: "EUR",
  BE: "EUR",
  AT: "EUR",
  PT: "EUR",
  FI: "EUR",
  GR: "EUR",
  LU: "EUR",
  CA: "CAD",
  AU: "AUD",
  NZ: "NZD",
  CH: "CHF",
  AE: "AED",
  SA: "SAR",
  QA: "SAR",
  KW: "SAR",
  IN: "INR",
  JP: "JPY",
  SG: "SGD",
  ZA: "ZAR",
  SE: "SEK",
  NO: "NOK",
  DK: "DKK",
  PL: "PLN",
  BR: "BRL",
  CN: "CNY",
  HK: "HKD",
};

export function normalizeCurrencyCode(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const code = input.trim().toUpperCase();
  return code in RATES_FROM_GBP ? code : null;
}

export function convertFromGBP(amountGBP: number, currencyCode: string): number {
  const rate = RATES_FROM_GBP[currencyCode] ?? 1;
  return amountGBP * rate;
}

/** Minor units for Stripe (pence/cents), whole units for zero-decimal currencies. */
export function toMinorUnits(amountGBP: number, currencyCode: string): number {
  const converted = convertFromGBP(amountGBP, currencyCode);
  return Math.round(converted * (ZERO_DECIMAL_CURRENCIES.has(currencyCode) ? 1 : 100));
}

/** "£1,595" in GBP, "$2,026" in USD, "1.905 €" style per locale - whole units. */
export function formatMoney(amountGBP: number, currencyCode = BASE_CURRENCY): string {
  const code = normalizeCurrencyCode(currencyCode) || BASE_CURRENCY;
  const converted = convertFromGBP(amountGBP, code);
  return new Intl.NumberFormat(LOCALE_FOR_CURRENCY[code] || "en-GB", {
    style: "currency",
    currency: code,
    maximumFractionDigits: 0,
  }).format(converted);
}

/** Compact form for big catalogue numbers: £50k, $64k, €1.2M (converted). */
export function formatMoneyShort(
  amountGBP: number,
  currencyCode = BASE_CURRENCY,
): string {
  const code = normalizeCurrencyCode(currencyCode) || BASE_CURRENCY;
  const symbol = CURRENCY_SYMBOLS[code] || "£";
  const value = convertFromGBP(amountGBP, code);
  if (value >= 1000000) return `${symbol}${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000)
    return `${symbol}${(value / 1000).toFixed(value % 1000 < 50 ? 0 : 1)}k`;
  return formatMoney(amountGBP, code);
}

/**
 * The visitor's currency from their browser locale region (client only).
 * Falls back to GBP - server renders and unknown regions stay in pounds.
 */
export function detectCurrencyCode(): string {
  if (typeof navigator === "undefined") return BASE_CURRENCY;
  const candidates: string[] = [];
  if (Array.isArray(navigator.languages)) candidates.push(...navigator.languages);
  if (navigator.language) candidates.push(navigator.language);
  try {
    candidates.push(new Intl.DateTimeFormat().resolvedOptions().locale);
  } catch {
    // Intl unavailable: fall through to the default below.
  }
  for (const locale of candidates) {
    const region = String(locale).split(/[-_]/).pop()?.toUpperCase();
    if (region && REGION_CURRENCY[region]) return REGION_CURRENCY[region];
  }
  return BASE_CURRENCY;
}
