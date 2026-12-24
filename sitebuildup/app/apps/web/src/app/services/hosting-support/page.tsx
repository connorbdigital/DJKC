// @ts-nocheck
import ServiceLanding from "@/components/seo/ServiceLanding";

export const metadata = {
  title: "Website Hosting from £20/month | SiteBuildUp",
  description:
    "Website hosting from £20/month and maintenance from £60/month, plus express delivery. Published fixed prices, cancel monthly hosting anytime.",
  alternates: { canonical: "https://sitebuildup.co.uk/services/hosting-support" },
  openGraph: {
    title: "Website Hosting from £20/month | SiteBuildUp",
    description:
      "Website hosting from £20/month and maintenance from £60/month, plus express delivery. Published fixed prices, cancel monthly hosting anytime.",
    url: "https://sitebuildup.co.uk/services/hosting-support",
    type: "website",
  },
};

export default function HostingSupportPage() {
  return <ServiceLanding serviceId="hosting-support" path="/services/hosting-support" />;
}
