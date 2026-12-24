import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "E-Commerce Development from £1,995 | SiteBuildUp",
  description:
    "Online stores from £1,995: professional stores £4,995, enterprise stores £9,995. Checkout, payments, stock and SEO set up for you, fixed UK prices.",
  alternates: { canonical: "https://sitebuildup.co.uk/services/e-commerce" },
  openGraph: {
    title: "E-Commerce Development from £1,995 | SiteBuildUp",
    description:
      "Stores from £1,995 to enterprise £9,995. Payments, stock and checkout included. Published fixed prices.",
    url: "https://sitebuildup.co.uk/services/e-commerce",
    type: "website",
  },
};

export default function EcommerceLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
