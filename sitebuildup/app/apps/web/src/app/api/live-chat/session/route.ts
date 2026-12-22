// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { randomBytes } from "crypto";

async function POST(request) {
  try {
    const body = await request.json();
    const { sessionToken, visitorName, visitorEmail, pageUrl } = body;

    // If token provided, return existing session
    if (sessionToken) {
      const existing = await sql`
        SELECT lcs.*, 
          (SELECT COUNT(*) FROM live_chat_messages lcm WHERE lcm.session_id = lcs.id AND lcm.is_read = false AND lcm.sender_type = 'agent') as unread_agent_count
        FROM live_chat_sessions lcs
        WHERE session_token = ${sessionToken}
        LIMIT 1
      `;
      if (existing.length > 0) {
        return Response.json({ session: existing[0] });
      }
    }

    // Create new session
    const token = randomBytes(32).toString("hex");
    const session = await sql`
      INSERT INTO live_chat_sessions (session_token, visitor_name, visitor_email, page_url)
      VALUES (${token}, ${visitorName || null}, ${visitorEmail || null}, ${pageUrl || null})
      RETURNING *
    `;

    // Add system greeting message
    await sql`
      INSERT INTO live_chat_messages (session_id, sender_type, sender_name, content)
      VALUES (
        ${session[0].id},
        'agent',
        'SiteBuildUp Team',
        'Hi! 👋 Welcome to SiteBuildUp. We typically reply within a few minutes during business hours (Mon–Fri, 9am–6pm UK time). How can we help you today?'
      )
    `;

    return Response.json({ session: session[0] });
  } catch (error) {
    console.error("Live chat session error:", error);
    return Response.json(
      { error: "Failed to create session" },
      { status: 500 },
    );
  }
}

const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
