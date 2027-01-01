import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Pricing | Fixed Prices, Published | SiteBuildUp",
  description: "Every SiteBuildUp service price in one place: websites, mobile apps, AI automation, SEO and support. Fixed-price tiers including VAT, quoted in writing.",
  alternates: { canonical: "https://sitebuildup.co.uk/pricing" },
  openGraph: {
    title: "Pricing | Fixed Prices, Published | SiteBuildUp",
    description: "Every SiteBuildUp service price in one place: websites, mobile apps, AI automation, SEO and support. Fixed-price tiers including VAT, quoted in writing.",
    url: "https://sitebuildup.co.uk/pricing",
    type: "website",
  },
};

export default function PricingLayout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
