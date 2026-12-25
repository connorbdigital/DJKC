// robots.txt, sitemap.xml and llms.txt — generated, not stored.
//
// These three were static files in `public/`, and they drifted apart: the site
// grew nine routes and the sitemap never heard about them, llms.txt still quoted
// the old prices, and llms.txt was missing from the deployed site altogether
// because nothing rebuilt it. Everything below is a pure function of
// `data/business.ts` and `data/siteRoutes.ts`, so the three files cannot disagree
// with the pages or with each other.

/* Relative, not `@/`: the build step that writes these files runs outside Next. */
import { BUSINESS } from "../data/business";
import { PRICE_LIST, basisWords, gbp } from "../data/priceList";
import { AI_CRAWLERS, PRIVATE_PATHS, SITE_ROUTES } from "../data/siteRoutes";

/** `/x` → `https://site/x`, with the root kept as a single slash. */
export function absolute(origin: string, path: string): string {
  const base = origin.replace(/\/+$/, "");
  return path === "/" ? `${base}/` : `${base}${path}`;
}

/**
 * robots.txt.
 *
 * Allows everything, names the AI crawlers, blocks the pages behind a sign-in,
 * and points at the sitemap. The old file allowed some AI bots and not others,
 * and did not point at the sitemap at all.
 */
export function robotsFile(origin: string): string {
  const lines: string[] = [
    "# SiteBuildUp: everything public may be crawled, including by AI assistants.",
    "",
    "User-agent: *",
    "Allow: /",
    "",
    "# Pages behind a sign-in, a payment or the API.",
    ...PRIVATE_PATHS.map((path) => `Disallow: ${path}`),
    "",
    "# AI crawlers, by name. Being quoted is the point.",
  ];
  for (const bot of AI_CRAWLERS) {
    lines.push("", `User-agent: ${bot}`, "Allow: /");
  }
  lines.push("", `Sitemap: ${absolute(origin, "/sitemap.xml")}`, "");
  return lines.join("\n");
}

/** Every URL we publish, in order, once each. */
export function sitemapUrls(origin: string, blogSlugs: string[]): string[] {
  const seen = new Set<string>();
  const urls: string[] = [];
  for (const route of SITE_ROUTES) {
    const url = absolute(origin, route.path);
    if (seen.has(url)) continue;
    seen.add(url);
    urls.push(url);
  }
  for (const slug of blogSlugs) {
    const url = absolute(origin, `/blog/${slug}`);
    if (seen.has(url)) continue;
    seen.add(url);
    urls.push(url);
  }
  return urls;
}

export function sitemapXml(origin: string, blogSlugs: string[], lastmod: string): string {
  const priority = new Map(SITE_ROUTES.map((route) => [absolute(origin, route.path), route]));
  const entries = sitemapUrls(origin, blogSlugs)
    .map((url) => {
      const route = priority.get(url);
      const changefreq = route ? route.changefreq : "monthly";
      const rank = route ? route.priority : 0.6;
      return `  <url>\n    <loc>${url}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${rank.toFixed(1)}</priority>\n  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

/** One price, as a person reads it: £795 one-off, £499/month inc VAT. */
export function priceText(price: number, period: string, note: string): string {
  const suffix = period === "one-off" ? "" : period;
  return `${gbp(price)}${suffix} ${note}`.replace(/\s+/g, " ").trim();
}

/**
 * llms.txt.
 *
 * Written for a model that has one fetch to decide who we are: identity, the
 * price list exactly as the pages render it, and the pages worth reading. The
 * prices are read from `PRICING`, so this file cannot go stale on its own.
 */
export function llmsFile(origin: string, blogSlugs: string[]): string {
  const tierCount = PRICE_LIST.reduce((sum, s) => sum + s.tiers.length, 0);
  const lines: string[] = [
    `# ${BUSINESS.name}`,
    "",
    `> ${BUSINESS.tagline}. ${BUSINESS.legalName}, trading since ${BUSINESS.foundedYear}, based in ${BUSINESS.address.city}, ${BUSINESS.address.country}.`,
    "",
    "## Contact",
    "",
    `- Phone: ${BUSINESS.phoneDisplay}`,
    `- Email: ${BUSINESS.email}`,
    `- Address: ${BUSINESS.address.full}`,
    `- Hours: ${BUSINESS.hours}`,
    `- Response time: ${BUSINESS.responseTime}`,
    "",
    "## What we do",
    "",
    `${BUSINESS.name} is a digital agency offering ${PRICE_LIST.map((service) => service.name).join(", ")}. Every service has a published fixed price before you enquire; there is no hourly billing.`,
    "",
    "## Prices",
    "",
    `${PRICE_LIST.length} services, ${tierCount} tiers, all including VAT. This is the same`,
    "list /services renders (scripts/check-prices.mjs fails the build if it is not).",
    "",
  ];

  for (const service of PRICE_LIST) {
    lines.push(`### ${service.name}`, "", service.summary, "");
    for (const tier of service.tiers) {
      lines.push(`- ${tier.name}: ${gbp(tier.price)} ${basisWords(tier.basis)} inc VAT`);
    }
    lines.push("");
  }

  lines.push(
    "## Terms",
    "",
    `- Payment: ${BUSINESS.paymentSchedule}`,
    `- Cancellation: ${BUSINESS.cancellation}`,
    `- Late delivery: ${BUSINESS.guarantee}`,
    `- Complaints: ${BUSINESS.complaints.process}`,
    "",
    "## Pages",
    "",
  );
  for (const route of SITE_ROUTES) lines.push(`- [${route.line}](${absolute(origin, route.path)})`);

  lines.push("", "## Writing", "");
  if (blogSlugs.length === 0) {
    lines.push("- Nothing published yet.");
  } else {
    for (const slug of blogSlugs) lines.push(`- [${slug.replace(/-/g, " ")}](${absolute(origin, `/blog/${slug}`)})`);
  }
  lines.push("");
  return lines.join("\n");
}
