import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Page Speed Optimisation Guide 2026: How to Score 90+ on Google PageSpeed | SiteBuildUp",
  description: "Learn how to make any website fast \u2014 image compression, JavaScript deferring, font loading, hosting and the maintenance habit. The complete page speed playbook with exact targets.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/page-speed-optimisation-guide-2026" },
  openGraph: {
    title: "Page Speed Optimisation Guide 2026: How to Score 90+ on Google PageSpeed | SiteBuildUp",
    description: "Learn how to make any website fast \u2014 image compression, JavaScript deferring, font loading, hosting and the maintenance habit. The complete page speed playbook with exact targets.",
    url: "https://sitebuildup.co.uk/blog/page-speed-optimisation-guide-2026",
    type: "website",
  },
};

export default function PageSpeedOptimisationGuide2026Layout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
