import type { Metadata } from "next";
import type { ReactNode } from "react";
import { GUIDE_COUNT } from "@/data/business";

export const metadata: Metadata = {
  title: "Guides & Insights | SiteBuildUp",
  description: `Practical guides on website design, SEO, AI automation and mobile apps for UK businesses — the same playbooks we use on client work. ${GUIDE_COUNT} free guides.`,
  alternates: { canonical: "https://sitebuildup.co.uk/blog" },
  openGraph: {
    title: "Guides & Insights | SiteBuildUp",
    description: `Practical guides on website design, SEO, AI automation and mobile apps for UK businesses. ${GUIDE_COUNT} free guides.`,
    url: "https://sitebuildup.co.uk/blog",
    type: "website",
  },
};

export default function BlogLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
