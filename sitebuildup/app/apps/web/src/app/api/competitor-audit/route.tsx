// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";

// Free competitor audit endpoint — checks any URL against key ranking factors
// and returns a scored report. Used by /competitor-checker page.

const USER_AGENT =
  "Mozilla/5.0 (compatible; SiteBuildUpAuditBot/1.0; +https://sitebuildup.co.uk)";

async function fetchPage(url) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await exportFetch(url, {
      headers: { "User-Agent": USER_AGENT },
      signal: controller.signal,
      redirect: "follow",
    });
    clearTimeout(timeout);
    const html = await res.text();
    return { ok: res.ok, status: res.status, html, headers: res.headers };
  } catch (e) {
    return {
      ok: false,
      status: 0,
      html: "",
      headers: new Headers(),
      error: e.message,
    };
  }
}

function getMeta(html, name) {
  const patterns = [
    new RegExp(
      `<meta[^>]+name=["']${name}["'][^>]+content=["']([^"']*)["']`,
      "i",
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']*)["'][^>]+name=["']${name}["']`,
      "i",
    ),
    new RegExp(
      `<meta[^>]+property=["']${name}["'][^>]+content=["']([^"']*)["']`,
      "i",
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']*)["'][^>]+property=["']${name}["']`,
      "i",
    ),
  ];
  for (const p of patterns) {
    const m = html.match(p);
    if (m) return m[1];
  }
  return null;
}

function countMatches(html, regex) {
  const m = html.match(regex);
  return m ? m.length : 0;
}

