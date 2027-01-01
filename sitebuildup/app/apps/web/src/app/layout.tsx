// @ts-nocheck
import ClientProviders from "./ClientProviders";
import UnifiedChat from "@/components/UnifiedChat";
import ExitIntentNewsletter from "@/components/ExitIntentNewsletter";
import BundleBuilderPopout from "@/components/BundleBuilderPopout";
import RouteMeta from "@/components/RouteMeta";
import type { Viewport } from "next";
import { BUSINESS } from "@/data/business";
import { SERVICE_AREAS } from "@/data/locations";
import {
  SERVICE_COUNT,
  TIER_COUNT,
  WEBSITE_FROM,
  fromPrice,
  gbp,
} from "@/data/priceList";

/* The description derives from the canonical price list, so the prices in
   search snippets can never drift from what /pricing shows. The TITLE
   deliberately carries no price: leading with "from £795" made the brand
   sound budget in every tab and share preview. Prices stay one click away
   on /pricing and in the description; the title sells the work. */
const SITE_TITLE = "Website Design, Mobile Apps & AI Automation UK | SiteBuildUp";
const SITE_DESCRIPTION = `${SERVICE_COUNT} services & ${TIER_COUNT} published prices: websites from ${gbp(WEBSITE_FROM)}, apps from ${gbp(fromPrice("mobile-app-development"))}, AI from ${gbp(fromPrice("ai-chatbot-integration"))}, e-commerce ${gbp(fromPrice("ecommerce-development"))}+. Fixed prices, no hourly billing. Book a free strategy call.`;
const SITE_KEYWORDS =
  "website design UK, web design agency UK, custom website development, small business website UK, mobile app development UK, app developers UK, React Native app developers, AI automation for business, AI automation agency UK, business process automation, e-commerce website development, Shopify developer UK, SEO services UK, local SEO UK, digital agency UK, website design cost UK";

export const metadata = {
  metadataBase: process.env.APP_URL ? new URL(process.env.APP_URL) : null,
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  // Search Console / Bing Webmaster verification tags, rendered only when
  // the env values are set (see "Go-live links" in sitebuildup/APP.md).
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined,
  },
  /* Canonical, robots and social tags live HERE, in the metadata export —
     not hand-written in <head>. The old manual tags printed the homepage
     title/canonical on every page alongside the page's own, so a page's
     real title was the second <title> in the document and browsers showed
     the homepage one. Pages without their own metadata inherit these
     values unchanged; pages with metadata now override them properly. */
  alternates: { canonical: "https://sitebuildup.co.uk" },
  robots: {
    index: true,
    follow: true,
    "max-snippet": -1,
    "max-image-preview": "large",
  },
  openGraph: {
    type: "website",
    siteName: "SiteBuildUp",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "https://sitebuildup.co.uk",
    images: ["/og-sitebuildup.png"],
    locale: "en_GB",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/og-sitebuildup.png"],
  },
};

// Proper App Router viewport export. A hand-written <meta name="viewport">
// inside a manual <head> is ignored by Next.js, which left phones rendering
// at desktop width ("squashed" layout). This export is what makes the
// browser use the device width.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#9333EA",
};

