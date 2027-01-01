import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Conversion Rate Optimisation Guide 2026: Turn Visitors into Customers | SiteBuildUp",
  description: "Learn how to double your website conversion rate without more traffic \u2014 the 6 CRO principles agencies use, with exact tactics, benchmarks and free tools.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/conversion-rate-optimisation-guide-2026" },
  openGraph: {
    title: "Conversion Rate Optimisation Guide 2026: Turn Visitors into Customers | SiteBuildUp",
    description: "Learn how to double your website conversion rate without more traffic \u2014 the 6 CRO principles agencies use, with exact tactics, benchmarks and free tools.",
    url: "https://sitebuildup.co.uk/blog/conversion-rate-optimisation-guide-2026",
    type: "website",
  },
};

export default function ConversionRateOptimisationGuide2026Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
