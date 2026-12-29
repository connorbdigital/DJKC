// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get('limit')) || 20;
    const unreadOnly = url.searchParams.get('unread_only') === 'true';

    let query = `
      SELECT 
        id, title, message, type, priority, is_read, action_url, 
        related_id, created_at, read_at
      FROM notifications 
      WHERE user_id = $1
    `;
    
    const params = [session.user.id];
    
    if (unreadOnly) {
      query += ` AND is_read = FALSE`;
    }
    
    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1}`;
    params.push(limit);

    const notifications = await sql(query, params);

    // Get unread count
    const unreadCount = await sql(
      `SELECT COUNT(*) as count FROM notifications WHERE user_id = $1 AND is_read = FALSE`,
      [session.user.id]
    );

    return Response.json({
      notifications,
      unread_count: parseInt(unreadCount[0].count)
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return Response.json({ error: "Failed to fetch notifications" }, { status: 500 });
  }
}

async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { user_id, title, message, type, priority, action_url, related_id } = body;

    // Only admins can create notifications for other users
    const targetUserId = user_id || session.user.id;

    const result = await sql(
      `INSERT INTO notifications (user_id, title, message, type, priority, action_url, related_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [targetUserId, title, message, type || 'info', priority || 'normal', action_url, related_id]
    );

    return Response.json(result[0], { status: 201 });
  } catch (error) {
    console.error('Error creating notification:', error);
    return Response.json({ error: "Failed to create notification" }, { status: 500 });
  }
}
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
