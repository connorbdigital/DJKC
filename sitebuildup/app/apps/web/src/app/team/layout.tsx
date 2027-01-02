import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Meet the Founder | SiteBuildUp",
  description: "SiteBuildUp is run by a single founder, supported by a trusted network of specialist freelancers \u2014 you always talk to the person doing the work.",
  alternates: { canonical: "https://sitebuildup.co.uk/team" },
  openGraph: {
    title: "Meet the Founder | SiteBuildUp",
    description: "SiteBuildUp is run by a single founder, supported by a trusted network of specialist freelancers \u2014 you always talk to the person doing the work.",
    url: "https://sitebuildup.co.uk/team",
    type: "website",
  },
};

export default function TeamLayout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
