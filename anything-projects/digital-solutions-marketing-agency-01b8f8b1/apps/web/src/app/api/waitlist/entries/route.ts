// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { isAdminRequest } from "@/utils/adminAccess";

const LEAD_STATUSES = new Set([
  "pending",
  "contacted",
  "qualified",
  "proposal_sent",
  "converted",
  "declined",
  "rejected", // legacy value retained for existing records
]);
const PAGE_SIZE_DEFAULT = 20;
const PAGE_SIZE_MAX = 100;

function positiveInteger(value, fallback, max = Number.MAX_SAFE_INTEGER) {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isSafeInteger(parsed) && parsed > 0
    ? Math.min(parsed, max)
    : fallback;
}

async function GET(request) {
  try {
    if (!(await isAdminRequest())) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = positiveInteger(searchParams.get("page"), 1, 1000000);
    const limit = positiveInteger(searchParams.get("limit"), PAGE_SIZE_DEFAULT, PAGE_SIZE_MAX);
    const requestedStatus = (searchParams.get("status") || "").trim();
    const status = requestedStatus && LEAD_STATUSES.has(requestedStatus) ? requestedStatus : null;
    const search = (searchParams.get("search") || "").trim().slice(0, 100);
    const offset = (page - 1) * limit;

    const whereConditions = [];
    const values = [];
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
      values.push(`%${search.replace(/[\\%_]/g, "\\$&")}%`);
      paramIndex++;
    }

    const whereClause = whereConditions.length
      ? `WHERE ${whereConditions.join(" AND ")}`
      : "";
    const countRows = await sql(
      `SELECT COUNT(*) AS total FROM waitlist_entries ${whereClause}`,
      values,
    );
    const total = Number.parseInt(countRows[0]?.total ?? "0", 10) || 0;

    const entriesQuery = `
      SELECT id, name, email, company, business_size, waitlist_type,
        marketing_service, status, metadata, created_at, updated_at
      FROM waitlist_entries ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    const entries = await sql(entriesQuery, [...values, limit, offset]);
    const [statsRow] = await sql`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
        COUNT(*) FILTER (WHERE status = 'contacted')::int AS contacted,
        COUNT(*) FILTER (WHERE status IN ('qualified', 'proposal_sent'))::int AS active_pipeline,
        COUNT(*) FILTER (WHERE status = 'converted')::int AS converted,
        COUNT(*) FILTER (WHERE waitlist_type = 'newsletter')::int AS newsletter
      FROM waitlist_entries
    `;
    const stats = Object.fromEntries(
      Object.entries(statsRow ?? {}).map(([key, value]) => [key, Number(value) || 0]),
    );
    const pagination = {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };

    return Response.json({
      success: true,
      entries,
      pagination,
      stats,
      data: { entries, pagination, stats },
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
    if (!(await isAdminRequest())) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const id = typeof body?.id === "string" ? body.id.trim() : "";
    const status = typeof body?.status === "string" ? body.status.trim() : "";
    if (!id || id.length > 128 || !status) {
      return Response.json({ error: "A valid lead ID and status are required." }, { status: 400 });
    }
    if (!LEAD_STATUSES.has(status)) {
      return Response.json({ error: "Unsupported lead status." }, { status: 400 });
    }

    const [entry] = await sql`
      UPDATE waitlist_entries
      SET status = ${status}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING id, name, email, company, business_size, waitlist_type,
        marketing_service, status, metadata, created_at, updated_at
    `;
    if (!entry) return Response.json({ error: "Lead not found" }, { status: 404 });
    return Response.json({ success: true, entry });
  } catch (error) {
    console.error("Error updating lead status:", error);
    return Response.json({ error: "Failed to update lead status" }, { status: 500 });
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1PUT = adaptV1Route(PUT, (params: {  }) => params);
export { v1PUT as PUT };
