import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Schema Markup Guide 2026: Structured Data That Wins Rich Results | SiteBuildUp",
  description: "Learn how to add schema markup step by step \u2014 LocalBusiness, Article, FAQ, Product and Service schema with exact fields, validation and monitoring. The complete structured data guide.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/schema-markup-guide-2026" },
  openGraph: {
    title: "Schema Markup Guide 2026: Structured Data That Wins Rich Results | SiteBuildUp",
    description: "Learn how to add schema markup step by step \u2014 LocalBusiness, Article, FAQ, Product and Service schema with exact fields, validation and monitoring. The complete structured data guide.",
    url: "https://sitebuildup.co.uk/blog/schema-markup-guide-2026",
    type: "website",
  },
};

export default function SchemaMarkupGuide2026Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