function extractText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function POST(request) {
  try {
    const { url } = await request.json();
    if (!url) {
      return Response.json({ error: "URL is required" }, { status: 400 });
    }

    // Normalise URL
    let target = url.trim();
    if (!/^https?:\/\//i.test(target)) target = `https://${target}`;
    let parsed;
    try {
      parsed = new URL(target);
    } catch {
      return Response.json({ error: "Invalid URL" }, { status: 400 });
    }
    if (!parsed.hostname.includes(".")) {
      return Response.json({ error: "Invalid domain" }, { status: 400 });
    }

    const checks = [];
    const addCheck = (name, status, detail, impact) =>
      checks.push({ name, status, detail, impact });

    // 1. Fetch the page
    const page = await fetchPage(parsed.href);
    if (!page.ok || !page.html) {
      return Response.json(
        {
          url: parsed.href,
          reachable: false,
          error:
            page.status === 0
              ? "Could not reach the site — it may be down, blocking bots, or the address may be wrong."
              : `The site returned HTTP ${page.status}.`,
          checks: [],
          score: 0,
        },
        { status: 200 },
      );
    }

    const html = page.html;
    const htmlSize = html.length;
    const text = extractText(html);
    const textRatio =
      htmlSize > 0 ? Math.round((text.length / htmlSize) * 100) : 0;

    // 2. Title
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : "";
    if (!title) {
      addCheck(
        "Page title",
        "fail",
        "No title tag found — the single most important on-page SEO element is missing.",
        "critical",
      );
    } else if (title.length < 20) {
      addCheck(
        "Page title",
        "warn",
        `"${title}" is too short (${title.length} chars). Aim for 50–60 characters with your main keyword.`,
        "high",
      );
    } else if (title.length > 65) {
      addCheck(
        "Page title",
        "warn",
        `Title is ${title.length} characters — it will be cut off in search results. Aim for 50–60.`,
        "medium",
      );
    } else {
      addCheck(
        "Page title",
        "pass",
        `Good length (${title.length} chars): "${title}"`,
        "info",
      );
    }

    // 3. Meta description
    const desc = getMeta(html, "description");
    if (!desc) {
      addCheck(
        "Meta description",
        "fail",
        "No meta description — Google will invent one from page text, hurting click-through rates.",
        "critical",
      );
    } else if (desc.length < 70) {
      addCheck(
        "Meta description",
        "warn",
        `Description is only ${desc.length} chars — too short to be persuasive. Aim for 150–160.`,
        "high",
      );
    } else if (desc.length > 165) {
      addCheck(
        "Meta description",
        "warn",
        `Description is ${desc.length} chars — it will be truncated. Aim for 150–160.`,
        "medium",
      );
    } else {
      addCheck(
        "Meta description",
        "pass",
        `Good length (${desc.length} chars).`,
        "info",
      );
    }

    // 4. Headings
    const h1Count = countMatches(html, /<h1[^>]*>/gi);
    const h2Count = countMatches(html, /<h2[^>]*>/gi);
    if (h1Count === 0) {
      addCheck(
        "H1 heading",
        "fail",
        "No H1 found — every page needs exactly one main heading.",
        "critical",
      );
    } else if (h1Count > 1) {
      addCheck(
        "H1 heading",
        "warn",
        `${h1Count} H1 tags found — use exactly one per page.`,
        "medium",
      );
    } else {
      addCheck("H1 heading", "pass", "Exactly one H1 — correct.", "info");
    }
    if (h2Count < 2) {
      addCheck(
        "Content structure",
        "warn",
        `Only ${h2Count} H2 headings — content is likely hard to scan for users and AI engines.`,
        "medium",
      );
    } else {
      addCheck(
        "Content structure",
        "pass",
        `${h2Count} H2 sections — well structured.`,
        "info",
      );
    }

    // 5. Viewport (mobile)
    const viewport = getMeta(html, "viewport");
    if (!viewport) {
      addCheck(
        "Mobile viewport",
        "fail",
        "No viewport meta tag — the site will not display properly on phones.",
        "critical",
      );
    } else {
      addCheck(
        "Mobile viewport",
        "pass",
        "Viewport configured for mobile devices.",
        "info",
      );
    }

    // 6. Open Graph (social sharing)
    const ogTitle = getMeta(html, "og:title");
    const ogImage = getMeta(html, "og:image");
    if (!ogTitle || !ogImage) {
      addCheck(
        "Social sharing (Open Graph)",
        "warn",
        "Missing Open Graph tags — shared links on Facebook/WhatsApp/LinkedIn will show a blank or generic preview.",
        "high",
      );
    } else {
      addCheck(
        "Social sharing (Open Graph)",
        "pass",
        "Open Graph tags present — links will share with a proper preview.",
        "info",
      );
    }

    // 7. Schema / structured data
    const schemaCount = countMatches(html, /application\/ld\+json/gi);
    if (schemaCount === 0) {
      addCheck(
        "Structured data (schema)",
        "fail",
        "No JSON-LD schema found — missing rich results and AI citation signals.",
        "high",
      );
    } else {
      addCheck(
        "Structured data (schema)",
        "pass",
        `${schemaCount} schema blocks found.`,
        "info",
      );
    }

    // 8. Canonical
    const canonical = html.match(
      /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i,
    );
    if (!canonical) {
      addCheck(
        "Canonical URL",
        "warn",
        "No canonical tag — duplicate URL versions may compete with each other.",
        "medium",
      );
    } else {
      addCheck("Canonical URL", "pass", "Canonical tag present.", "info");
    }

    // 9. Text/HTML ratio (the SEO Quake complaint)
    if (textRatio < 10) {
      addCheck(
        "Text-to-code ratio",
        "fail",
        `Text is only ${textRatio}% of the page (target: 15%+). The page is mostly code — likely heavy JavaScript rendering with little server-rendered text. Search engines and AI engines see very little content.`,
        "critical",
      );
    } else if (textRatio < 15) {
      addCheck(
        "Text-to-code ratio",
        "warn",
        `Text is ${textRatio}% of the page (target: 15%+). Adding more server-rendered text content would help.`,
        "medium",
      );
    } else {
      addCheck(
        "Text-to-code ratio",
        "pass",
        `Healthy text ratio: ${textRatio}%.`,
        "info",
      );
    }

    // 10. Images alt text
    const imgCount = countMatches(html, /<img[^>]*>/gi);
    const imgNoAlt = countMatches(html, /<img(?![^>]*alt=)[^>]*>/gi);
    if (imgCount > 0 && imgNoAlt / imgCount > 0.3) {
      addCheck(
        "Image alt text",
        "warn",
        `${imgNoAlt} of ${imgCount} images missing alt text — accessibility and image SEO issue.`,
        "medium",
      );
    } else if (imgCount > 0) {
      addCheck("Image alt text", "pass", "Images have alt text.", "info");
    }

    // 11. HTTPS
    if (parsed.protocol !== "https:") {
      addCheck(
        "HTTPS",
        "fail",
        "Site not served over HTTPS — browsers flag it as insecure and Google penalises it.",
        "critical",
      );
    } else {
      addCheck("HTTPS", "pass", "Secure connection.", "info");
    }

    // 12. Favicon
    const favicon = /<link[^>]+rel=["'][^"']*icon[^"']*["'][^>]*>/i.test(html);
    if (!favicon) {
      addCheck(
        "Favicon",
        "warn",
        "No favicon link found — missing from browser tabs and bookmarks.",
        "low",
      );
    } else {
      addCheck("Favicon", "pass", "Favicon configured.", "info");
    }

    // 13. robots.txt check
    const robotsRes = await fetchPage(`${parsed.origin}/robots.txt`);
    const robotsOk =
      robotsRes.ok &&
      robotsRes.html &&
      !/<!doctype html/i.test(robotsRes.html.slice(0, 200));
    if (!robotsOk) {
      addCheck(
        "robots.txt",
        "fail",
        "robots.txt missing or returns an HTML page instead of plain text — crawlers get no instructions.",
        "high",
      );
    } else {
      const hasSitemapLine = /sitemap:/i.test(robotsRes.html);
      addCheck(
        "robots.txt",
        "pass",
        hasSitemapLine
          ? "Present and references the sitemap."
          : "Present but missing a Sitemap: line — add it.",
        "info",
      );
    }

    // 14. sitemap.xml check
    const sitemapRes = await fetchPage(`${parsed.origin}/sitemap.xml`);
    const sitemapOk =
      sitemapRes.ok &&
      sitemapRes.html &&
      /<urlset/i.test(sitemapRes.html.slice(0, 500));
    if (!sitemapOk) {
      addCheck(
        "XML sitemap",
        "fail",
        "sitemap.xml missing or invalid — submit one via Search Console for full indexation.",
        "high",
      );
    } else {
      const urlCount = countMatches(sitemapRes.html, /<loc>/gi);
      addCheck(
        "XML sitemap",
        "pass",
        `Valid sitemap with ${urlCount} URLs.`,
        "info",
      );
    }

    // 15. llms.txt check (AI visibility)
    const llmsRes = await fetchPage(`${parsed.origin}/llms.txt`);
    const llmsOk =
      llmsRes.ok &&
      llmsRes.html &&
      !/<!doctype html/i.test(llmsRes.html.slice(0, 200));
    if (!llmsOk) {
      addCheck(
        "AI visibility (llms.txt)",
        "warn",
        "No llms.txt — the site is missing the emerging standard for AI search engine visibility.",
        "medium",
      );
    } else {
      addCheck(
        "AI visibility (llms.txt)",
        "pass",
        "llms.txt present — ahead of most competitors.",
        "info",
      );
    }

    // 16. Google Analytics
    const hasGa =
      /googletagmanager\.com\/gtag\/js|google-analytics\.com|gtag\(/i.test(
        html,
      );
    if (!hasGa) {
      addCheck(
        "Analytics",
        "warn",
        "No Google Analytics detected — you can't improve what you don't measure.",
        "medium",
      );
    } else {
      addCheck("Analytics", "pass", "Google Analytics detected.", "info");
    }

    // 17. Page weight
    const weightKb = Math.round(htmlSize / 1024);
    if (weightKb > 500) {
      addCheck(
        "HTML size",
        "warn",
        `HTML is ${weightKb}KB — unusually large, suggesting content is generated client-side. Target under 100KB of HTML.`,
        "medium",
      );
    } else {
      addCheck(
        "HTML size",
        "pass",
        `HTML is ${weightKb}KB — reasonable.`,
        "info",
      );
    }

    // Score: pass=1, warn=0.5, fail=0, weighted by impact
    const weights = { critical: 3, high: 2.5, medium: 1.5, low: 0.5, info: 1 };
    let earned = 0;
    let possible = 0;
    for (const c of checks) {
      const w = weights[c.impact] || 1;
      possible += w;
      if (c.status === "pass") earned += w;
      else if (c.status === "warn") earned += w * 0.5;
    }
    const score = possible > 0 ? Math.round((earned / possible) * 100) : 0;

    // Log the audit (for lead generation)
    try {
      await sql`
        INSERT INTO analytics_events (event_type, page, metadata)
        VALUES ('competitor_audit', ${parsed.hostname}, ${JSON.stringify({ score, checks: checks.length })}::jsonb)
      `;
    } catch (e) {
      // Logging is optional — never block the audit on it
    }

    return Response.json({
      url: parsed.href,
      reachable: true,
      score,
      textRatio,
      htmlSizeKb: weightKb,
      checks,
    });
  } catch (error) {
    console.error("Audit error:", error);
    return Response.json(
      { error: "Audit failed. Please try again." },
      { status: 500 },
    );
  }
}

const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };

import { exportFetch as exportFetch } from "../../../lib/export-server-fetch";
