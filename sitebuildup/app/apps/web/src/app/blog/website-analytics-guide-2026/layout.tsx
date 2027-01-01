import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Website Analytics Guide 2026: GA4, Search Console & Data-Driven Decisions | SiteBuildUp",
  description: "Learn how to use website analytics properly \u2014 GA4 conversion events, Search Console insights, conversion paths, dashboards and turning data into decisions. The complete measurement guide.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/website-analytics-guide-2026" },
  openGraph: {
    title: "Website Analytics Guide 2026: GA4, Search Console & Data-Driven Decisions | SiteBuildUp",
    description: "Learn how to use website analytics properly \u2014 GA4 conversion events, Search Console insights, conversion paths, dashboards and turning data into decisions. The complete measurement guide.",
    url: "https://sitebuildup.co.uk/blog/website-analytics-guide-2026",
    type: "website",
  },
};

export default function WebsiteAnalyticsGuide2026Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
