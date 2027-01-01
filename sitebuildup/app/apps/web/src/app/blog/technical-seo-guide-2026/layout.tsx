import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Technical SEO Guide 2026: Site Architecture, Internal Links & Crawlability | SiteBuildUp",
  description: "Learn technical SEO step by step \u2014 site architecture, URL structure, internal linking, redirects, crawl budget and monitoring. The complete technical playbook for UK businesses.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/technical-seo-guide-2026" },
  openGraph: {
    title: "Technical SEO Guide 2026: Site Architecture, Internal Links & Crawlability | SiteBuildUp",
    description: "Learn technical SEO step by step \u2014 site architecture, URL structure, internal linking, redirects, crawl budget and monitoring. The complete technical playbook for UK businesses.",
    url: "https://sitebuildup.co.uk/blog/technical-seo-guide-2026",
    type: "website",
  },
};

export default function TechnicalSeoGuide2026Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
