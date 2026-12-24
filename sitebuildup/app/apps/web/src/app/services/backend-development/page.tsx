// @ts-nocheck
import ServiceLanding from "@/components/seo/ServiceLanding";

export const metadata = {
  title: "Backend Development from £795 | SiteBuildUp",
  description:
    "Backend development from £795: databases, APIs, accounts and integrations for your application. Fixed UK prices, confirmed before work starts.",
  alternates: { canonical: "https://sitebuildup.co.uk/services/backend-development" },
  openGraph: {
    title: "Backend Development from £795 | SiteBuildUp",
    description:
      "Backend development from £795: databases, APIs, accounts and integrations for your application. Fixed UK prices, confirmed before work starts.",
    url: "https://sitebuildup.co.uk/services/backend-development",
    type: "website",
  },
};

export default function BackendDevelopmentPage() {
  return <ServiceLanding serviceId="backend-development" path="/services/backend-development" />;
}
