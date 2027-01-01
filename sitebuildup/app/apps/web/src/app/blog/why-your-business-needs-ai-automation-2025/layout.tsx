import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Why Your Business Needs AI Automation in 2025 | SiteBuildUp",
  description: "Discover how AI automation can transform your business operations, reduce costs by up to 70%, and boost productivity. Learn implementation strategies for 2025.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/why-your-business-needs-ai-automation-2025" },
  openGraph: {
    title: "Why Your Business Needs AI Automation in 2025 | SiteBuildUp",
    description: "Discover how AI automation can transform your business operations, reduce costs by up to 70%, and boost productivity. Learn implementation strategies for 2025.",
    url: "https://sitebuildup.co.uk/blog/why-your-business-needs-ai-automation-2025",
    type: "website",
  },
};

export default function WhyYourBusinessNeedsAiAutomation2025Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
