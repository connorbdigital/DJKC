// @ts-nocheck
import ServiceLanding from "@/components/seo/ServiceLanding";

export const metadata = {
  title: "CRM Setup from £555 | SiteBuildUp",
  description:
    "CRM setup from £555, configured around how you sell: pipelines, automation and reporting your team will actually use. Fixed UK prices.",
  alternates: { canonical: "https://sitebuildup.co.uk/services/crm-setup" },
  openGraph: {
    title: "CRM Setup from £555 | SiteBuildUp",
    description:
      "CRM setup from £555, configured around how you sell: pipelines, automation and reporting your team will actually use. Fixed UK prices.",
    url: "https://sitebuildup.co.uk/services/crm-setup",
    type: "website",
  },
};

export default function CrmSetupPage() {
  return <ServiceLanding serviceId="crm-setup" path="/services/crm-setup" />;
}
