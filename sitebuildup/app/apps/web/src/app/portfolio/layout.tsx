import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Our Portfolio & Recent Work | SiteBuildUp",
  description: "Recent website, app and AI automation work from SiteBuildUp. We publish case studies only with client permission and measured results.",
  alternates: { canonical: "https://sitebuildup.co.uk/portfolio" },
  openGraph: {
    title: "Our Portfolio & Recent Work | SiteBuildUp",
    description: "Recent website, app and AI automation work from SiteBuildUp. We publish case studies only with client permission and measured results.",
    url: "https://sitebuildup.co.uk/portfolio",
    type: "website",
  },
};

export default function PortfolioLayout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
