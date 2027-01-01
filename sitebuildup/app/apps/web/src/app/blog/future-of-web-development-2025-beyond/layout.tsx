import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "The Future of Web Development: 2025 and Beyond | SiteBuildUp",
  description: "The web is evolving faster than ever. Here are the trends shaping how we'll build websites in 2025 and beyond.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/future-of-web-development-2025-beyond" },
  openGraph: {
    title: "The Future of Web Development: 2025 and Beyond | SiteBuildUp",
    description: "The web is evolving faster than ever. Here are the trends shaping how we'll build websites in 2025 and beyond.",
    url: "https://sitebuildup.co.uk/blog/future-of-web-development-2025-beyond",
    type: "website",
  },
};

export default function FutureOfWebDevelopment2025BeyondLayout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
