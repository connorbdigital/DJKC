import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Mobile App Guide 2026: How to Take an App from Idea to App Store | SiteBuildUp",
  description: "Learn how to build a mobile app step by step \u2014 validation, app vs web, MVP scoping, React Native vs native costs, design-first workflow and launch. The complete UK guide.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/mobile-app-guide-uk-2026" },
  openGraph: {
    title: "Mobile App Guide 2026: How to Take an App from Idea to App Store | SiteBuildUp",
    description: "Learn how to build a mobile app step by step \u2014 validation, app vs web, MVP scoping, React Native vs native costs, design-first workflow and launch. The complete UK guide.",
    url: "https://sitebuildup.co.uk/blog/mobile-app-guide-uk-2026",
    type: "website",
  },
};

export default function MobileAppGuideUk2026Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
