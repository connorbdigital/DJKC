import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "E-commerce Guide 2026: How to Launch an Online Store That Actually Sells | SiteBuildUp",
  description: "Learn how to launch a profitable online store \u2014 validation, platform choice, product pages, checkout optimisation, trust signals and pre-launch traffic. The complete UK playbook.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/ecommerce-guide-uk-2026" },
  openGraph: {
    title: "E-commerce Guide 2026: How to Launch an Online Store That Actually Sells | SiteBuildUp",
    description: "Learn how to launch a profitable online store \u2014 validation, platform choice, product pages, checkout optimisation, trust signals and pre-launch traffic. The complete UK playbook.",
    url: "https://sitebuildup.co.uk/blog/ecommerce-guide-uk-2026",
    type: "website",
  },
};

export default function EcommerceGuideUk2026Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
