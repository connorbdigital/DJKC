import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Web Authentication Best Practices 2025: Protect Your Business Website from Attacks | SiteBuildUp",
  description: "74% of UK data breaches involve weak credentials. Here's how to secure your website before it becomes a target.",
  alternates: { canonical: "https://sitebuildup.co.uk/blog/secure-web-authentication" },
  openGraph: {
    title: "Web Authentication Best Practices 2025: Protect Your Business Website from Attacks | SiteBuildUp",
    description: "74% of UK data breaches involve weak credentials. Here's how to secure your website before it becomes a target.",
    url: "https://sitebuildup.co.uk/blog/secure-web-authentication",
    type: "website",
  },
};

export default function SecureWebAuthenticationLayout( { children }: { children: ReactNode } ) {
  return <>{children}</>;
}
