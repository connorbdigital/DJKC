// @ts-nocheck
import ServiceLanding from "@/components/seo/ServiceLanding";

export const metadata = {
  title: "Design Services — Branding from £315 | SiteBuildUp",
  description:
    "Design services: branding packs from £315, landing pages from £395, UX/UI packages and content creation. Fixed UK prices, per item.",
  alternates: { canonical: "https://sitebuildup.co.uk/services/design-services" },
  openGraph: {
    title: "Design Services — Branding from £315 | SiteBuildUp",
    description:
      "Design services: branding packs from £315, landing pages from £395, UX/UI packages and content creation. Fixed UK prices, per item.",
    url: "https://sitebuildup.co.uk/services/design-services",
    type: "website",
  },
};

export default function DesignServicesPage() {
  return <ServiceLanding serviceId="design-services" path="/services/design-services" />;
}
