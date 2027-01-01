import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "SiteBuildUp vs Agencies & Freelancers | SiteBuildUp",
  description: "How SiteBuildUp compares with a big agency or a freelancer: fixed published prices, one point of contact, and who actually does the work.",
  alternates: { canonical: "https://sitebuildup.co.uk/comparison" },
  openGraph: {
    title: "SiteBuildUp vs Agencies & Freelancers | SiteBuildUp",
    description: "How SiteBuildUp compares with a big agency or a freelancer: fixed published prices, one point of contact, and who actually does the work.",
    url: "https://sitebuildup.co.uk/comparison",
    type: "website",
  },
};

export default function ComparisonLayout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
