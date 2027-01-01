import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Book a Free Strategy Call | SiteBuildUp",
  description: "Book a free 30-minute strategy call with SiteBuildUp. We'll talk through your website, app or automation project and quote a fixed price in writing.",
  alternates: { canonical: "https://sitebuildup.co.uk/book-consultation" },
  openGraph: {
    title: "Book a Free Strategy Call | SiteBuildUp",
    description: "Book a free 30-minute strategy call with SiteBuildUp. We'll talk through your website, app or automation project and quote a fixed price in writing.",
    url: "https://sitebuildup.co.uk/book-consultation",
    type: "website",
  },
};

export default function BookConsultationLayout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
