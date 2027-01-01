import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "The Complete SEO Guide for UK Businesses 2026: Rank Higher Step by Step | SiteBuildUp",
  description: "Learn how SEO actually works in 2026 \u2014 technical setup, keyword research, on-page optimisation, structured data, page speed and link building. The complete playbook, free.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/seo-guide-uk-2026" },
  openGraph: {
    title: "The Complete SEO Guide for UK Businesses 2026: Rank Higher Step by Step | SiteBuildUp",
    description: "Learn how SEO actually works in 2026 \u2014 technical setup, keyword research, on-page optimisation, structured data, page speed and link building. The complete playbook, free.",
    url: "https://sitebuildup.co.uk/blog/seo-guide-uk-2026",
    type: "website",
  },
};

export default function SeoGuideUk2026Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
