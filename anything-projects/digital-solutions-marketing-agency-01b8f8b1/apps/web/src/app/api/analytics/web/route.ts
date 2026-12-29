// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id)
      return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get("days") || "30");
    const since = new Date(
      Date.now() - days * 24 * 60 * 60 * 1000,
    ).toISOString();

    const [totals, dailyTrend, topPages, eventBreakdown] = await Promise.all([
      sql`
        SELECT
          COUNT(*) FILTER (WHERE event_type = 'page_view') as page_views,
          COUNT(DISTINCT visitor_id) as unique_visitors,
          COUNT(*) FILTER (WHERE event_type = 'cta_click') as cta_clicks,
          COUNT(*) FILTER (WHERE event_type = 'booking_started') as booking_starts,
          COUNT(*) FILTER (WHERE event_type = 'booking_completed') as booking_completions,
          COUNT(*) FILTER (WHERE event_type = 'resource_download') as downloads
        FROM analytics_events
        WHERE created_at >= ${since}
      `,
      sql`
        SELECT
          DATE(created_at) as date,
          COUNT(*) FILTER (WHERE event_type = 'page_view') as views,
          COUNT(DISTINCT visitor_id) as visitors
        FROM analytics_events
        WHERE created_at >= ${since}
        GROUP BY DATE(created_at)
        ORDER BY date ASC
      `,
      sql`
        SELECT page, COUNT(*) as views
        FROM analytics_events
        WHERE event_type = 'page_view' AND created_at >= ${since} AND page IS NOT NULL
        GROUP BY page
        ORDER BY views DESC
        LIMIT 10
      `,
      sql`
        SELECT event_type, COUNT(*) as count
        FROM analytics_events
        WHERE created_at >= ${since}
        GROUP BY event_type
        ORDER BY count DESC
      `,
    ]);

    const t = totals[0] || {};
    const pageViews = Number(t.page_views || 0);
    const completions = Number(t.booking_completions || 0);
    const conversionRate =
      pageViews > 0 ? ((completions / pageViews) * 100).toFixed(2) : "0.00";

    return Response.json({
      period: { days },
      totals: {
        pageViews,
        uniqueVisitors: Number(t.unique_visitors || 0),
        ctaClicks: Number(t.cta_clicks || 0),
        bookingStarts: Number(t.booking_starts || 0),
        bookingCompletions: completions,
        downloads: Number(t.downloads || 0),
        conversionRate: `${conversionRate}%`,
      },
      funnel: [
        { step: "Visited site", count: pageViews },
        { step: "Clicked CTA", count: Number(t.cta_clicks || 0) },
        { step: "Started booking", count: Number(t.booking_starts || 0) },
        { step: "Completed booking", count: completions },
      ],
      dailyTrend: dailyTrend.map((d) => ({
        date: d.date,
        views: Number(d.views),
        visitors: Number(d.visitors),
      })),
      topPages: topPages.map((p) => ({ page: p.page, views: Number(p.views) })),
      eventBreakdown: eventBreakdown.map((e) => ({
        type: e.event_type,
        count: Number(e.count),
      })),
    });
  } catch (err) {
    console.error("GET /api/analytics/web error:", err);
    return Response.json(
      { error: "Failed to load analytics" },
      { status: 500 },
    );
  }
}

async function POST(request) {
  try {
    const { eventType, page, visitorId, metadata } = await request.json();
    if (!eventType)
      return Response.json({ error: "eventType is required" }, { status: 400 });

    await sql`
      INSERT INTO analytics_events (event_type, page, visitor_id, metadata, created_at)
      VALUES (${eventType}, ${page || null}, ${visitorId || null}, ${JSON.stringify(metadata || {})}::jsonb, NOW())
    `;
    return Response.json({ success: true });
  } catch (err) {
    console.error("POST /api/analytics/web error:", err);
    return Response.json({ error: "Failed to track event" }, { status: 500 });
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