const LIGHT_THEME_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
  :root {
    --font-heading: 'Space Grotesk', system-ui, sans-serif;
    --font-body: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    /* Bundle Builder theme tokens: flat #050510 ground, purple -> indigo accents */
    --sb-bg: #050510;
    --sb-accent: #9333EA;
    --sb-accent-2: #4F46E5;
    --sb-accent-3: #7C3AED;
    --sb-card: rgba(255,255,255,0.03);
    --sb-border: rgba(255,255,255,0.10);
  }
  body {
    font-family: var(--font-body);
    line-height: 1.6; background: #050510; color: #fff;
    -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; overflow-x: hidden;
  }
  img, video { max-width: 100%; height: auto; }
  a { text-decoration: none; color: inherit; }
  ::-webkit-scrollbar { width: 10px; height: 10px; }
  ::-webkit-scrollbar-track { background: rgba(7,7,20,0.95); }
  ::-webkit-scrollbar-thumb { background: linear-gradient(135deg,#9333EA,#4F46E5); border-radius: 10px; border: 2px solid rgba(7,7,20,0.95); }
  * { scrollbar-width: thin; scrollbar-color: #9333EA rgba(7,7,20,0.95); }
  h1, h2, h3, h4, h5, h6, .font-heading { font-family: var(--font-heading); letter-spacing: -0.01em; }
  h1, h2 { font-weight: 800; }
  ::selection { background: #9333EA; color: #ffffff; }
  :focus-visible { outline: 2px solid rgba(147,51,234,0.75); outline-offset: 2px; }
  .skip-link { position: absolute; left: -9999px; top: auto; width: 1px; height: 1px; overflow: hidden; }
  .skip-link:focus { position: fixed; left: 12px; top: 12px; width: auto; height: auto; z-index: 9999; background: #9333EA; color: #fff; padding: 10px 16px; border-radius: 8px; font-weight: 600; }

  [data-theme="light"] body { background: #f4f5fb; color: #0a0a1a; }
  [data-theme="light"] .bg-\\[\\#050510\\],
  [data-theme="light"] .bg-\\[\\#070714\\],
  [data-theme="light"] .bg-\\[\\#030308\\],
  [data-theme="light"] .bg-\\[\\#0f0f25\\],
  [data-theme="light"] .bg-\\[\\#0d0d2a\\],
  [data-theme="light"] .bg-\\[\\#0a0a1e\\],
  [data-theme="light"] .bg-\\[\\#1a0d30\\] { background-color: #f4f5fb !important; }
  [data-theme="light"] .from-\\[\\#050510\\],
  [data-theme="light"] .from-\\[\\#070714\\] {
    background-image: linear-gradient(to bottom right, #f4f5fb, #f0efff, #f4f5fb) !important;
  }
  [data-theme="light"] .bg-white\\/10,
  [data-theme="light"] .bg-white\\/5,
  [data-theme="light"] .bg-white\\/3 { background-color: rgba(10,10,26,0.04) !important; }
  [data-theme="light"] .border-white\\/20,
  [data-theme="light"] .border-white\\/10,
  [data-theme="light"] .border-white\\/8,
  [data-theme="light"] .border-white\\/5 { border-color: rgba(10,10,26,0.12) !important; }
  [data-theme="light"] .text-white,
  [data-theme="light"] .text-white\\/90,
  [data-theme="light"] .text-white\\/80 { color: #0a0a1a !important; }
  [data-theme="light"] .text-white\\/70,
  [data-theme="light"] .text-white\\/60,
  [data-theme="light"] .text-white\\/50 { color: rgba(10,10,26,0.65) !important; }
  [data-theme="light"] .text-white\\/40,
  [data-theme="light"] .text-white\\/30,
  [data-theme="light"] .text-white\\/20 { color: rgba(10,10,26,0.45) !important; }
  [data-theme="light"] footer.bg-\\[\\#070714\\] { background-color: #ffffff !important; }
  [data-theme="light"] input, [data-theme="light"] textarea, [data-theme="light"] select { color: #0a0a1a; }
`;

export default function RootLayout({ children }) {
  // Branded social share image (PNG, 1200x630) — social platforms require
  // raster images; SVG is not supported for og:image.
  /* A committed, owned asset: the Anything-uploads file this used to name is
     deliberately not in the repository (client uploads stay in the zip), so on
     Vercel the share image was a 404. */
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const fbPixelId = process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID;

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": "https://sitebuildup.co.uk/#organization",
    name: "SiteBuildUp",
    description:
      "UK-based digital agency offering website design, mobile app development, AI chatbots and automation, SEO, e-commerce and branding at published fixed prices — websites from £795, no hourly billing.",
    url: "https://sitebuildup.co.uk",
    logo: "https://sitebuildup.co.uk/icon.png",
    sameAs: [BUSINESS.social.linkedin],
    knowsAbout: [
      "Website design",
      "Mobile app development",
      "AI chatbots and automation",
      "SEO",
      "E-commerce development",
      "Branding and logo design",
      "Social media marketing",
      "Business automation",
    ],
    telephone: BUSINESS.phone,
    email: "hello@sitebuildup.co.uk",
    address: {
      "@type": "PostalAddress",
      streetAddress: "71-75 Shelton Street",
      addressLocality: "London",
      postalCode: "WC2H 9JQ",
      addressCountry: "GB",
    },
    /* Every area on /locations, named — so search and AI engines can match a
       "web designer in Leeds" query (or its international equivalent) to the
       page that answers it. The list is generated from data/locations.ts,
       which is also what the area pages themselves render. */
    areaServed: SERVICE_AREAS.map((area) => ({
      "@type": area.kind === "city" ? "City" : area.kind === "nation" ? "AdministrativeArea" : "Country",
      name: area.name,
    })),
    priceRange: "££",
    /* No aggregateRating: there is no sourced review score yet, and schema
       must not claim what the page does not show. Add it when real reviews
       exist — never before. */
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "18:00",
      },
    ],
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "SiteBuildUp",
    url: "https://sitebuildup.co.uk",
    inLanguage: "en-GB",
    publisher: { "@id": "https://sitebuildup.co.uk/#organization" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "SiteBuildUp services",
      itemListElement: [
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Website Design", url: "https://sitebuildup.co.uk/website-design" } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "Mobile App Development", url: "https://sitebuildup.co.uk/mobile-apps" } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "AI Chatbot Integration", url: "https://sitebuildup.co.uk/ai-services" } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "SEO Services", url: "https://sitebuildup.co.uk/seo" } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: "E-commerce Development", url: "https://sitebuildup.co.uk/ecommerce" } },
      ],
    },
  };

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        {/* viewport + theme-color are emitted by Next from the `viewport`
            export above — do not hand-write those meta tags here. */}
        {/* title, description, keywords, canonical, robots, Open Graph and
            Twitter tags come from the metadata export above — hand-writing
            them here duplicated every page's tags with the homepage's. */}
        <meta name="author" content="SiteBuildUp" />
        <link rel="llms" href="/llms.txt" type="text/plain" />
        <link
          rel="icon"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='20' fill='%239333EA'/><text y='.9em' font-size='72' x='14' font-family='system-ui,sans-serif' font-weight='900' fill='white'>S</text></svg>"
        />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
        {gaId ? (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`,
              }}
            />
          </>
        ) : null}
        {fbPixelId ? (
          <script
            dangerouslySetInnerHTML={{
              __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${fbPixelId}');fbq('track','PageView');`,
            }}
          />
        ) : null}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <style dangerouslySetInnerHTML={{ __html: LIGHT_THEME_CSS }} />
      </head>
      <body>
        <ClientProviders>
          <a className="skip-link" href="#content">Skip to main content</a>
          <RouteMeta />
          <div id="content" tabIndex={-1}>{children}</div>
          <UnifiedChat />
          <BundleBuilderPopout />
          <ExitIntentNewsletter />
        </ClientProviders>
      </body>
    </html>
  );
}

import './global.css';
