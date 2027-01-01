import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "AI Automation Guide 2026: How UK Businesses Implement AI That Actually Pays Back | SiteBuildUp",
  description: "Learn how to implement AI automation step by step \u2014 auditing tasks, choosing first workflows, training chatbots, human handoffs and measuring payback. The practical playbook.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/ai-automation-guide-uk-2026" },
  openGraph: {
    title: "AI Automation Guide 2026: How UK Businesses Implement AI That Actually Pays Back | SiteBuildUp",
    description: "Learn how to implement AI automation step by step \u2014 auditing tasks, choosing first workflows, training chatbots, human handoffs and measuring payback. The practical playbook.",
    url: "https://sitebuildup.co.uk/blog/ai-automation-guide-uk-2026",
    type: "website",
  },
};

export default function AiAutomationGuideUk2026Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
