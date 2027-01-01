import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Local SEO Guide UK 2026: Rank in the Map Pack and 'Near Me' Searches | SiteBuildUp",
  description: "Learn how local SEO works \u2014 Google Business Profile optimisation, NAP consistency, location pages, reviews and citations. The complete local search playbook for UK businesses.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/local-seo-guide-uk-2026" },
  openGraph: {
    title: "Local SEO Guide UK 2026: Rank in the Map Pack and 'Near Me' Searches | SiteBuildUp",
    description: "Learn how local SEO works \u2014 Google Business Profile optimisation, NAP consistency, location pages, reviews and citations. The complete local search playbook for UK businesses.",
    url: "https://sitebuildup.co.uk/blog/local-seo-guide-uk-2026",
    type: "website",
  },
};

export default function LocalSeoGuideUk2026Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
