// @ts-nocheck
import ServiceLanding from "@/components/seo/ServiceLanding";

export const metadata = {
  title: "Frontend Development from £595 | SiteBuildUp",
  description:
    "Frontend development from £595: fast, accessible user interfaces in modern frameworks. Fixed UK prices, confirmed before work starts.",
  alternates: { canonical: "https://sitebuildup.co.uk/services/frontend-development" },
  openGraph: {
    title: "Frontend Development from £595 | SiteBuildUp",
    description:
      "Frontend development from £595: fast, accessible user interfaces in modern frameworks. Fixed UK prices, confirmed before work starts.",
    url: "https://sitebuildup.co.uk/services/frontend-development",
    type: "website",
  },
};

export default function FrontendDevelopmentPage() {
  return <ServiceLanding serviceId="frontend-development" path="/services/frontend-development" />;
}
