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

    // Get recent team activity
    const activity = await sql`
      SELECT 
        ta.activity_type,
        ta.description,
        ta.created_at,
        ta.metadata,
        u.name as user_name,
        u.email as user_email,
        t.name as team_name
      FROM team_activity ta
      LEFT JOIN auth_users u ON ta.user_id = u.id
      LEFT JOIN teams t ON ta.team_id = t.id
      ORDER BY ta.created_at DESC
      LIMIT 20
    `;

    // Also get recent messages as activity
    const messages = await sql`
      SELECT 
        'message_sent' as activity_type,
        CONCAT(u.name, ' sent a message') as description,
        m.created_at,
        json_build_object('conversation_id', c.id, 'project_id', c.project_id) as metadata,
        u.name as user_name,
        u.email as user_email,
        'Messages' as team_name
      FROM messages m
      LEFT JOIN auth_users u ON m.sender_id = u.id
      LEFT JOIN conversations c ON m.conversation_id = c.id
      WHERE m.created_at >= NOW() - INTERVAL '7 days'
      ORDER BY m.created_at DESC
      LIMIT 10
    `;

    // Combine and sort all activity
    const allActivity = [...activity, ...messages]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 15);

    return Response.json(allActivity);

  } catch (error) {
    console.error("Error fetching admin activity:", error);
    return Response.json(
      { error: "Failed to fetch activity" },
      { status: 500 }
    );
  }
}
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
