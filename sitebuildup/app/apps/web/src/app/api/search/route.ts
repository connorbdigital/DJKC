// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";

async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim().toLowerCase();
    if (!q || q.length < 2) {
      return Response.json({ results: [] });
    }
    const like = `%${q}%`;

    // Search blog posts (static routes are file-based; search known slugs via DB if present, else fallback list)
    let blogResults = [];
    try {
      blogResults = await sql`
        SELECT slug, title, excerpt, 'blog' as type
        FROM blog_posts
        WHERE status = 'published'
        AND (LOWER(title) LIKE ${like} OR LOWER(excerpt) LIKE ${like})
        LIMIT 5
      `;
    } catch {
      blogResults = [];
    }

    // Static content search — services, pages, resources
    const staticIndex = [
      {
        title: "Website Design Services",
        description: "Custom, conversion-optimised websites from £795",
        href: "/services/website-design",
        type: "service",
      },
      {
        title: "Mobile App Development",
        description: "iOS & Android apps built with React Native from £4,997",
        href: "/services/mobile-apps",
        type: "service",
      },
      {
        title: "AI Automation",
        description:
          "Automate workflows, lead qualification and operations from £1,497",
        href: "/services/ai-automation",
        type: "service",
      },
      {
        title: "Business Automation",
        description: "Streamline operations and eliminate manual work",
        href: "/services/business-automation",
        type: "service",
      },
      {
        title: "E-Commerce Development",
        description: "Shopify and custom online stores that convert",
        href: "/services/e-commerce",
        type: "service",
      },
      {
        title: "SEO & Marketing",
        description: "Technical SEO, content and paid campaigns from £597/mo",
        href: "/services/seo-marketing",
        type: "service",
      },
      {
        title: "Pricing",
        description: "Transparent pricing for all services and packages",
        href: "/pricing",
        type: "page",
      },
      {
        title: "Portfolio & Case Studies",
        description: "Work we can show, with the client named and the result measured",
        href: "/portfolio",
        type: "page",
      },
      {
        title: "Free Resources",
        description:
          "Checklists, guides and templates for ambitious businesses",
        href: "/resources",
        type: "page",
      },
      {
        title: "Book a Consultation",
        description: "Free 30-minute strategy call with our team",
        href: "/book-consultation",
        type: "page",
      },
      {
        title: "Interactive Demo",
        description: "See our work and process in a 3-minute interactive tour",
        href: "/demo",
        type: "page",
      },
      {
        title: "About Us",
        description: "Meet the team behind SiteBuildUp",
        href: "/about",
        type: "page",
      },
      {
        title: "Industries We Serve",
        description: "Deep expertise across 12+ UK industries",
        href: "/industries",
        type: "page",
      },
      {
        title: "Referral Programme",
        description: "Earn £100 for every business you refer",
        href: "/referrals",
        type: "page",
      },
      {
        title: "Blog",
        description: "Insights on web, apps, AI and growth",
        href: "/blog",
        type: "page",
      },
      {
        title: "Contact",
        description: "Talk to a real person about your project",
        href: "/contact",
        type: "page",
      },
    ]
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q),
      )
      .slice(0, 8)
      .map((item) => ({ ...item, slug: item.href }));

    const results = [
      ...staticIndex,
      ...blogResults.map((b) => ({
        ...b,
        href: `/blog/${b.slug}`,
        type: "blog",
      })),
    ];

    return Response.json({ results, query: q });
  } catch (err) {
    console.error("GET /api/search error:", err);
    return Response.json(
      { error: "Search failed", results: [] },
      { status: 500 },
    );
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
