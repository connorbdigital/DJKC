import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "How Much Does a Custom Website Cost in the UK? (2025 Pricing Guide) | SiteBuildUp",
  description: "Transparent pricing breakdown for custom websites in 2025. Real numbers, no surprises.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/how-much-does-custom-website-cost-uk-2025" },
  openGraph: {
    title: "How Much Does a Custom Website Cost in the UK? (2025 Pricing Guide) | SiteBuildUp",
    description: "Transparent pricing breakdown for custom websites in 2025. Real numbers, no surprises.",
    url: "https://sitebuildup.co.uk/blog/how-much-does-custom-website-cost-uk-2025",
    type: "website",
  },
};

export default function HowMuchDoesCustomWebsiteCostUk2025Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
