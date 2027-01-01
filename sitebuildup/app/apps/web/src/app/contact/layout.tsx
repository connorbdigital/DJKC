import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Book a Free Consultation | SiteBuildUp",
  description: "Book a free 30-minute strategy call with SiteBuildUp. Fixed prices and honest timelines, quoted in writing before you commit \u2014 no obligation.",
  alternates: { canonical: "https://sitebuildup.co.uk/contact" },
  openGraph: {
    title: "Book a Free Consultation | SiteBuildUp",
    description: "Book a free 30-minute strategy call with SiteBuildUp. Fixed prices and honest timelines, quoted in writing before you commit \u2014 no obligation.",
    url: "https://sitebuildup.co.uk/contact",
    type: "website",
  },
};

export default function ContactLayout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
