// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const body = await request.json();
    const { is_read } = body;

    const result = await sql(
      `UPDATE notifications 
       SET is_read = $1, read_at = $2, updated_at = NOW()
       WHERE id = $3 AND user_id = $4
       RETURNING *`,
      [is_read, is_read ? new Date().toISOString() : null, id, session.user.id]
    );

    if (result.length === 0) {
      return Response.json({ error: "Notification not found" }, { status: 404 });
    }

    return Response.json(result[0]);
  } catch (error) {
    console.error('Error updating notification:', error);
    return Response.json({ error: "Failed to update notification" }, { status: 500 });
  }
}

async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    const result = await sql(
      `DELETE FROM notifications WHERE id = $1 AND user_id = $2 RETURNING id`,
      [id, session.user.id]
    );

    if (result.length === 0) {
      return Response.json({ error: "Notification not found" }, { status: 404 });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error deleting notification:', error);
    return Response.json({ error: "Failed to delete notification" }, { status: 500 });
  }
}
const v1PATCH = adaptV1Route(PATCH, (params: { "id": string }) => params);
export { v1PATCH as PATCH };
const v1DELETE = adaptV1Route(DELETE, (params: { "id": string }) => params);
export { v1DELETE as DELETE };
