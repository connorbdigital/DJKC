import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Content Strategy Guide 2026: Topic Clusters, Funnels & Content That Converts | SiteBuildUp",
  description: "Learn how to build a content strategy that ranks and converts \u2014 topic clusters, funnel-stage mapping, content anatomy, repurposing and content audits. The complete playbook.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/content-strategy-guide-2026" },
  openGraph: {
    title: "Content Strategy Guide 2026: Topic Clusters, Funnels & Content That Converts | SiteBuildUp",
    description: "Learn how to build a content strategy that ranks and converts \u2014 topic clusters, funnel-stage mapping, content anatomy, repurposing and content audits. The complete playbook.",
    url: "https://sitebuildup.co.uk/blog/content-strategy-guide-2026",
    type: "website",
  },
};

export default function ContentStrategyGuide2026Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
