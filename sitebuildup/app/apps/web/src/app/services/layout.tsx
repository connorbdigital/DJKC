import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Services & Pricing — Web, Apps, AI, SEO, AEO & GEO | SiteBuildUp",
  description:
    "15 services with published fixed prices: websites from £795, e-commerce from £1,995, AI automation from £395, SEO £499/month, AEO & GEO audits £395. Book a free 30-minute call.",
  alternates: { canonical: "https://sitebuildup.co.uk/services" },
  openGraph: {
    title: "Services & Pricing | SiteBuildUp",
    description:
      "15 services, 37 published price tiers, VAT included. Websites from £795, AI from £395, SEO/AEO/GEO retainers monthly.",
    url: "https://sitebuildup.co.uk/services",
    type: "website",
  },
};

export default function ServicesLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
