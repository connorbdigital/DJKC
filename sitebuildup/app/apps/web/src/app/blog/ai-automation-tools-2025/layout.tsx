import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "10 AI Automation Tools Every Business Needs in 2025 | SiteBuildUp",
  description: "Discover the cutting-edge AI tools revolutionizing business operations. Complete guide with implementation strategies, ROI metrics, and real-world examples.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/ai-automation-tools-2025" },
  openGraph: {
    title: "10 AI Automation Tools Every Business Needs in 2025 | SiteBuildUp",
    description: "Discover the cutting-edge AI tools revolutionizing business operations. Complete guide with implementation strategies, ROI metrics, and real-world examples.",
    url: "https://sitebuildup.co.uk/blog/ai-automation-tools-2025",
    type: "website",
  },
};

export default function AiAutomationTools2025Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
