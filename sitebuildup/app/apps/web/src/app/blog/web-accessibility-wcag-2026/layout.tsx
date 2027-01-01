import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Web Accessibility in 2026: WCAG 2.2 Compliance Made Simple | SiteBuildUp",
  description: "Everything UK businesses need to know about web accessibility \u2014 WCAG 2.2 requirements, legal compliance, testing tools, and quick wins for better UX.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/web-accessibility-wcag-2026" },
  openGraph: {
    title: "Web Accessibility in 2026: WCAG 2.2 Compliance Made Simple | SiteBuildUp",
    description: "Everything UK businesses need to know about web accessibility \u2014 WCAG 2.2 requirements, legal compliance, testing tools, and quick wins for better UX.",
    url: "https://sitebuildup.co.uk/blog/web-accessibility-wcag-2026",
    type: "website",
  },
};

export default function WebAccessibilityWcag2026Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
