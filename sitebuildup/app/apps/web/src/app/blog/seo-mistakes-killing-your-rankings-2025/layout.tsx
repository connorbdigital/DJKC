import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "10 SEO Mistakes That Are Killing Your Rankings in 2025 | SiteBuildUp",
  description: "Are you making these critical SEO mistakes? Learn what's hurting your search rankings and exactly how to fix it.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/seo-mistakes-killing-your-rankings-2025" },
  openGraph: {
    title: "10 SEO Mistakes That Are Killing Your Rankings in 2025 | SiteBuildUp",
    description: "Are you making these critical SEO mistakes? Learn what's hurting your search rankings and exactly how to fix it.",
    url: "https://sitebuildup.co.uk/blog/seo-mistakes-killing-your-rankings-2025",
    type: "website",
  },
};

export default function SeoMistakesKillingYourRankings2025Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
