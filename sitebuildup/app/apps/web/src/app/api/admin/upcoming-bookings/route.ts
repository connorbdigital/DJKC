// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";
import { requireAdmin } from "@/lib/admin-auth";

async function GET() {
  try {
    const session = await auth();

    const denied = requireAdmin(session);
    if (denied) return denied;

    // Get upcoming bookings
    const bookings = await sql`
      SELECT 
        id,
        name,
        email,
        phone,
        company,
        service,
        budget,
        message,
        preferred_date,
        preferred_time,
        status,
        created_at
      FROM consultation_bookings
      WHERE status = 'pending' 
        AND (preferred_date IS NULL OR preferred_date >= CURRENT_DATE)
      ORDER BY 
        CASE 
          WHEN preferred_date IS NOT NULL THEN preferred_date 
          ELSE created_at::date 
        END ASC,
        preferred_time ASC NULLS LAST,
        created_at ASC
      LIMIT 10
    `;

    return Response.json(bookings);

  } catch (error) {
    console.error("Error fetching upcoming bookings:", error);
    return Response.json(
      { error: "Failed to fetch upcoming bookings" },
      { status: 500 }
    );
  }
}
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
