// @ts-nocheck
import ServiceLanding from "@/components/seo/ServiceLanding";

export const metadata = {
  title: "Membership & Portal Systems from £1,195 | SiteBuildUp",
  description:
    "Membership and portal systems from £1,195: member accounts, permissions and gated content or courses, with payments integrated.",
  alternates: { canonical: "https://sitebuildup.co.uk/services/membership-portals" },
  openGraph: {
    title: "Membership & Portal Systems from £1,195 | SiteBuildUp",
    description:
      "Membership and portal systems from £1,195: member accounts, permissions and gated content or courses, with payments integrated.",
    url: "https://sitebuildup.co.uk/services/membership-portals",
    type: "website",
  },
};

export default function MembershipPortalsPage() {
  return <ServiceLanding serviceId="membership-systems" path="/services/membership-portals" />;
}
