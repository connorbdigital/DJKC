import { notFound } from "next/navigation";

// Previous sample portfolio slugs did not correspond to verified client work.
// Do not keep serving those details as case studies.
export default function PortfolioCaseStudyPage() {
  notFound();
}
