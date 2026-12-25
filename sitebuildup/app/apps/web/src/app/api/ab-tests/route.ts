// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

/**
 * A/B Testing framework.
 * - GET ?experiment=hero_cta  → returns variant for current visitor (cookie-based, consistent)
 * - POST → record a conversion event for a variant
 * - Admin: GET ?all=true lists experiments with stats
 */

const EXPERIMENTS = {
  hero_headline: {
    variants: ["control", "results_first"],
    description: "Hero headline: standard vs results-first",
  },
  hero_cta: {
    variants: ["book_call", "see_work"],
    description: "Hero CTA: 'Book a call' vs 'See our work'",
  },
  pricing_layout: {
    variants: ["grid", "table"],
    description: "Pricing page layout: cards vs table",
  },
};

function getVisitorId(request) {
  // Read visitor cookie or use IP hash fallback
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(/visitor_id=([^;]+)/);
  if (match) return match[1];
  return null;
}

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const experimentId = searchParams.get("experiment");

    if (!experimentId || !EXPERIMENTS[experimentId]) {
      return Response.json({ error: "Unknown experiment" }, { status: 400 });
    }

    const experiment = EXPERIMENTS[experimentId];
    let visitorId = getVisitorId(request);

    // If no cookie, generate one (client will set it)
    if (!visitorId) {
      visitorId = `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    }

    // Deterministic assignment: hash(visitorId + experimentId) % variants.length
    const hash = hashString(`${visitorId}:${experimentId}`);
    const variantIndex = hash % experiment.variants.length;
    const variant = experiment.variants[variantIndex];

    // Log the view (fire and forget)
    try {
      await sql`
        INSERT INTO ab_tests (test_name, variant, visitor_id, event_type, created_at)
        VALUES (${experimentId}, ${variant}, ${visitorId}, 'view', NOW())
      `;
    } catch (e) {
      console.error("A/B log failed:", e);
    }

    return Response.json({
      experiment: experimentId,
      variant,
      visitorId,
      description: experiment.description,
    });
  } catch (err) {
    console.error("GET /api/ab-tests error:", err);
    return Response.json({ error: "Failed to get variant" }, { status: 500 });
  }
}

async function POST(request) {
  try {
    const { experiment, variant, visitorId, eventType } = await request.json();
    if (!experiment || !variant || !visitorId) {
      return Response.json(
        { error: "experiment, variant and visitorId are required" },
        { status: 400 },
      );
    }
    await sql`
      INSERT INTO ab_tests (test_name, variant, visitor_id, event_type, created_at)
      VALUES (${experiment}, ${variant}, ${visitorId}, ${eventType || "conversion"}, NOW())
    `;
    return Response.json({ success: true });
  } catch (err) {
    console.error("POST /api/ab-tests error:", err);
    return Response.json({ error: "Failed to record event" }, { status: 500 });
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
