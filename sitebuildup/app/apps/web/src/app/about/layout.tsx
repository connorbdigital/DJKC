import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "About SiteBuildUp | UK Web Design, Mobile Apps & AI Studio",
  description: "SiteBuildUp is a UK studio building websites, mobile apps and AI automation at fixed prices \u2014 founded 2019, London. One point of contact, published prices, honest timelines.",
  alternates: { canonical: "https://sitebuildup.co.uk/about" },
  openGraph: {
    title: "About SiteBuildUp | UK Web Design, Mobile Apps & AI Studio",
    description: "SiteBuildUp is a UK studio building websites, mobile apps and AI automation at fixed prices \u2014 founded 2019, London. One point of contact, published prices, honest timelines.",
    url: "https://sitebuildup.co.uk/about",
    type: "website",
  },
};

export default function AboutLayout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
