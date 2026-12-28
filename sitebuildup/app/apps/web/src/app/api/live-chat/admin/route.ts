// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";
import { requireAdmin } from "@/lib/admin-auth";

async function GET(request) {
  try {
    // Admin-only: exposes every visitor chat session and its messages.
    const session = await auth();
    const denied = requireAdmin(session);
    if (denied) return denied;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "active";
    const sessionId = searchParams.get("sessionId");

    // If specific session requested, return messages
    if (sessionId) {
      const messages = await sql`
        SELECT * FROM live_chat_messages
        WHERE session_id = ${sessionId}
        ORDER BY created_at ASC
      `;

      // Mark visitor messages as read
      await sql`
        UPDATE live_chat_messages
        SET is_read = true
        WHERE session_id = ${sessionId} AND sender_type = 'visitor' AND is_read = false
      `;

      return Response.json({ messages });
    }

    // List all sessions with last message preview
    const sessions = await sql`
      SELECT 
        lcs.*,
        (SELECT content FROM live_chat_messages WHERE session_id = lcs.id ORDER BY created_at DESC LIMIT 1) as last_message,
        (SELECT created_at FROM live_chat_messages WHERE session_id = lcs.id ORDER BY created_at DESC LIMIT 1) as last_message_at,
        (SELECT COUNT(*) FROM live_chat_messages WHERE session_id = lcs.id AND sender_type = 'visitor' AND is_read = false) as unread_count,
        (SELECT COUNT(*) FROM live_chat_messages WHERE session_id = lcs.id) as message_count
      FROM live_chat_sessions lcs
      WHERE lcs.status = ${status}
      ORDER BY lcs.updated_at DESC
      LIMIT 50
    `;

    return Response.json({ sessions });
  } catch (error) {
    console.error("Live chat admin GET error:", error);
    return Response.json(
      { error: "Failed to fetch sessions" },
      { status: 500 },
    );
  }
}

async function POST(request) {
  try {
    // Admin-only: lets an operator read and reply to visitor chats.
    const session = await auth();
    const denied = requireAdmin(session);
    if (denied) return denied;

    const body = await request.json();
    const { sessionId, content, action } = body;

    if (action === "close") {
      await sql`
        UPDATE live_chat_sessions SET status = 'closed', updated_at = NOW() WHERE id = ${sessionId}
      `;
      return Response.json({ success: true });
    }

    if (!content) {
      return Response.json({ error: "content required" }, { status: 400 });
    }

    const message = await sql`
      INSERT INTO live_chat_messages (session_id, sender_type, sender_name, content)
      VALUES (${sessionId}, 'agent', ${session.user?.name || "SiteBuildUp Team"}, ${content})
      RETURNING *
    `;

    await sql`
      UPDATE live_chat_sessions SET updated_at = NOW() WHERE id = ${sessionId}
    `;

    return Response.json({ message: message[0] });
  } catch (error) {
    console.error("Live chat admin POST error:", error);
    return Response.json({ error: "Failed to send message" }, { status: 500 });
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
