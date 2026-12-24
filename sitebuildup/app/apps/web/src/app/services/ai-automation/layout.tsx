import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "AI Chatbot & Automation from £395 | SiteBuildUp",
  description:
    "AI chatbot integration from £395 and automation workflows that remove repetitive admin. Answers customer questions, captures leads, fixed UK prices.",
  alternates: { canonical: "https://sitebuildup.co.uk/services/ai-automation" },
  openGraph: {
    title: "AI Chatbot & Automation from £395 | SiteBuildUp",
    description:
      "Chatbots from £395, advanced chatbots from £995. Fixed prices, confirmed before we start.",
    url: "https://sitebuildup.co.uk/services/ai-automation",
    type: "website",
  },
};

export default function AiAutomationLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
