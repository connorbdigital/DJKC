// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";
import { requireAdmin } from "@/lib/admin-auth";

async function GET(request) {
  try {
    // Waitlist entries are customer lead data (name, email, company).
    // Admin-only — the public signup form posts to /api/waitlist/submit.
    const session = await auth();
    const denied = requireAdmin(session);
    if (denied) return denied;

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    const offset = (page - 1) * limit;

    // Build dynamic query
    let whereConditions = [];
    let values = [];
    let paramIndex = 1;

    if (status) {
      whereConditions.push(`status = $${paramIndex}`);
      values.push(status);
      paramIndex++;
    }

    if (search) {
      whereConditions.push(`(
        LOWER(name) LIKE LOWER($${paramIndex}) OR 
        LOWER(email) LIKE LOWER($${paramIndex}) OR 
        LOWER(company) LIKE LOWER($${paramIndex})
      )`);
      values.push(`%${search}%`);
      paramIndex++;
    }

    const whereClause =
      whereConditions.length > 0
        ? `WHERE ${whereConditions.join(" AND ")}`
        : "";

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total 
      FROM waitlist_entries 
      ${whereClause}
    `;

    const countResult = await sql(countQuery, values);
    const total = parseInt(countResult[0].total);

    // Get paginated entries
    const entriesQuery = `
      SELECT 
        id, 
        name, 
        email, 
        company, 
        business_size,
        waitlist_type,
        marketing_service, 
        status, 
        metadata,
        created_at,
        updated_at
      FROM waitlist_entries 
      ${whereClause}
      ORDER BY created_at DESC 
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    values.push(limit, offset);
    const entries = await sql(entriesQuery, values);

    return Response.json({
      success: true,
      entries,
      data: {
        entries,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Error fetching waitlist entries:", error);
    return Response.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}

async function PUT(request) {
  try {
    // Admin-only: moderating waitlist entries exposes customer lead data.
    const session = await auth();
    const denied = requireAdmin(session);
    if (denied) return denied;

    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return Response.json(
        { error: "Missing required fields: id and status" },
        { status: 400 },
      );
    }

    const result = await sql`
      UPDATE waitlist_entries
      SET 
        status = ${status},
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    if (result.length === 0) {
      return Response.json({ error: "Lead not found" }, { status: 404 });
    }

    return Response.json({
      success: true,
      entry: result[0],
    });
  } catch (error) {
    console.error("Error updating lead status:", error);
    return Response.json(
      { error: "Failed to update lead status" },
      { status: 500 },
    );
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1PUT = adaptV1Route(PUT, (params: {  }) => params);
export { v1PUT as PUT };
