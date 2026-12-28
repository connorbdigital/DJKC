// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";
import { requireAdmin } from "@/lib/admin-auth";

async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status") || "approved";
    // Only approved reviews are public. Asking for pending/rejected (which is
    // what the admin dashboard does) requires admin access.
    if (status !== "approved") {
      const session = await auth();
      const denied = requireAdmin(session);
      if (denied) return denied;
    }
    const reviews = await sql(
      `SELECT id, client_name, client_company, service_type, rating, review_text, status, created_at
       FROM reviews
       WHERE status = $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [status, limit],
    );
    return Response.json({ reviews });
  } catch (err) {
    console.error("GET /api/reviews error:", err);
    return Response.json(
      { error: "Failed to fetch reviews", reviews: [] },
      { status: 500 },
    );
  }
}

async function POST(request) {
  try {
    const body = await request.json();
    const {
      client_name,
      client_company,
      client_email,
      service_type,
      rating,
      review_text,
      project_id,
    } = body;

    if (!client_name || !client_email || !rating || !review_text) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }
    if (rating < 1 || rating > 5) {
      return Response.json(
        { error: "Rating must be between 1 and 5" },
        { status: 400 },
      );
    }

    const result = await sql(
      `INSERT INTO reviews (client_name, client_company, client_email, service_type, rating, review_text, project_id, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending', NOW())
       RETURNING id`,
      [
        client_name,
        client_company || null,
        client_email,
        service_type || null,
        rating,
        review_text,
        project_id || null,
      ],
    );

    return Response.json({ success: true, id: result[0]?.id });
  } catch (err) {
    console.error("POST /api/reviews error:", err);
    return Response.json({ error: "Failed to submit review" }, { status: 500 });
  }
}

async function PATCH(request) {
  try {
    const session = await auth();
    const denied = requireAdmin(session);
    if (denied) return denied;

    const { id, status } = await request.json();
    if (!id || !["approved", "rejected", "pending"].includes(status)) {
      return Response.json({ error: "Invalid request" }, { status: 400 });
    }

    await sql(`UPDATE reviews SET status = $1 WHERE id = $2`, [status, id]);
    return Response.json({ success: true });
  } catch (err) {
    console.error("PATCH /api/reviews error:", err);
    return Response.json({ error: "Failed to update review" }, { status: 500 });
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
const v1PATCH = adaptV1Route(PATCH, (params: {  }) => params);
export { v1PATCH as PATCH };
