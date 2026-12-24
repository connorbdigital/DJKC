// @ts-nocheck
import ServiceLanding from "@/components/seo/ServiceLanding";

export const metadata = {
  title: "Booking System Integration from £395 | SiteBuildUp",
  description:
    "Online booking and scheduling from £395: appointments, classes and services integrated with your site, with payments and reminders.",
  alternates: { canonical: "https://sitebuildup.co.uk/services/booking-systems" },
  openGraph: {
    title: "Booking System Integration from £395 | SiteBuildUp",
    description:
      "Online booking and scheduling from £395: appointments, classes and services integrated with your site, with payments and reminders.",
    url: "https://sitebuildup.co.uk/services/booking-systems",
    type: "website",
  },
};

export default function BookingSystemsPage() {
  return <ServiceLanding serviceId="booking-system" path="/services/booking-systems" />;
}
