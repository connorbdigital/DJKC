// @ts-nocheck
// Centralized company configuration
// Single source of truth lives in @/data/business — this file re-exports it
// so existing imports keep working. Do not add new values here.

import { BUSINESS } from "@/data/business";

export const COMPANY_INFO = {
  name: BUSINESS.name,
  tagline: BUSINESS.tagline,
  foundedYear: BUSINESS.foundedYear,

  phone: BUSINESS.phone,
  phoneDisplay: BUSINESS.phoneDisplay,
  email: BUSINESS.email,
  whatsapp: BUSINESS.whatsapp,

  address: {
    line1: BUSINESS.address.line1,
    line2: BUSINESS.address.line2,
    city: BUSINESS.address.city,
    postcode: BUSINESS.address.postcode,
    full: BUSINESS.address.full,
  },

  social: {
    linkedin: BUSINESS.social.linkedin,
    // No other social profiles exist — do not invent them.
    twitter: null,
    instagram: null,
    facebook: null,
  },

  branding: {
    initials: "SB",
    primary: "#9333EA",
    secondary: "#4F46E5",
  },
};
