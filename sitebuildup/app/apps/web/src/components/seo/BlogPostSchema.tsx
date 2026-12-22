// @ts-nocheck
/**
 * BlogPostSchema — injects Article JSON-LD (author, datePublished, headline)
 * for AI citation and rich snippets. Drop into any blog post:
 * <BlogPostSchema slug="my-post" title="..." description="..." date="2026-01-15" />
 */

const POST_META = {
  "ai-automation-tools-2025": {
    date: "2025-11-18",
    author: "SiteBuildUp Team",
  },
  "future-of-web-development-2025-beyond": {
    date: "2025-11-25",
    author: "SiteBuildUp Team",
  },
  "how-much-does-custom-website-cost-uk-2025": {
    date: "2025-12-03",
    author: "SiteBuildUp Team",
  },
  "increase-website-conversion-rate-2025": {
    date: "2025-12-10",
    author: "SiteBuildUp Team",
  },
  "mobile-app-vs-web-app-2025": {
    date: "2025-11-12",
    author: "SiteBuildUp Team",
  },
  "react-native-vs-flutter-2026": {
    date: "2026-01-08",
    author: "SiteBuildUp Team",
  },
  "react-vs-nextjs-guide": { date: "2025-12-20", author: "SiteBuildUp Team" },
  "secure-web-authentication": {
    date: "2025-12-15",
    author: "SiteBuildUp Team",
  },
  "seo-mistakes-killing-your-rankings-2025": {
    date: "2025-11-05",
    author: "SiteBuildUp Team",
  },
  "stripe-vs-paypal-2026": { date: "2026-01-15", author: "SiteBuildUp Team" },
  "techstart-ai-case-study": { date: "2026-01-22", author: "SiteBuildUp Team" },
  "web-accessibility-wcag-2026": {
    date: "2026-01-05",
    author: "SiteBuildUp Team",
  },
  "why-your-business-needs-ai-automation-2025": {
    date: "2025-12-09",
    author: "SiteBuildUp Team",
  },
};

export default function BlogPostSchema({
  slug,
  title,
  description,
  date,
  author = "SiteBuildUp Team",
}) {
  const meta = POST_META[slug] || {};
  const publishedDate = date || meta.date || "2026-01-01";
  const authorName = meta.author || author;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: description,
    author: {
      "@type": "Organization",
      name: authorName,
      url: "https://sitebuildup.co.uk",
    },
    publisher: {
      "@type": "Organization",
      name: "SiteBuildUp",
      url: "https://sitebuildup.co.uk",
      logo: {
        "@type": "ImageObject",
        url: "https://sitebuildup.co.uk/icon.svg",
      },
    },
    datePublished: publishedDate,
    dateModified: publishedDate,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://sitebuildup.co.uk/blog/${slug}`,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
