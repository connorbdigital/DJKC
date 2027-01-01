import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Mobile App vs Web App in 2025: Which Should You Build First? | SiteBuildUp",
  description: "Should you build a mobile app or web app first? Comprehensive comparison of cost, time to market, and user experience for 2025.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/mobile-app-vs-web-app-2025" },
  openGraph: {
    title: "Mobile App vs Web App in 2025: Which Should You Build First? | SiteBuildUp",
    description: "Should you build a mobile app or web app first? Comprehensive comparison of cost, time to market, and user experience for 2025.",
    url: "https://sitebuildup.co.uk/blog/mobile-app-vs-web-app-2025",
    type: "website",
  },
};

export default function MobileAppVsWebApp2025Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
