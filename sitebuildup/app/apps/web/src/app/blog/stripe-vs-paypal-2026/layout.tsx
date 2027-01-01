import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Stripe vs PayPal in 2026: Which Payment Gateway is Best for UK Businesses? | SiteBuildUp",
  description: "Comprehensive comparison of Stripe and PayPal \u2014 pricing, integration, customer trust, payout speed, and when to use each for your online business.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/stripe-vs-paypal-2026" },
  openGraph: {
    title: "Stripe vs PayPal in 2026: Which Payment Gateway is Best for UK Businesses? | SiteBuildUp",
    description: "Comprehensive comparison of Stripe and PayPal \u2014 pricing, integration, customer trust, payout speed, and when to use each for your online business.",
    url: "https://sitebuildup.co.uk/blog/stripe-vs-paypal-2026",
    type: "website",
  },
};

export default function StripeVsPaypal2026Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
