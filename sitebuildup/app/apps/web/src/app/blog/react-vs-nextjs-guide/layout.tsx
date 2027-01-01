import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "React vs Next.js in 2026: Which Should You Choose for Your Business Website? | SiteBuildUp",
  description: "Picking the right framework can save you thousands in development costs. Here's the definitive guide for UK business owners.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/react-vs-nextjs-guide" },
  openGraph: {
    title: "React vs Next.js in 2026: Which Should You Choose for Your Business Website? | SiteBuildUp",
    description: "Picking the right framework can save you thousands in development costs. Here's the definitive guide for UK business owners.",
    url: "https://sitebuildup.co.uk/blog/react-vs-nextjs-guide",
    type: "website",
  },
};

export default function ReactVsNextjsGuideLayout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
