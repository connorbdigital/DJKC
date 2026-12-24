import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Mobile App Development from £1,595 | SiteBuildUp",
  description:
    "iOS and Android apps: mobile app add-on from £1,595, custom mobile apps from £6,995. Fixed-price quotes confirmed before work starts, UK-based developers.",
  alternates: { canonical: "https://sitebuildup.co.uk/services/mobile-apps" },
  openGraph: {
    title: "Mobile App Development from £1,595 | SiteBuildUp",
    description:
      "iOS and Android apps from £1,595. Fixed-price quotes, published tiers, no hourly billing.",
    url: "https://sitebuildup.co.uk/services/mobile-apps",
    type: "website",
  },
};

export default function MobileAppsLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
