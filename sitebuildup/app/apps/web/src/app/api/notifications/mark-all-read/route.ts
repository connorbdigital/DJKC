// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await sql(
      `UPDATE notifications 
       SET is_read = TRUE, read_at = NOW()
       WHERE user_id = $1 AND is_read = FALSE
       RETURNING COUNT(*) as updated_count`,
      [session.user.id]
    );

    return Response.json({ 
      success: true, 
      updated_count: result.length 
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    return Response.json({ error: "Failed to mark notifications as read" }, { status: 500 });
  }
}
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
