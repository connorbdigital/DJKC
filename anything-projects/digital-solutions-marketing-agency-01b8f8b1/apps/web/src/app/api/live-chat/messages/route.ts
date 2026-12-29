// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";

async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionToken = searchParams.get("sessionToken");
    const since = searchParams.get("since"); // ISO timestamp for polling

    if (!sessionToken) {
      return Response.json({ error: "sessionToken required" }, { status: 400 });
    }

    const session = await sql`
      SELECT id FROM live_chat_sessions WHERE session_token = ${sessionToken} LIMIT 1
    `;

    if (session.length === 0) {
      return Response.json({ error: "Session not found" }, { status: 404 });
    }

    let messages;
    if (since) {
      messages = await sql`
        SELECT * FROM live_chat_messages
        WHERE session_id = ${session[0].id} AND created_at > ${since}
        ORDER BY created_at ASC
      `;
    } else {
      messages = await sql`
        SELECT * FROM live_chat_messages
        WHERE session_id = ${session[0].id}
        ORDER BY created_at ASC
      `;
    }

    // Mark agent messages as read when visitor polls
    await sql`
      UPDATE live_chat_messages
      SET is_read = true
      WHERE session_id = ${session[0].id} AND sender_type = 'agent' AND is_read = false
    `;

    return Response.json({ messages });
  } catch (error) {
    console.error("Live chat messages GET error:", error);
    return Response.json(
      { error: "Failed to fetch messages" },
      { status: 500 },
    );
  }
}

async function POST(request) {
  try {
    const body = await request.json();
    const { sessionToken, content, senderType = "visitor", senderName } = body;

    if (!sessionToken || !content) {
      return Response.json(
        { error: "sessionToken and content required" },
        { status: 400 },
      );
    }

    const session = await sql`
      SELECT id FROM live_chat_sessions WHERE session_token = ${sessionToken} LIMIT 1
    `;

    if (session.length === 0) {
      return Response.json({ error: "Session not found" }, { status: 404 });
    }

    const message = await sql`
      INSERT INTO live_chat_messages (session_id, sender_type, sender_name, content)
      VALUES (${session[0].id}, ${senderType}, ${senderName || null}, ${content})
      RETURNING *
    `;

    // Update session updated_at
    await sql`
      UPDATE live_chat_sessions SET updated_at = NOW() WHERE id = ${session[0].id}
    `;

    return Response.json({ message: message[0] });
  } catch (error) {
    console.error("Live chat messages POST error:", error);
    return Response.json({ error: "Failed to send message" }, { status: 500 });
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
