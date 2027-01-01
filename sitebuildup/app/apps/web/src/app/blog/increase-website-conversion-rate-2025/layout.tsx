import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "17 Proven Ways to Increase Your Website Conversion Rate in 2025 (UK Business Guide) | SiteBuildUp",
  description: "The average UK business website converts at just 1.5%. Implement these evidence-based tactics and watch your leads and sales multiply \u2014 without spending more on ads.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/increase-website-conversion-rate-2025" },
  openGraph: {
    title: "17 Proven Ways to Increase Your Website Conversion Rate in 2025 (UK Business Guide) | SiteBuildUp",
    description: "The average UK business website converts at just 1.5%. Implement these evidence-based tactics and watch your leads and sales multiply \u2014 without spending more on ads.",
    url: "https://sitebuildup.co.uk/blog/increase-website-conversion-rate-2025",
    type: "website",
  },
};

export default function IncreaseWebsiteConversionRate2025Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
