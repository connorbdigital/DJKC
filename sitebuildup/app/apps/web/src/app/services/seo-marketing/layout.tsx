import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "SEO & Digital Marketing from £499/month | SiteBuildUp",
  description:
    "SEO retainer £499/month: keyword research, on-page optimisation, backlinks and monthly reporting. Google Ads management from £240/month and social media management from £280/month.",
  alternates: { canonical: "https://sitebuildup.co.uk/services/seo-marketing" },
  openGraph: {
    title: "SEO & Digital Marketing from £499/month | SiteBuildUp",
    description:
      "Keyword research, on-page SEO, backlinks and monthly reports. Published fixed prices, measured monthly.",
    url: "https://sitebuildup.co.uk/services/seo-marketing",
    type: "website",
  },
};

export default function SeoMarketingLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
