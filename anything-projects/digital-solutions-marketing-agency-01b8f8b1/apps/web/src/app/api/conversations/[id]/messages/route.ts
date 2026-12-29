// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: conversationId } = params;
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Check if user is participant in this conversation
    const [participant] = await sql`
      SELECT id FROM conversation_participants 
      WHERE conversation_id = ${conversationId} AND user_id = ${session.user.id}
    `;

    if (!participant) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get messages with sender information
    const messages = await sql`
      SELECT 
        m.id,
        m.conversation_id,
        m.content,
        m.message_type,
        m.attachment_url,
        m.created_at,
        m.edited_at,
        m.is_system_message,
        m.sender_id,
        u.name as sender_name,
        u.email as sender_email,
        u.image as sender_image,
        (
          SELECT COUNT(*) > 0 
          FROM message_read_receipts 
          WHERE message_id = m.id AND user_id = ${session.user.id}
        ) as is_read
      FROM messages m
      LEFT JOIN auth_users u ON m.sender_id = u.id
      WHERE m.conversation_id = ${conversationId}
      ORDER BY m.created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    // Mark messages as read
    if (messages.length > 0) {
      const messageIds = messages.map(m => m.id);
      await sql`
        INSERT INTO message_read_receipts (message_id, user_id)
        SELECT unnest(${messageIds}::int[]), ${session.user.id}
        ON CONFLICT (message_id, user_id) DO NOTHING
      `;
    }

    return Response.json(messages.reverse()); // Return in chronological order
  } catch (error) {
    console.error('Error fetching messages:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function POST(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: conversationId } = params;
    const { content, message_type = 'text', attachment_url } = await request.json();

    if (!content?.trim() && !attachment_url) {
      return Response.json({ error: "Content or attachment is required" }, { status: 400 });
    }

    // Check if user is participant in this conversation
    const [participant] = await sql`
      SELECT id FROM conversation_participants 
      WHERE conversation_id = ${conversationId} AND user_id = ${session.user.id}
    `;

    if (!participant) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    // Create message and update conversation timestamp
    const result = await sql.transaction([
      sql`
        INSERT INTO messages (conversation_id, sender_id, content, message_type, attachment_url)
        VALUES (${conversationId}, ${session.user.id}, ${content}, ${message_type}, ${attachment_url})
        RETURNING id, conversation_id, content, message_type, attachment_url, created_at, edited_at, is_system_message, sender_id
      `,
      sql`
        UPDATE conversations 
        SET updated_at = NOW() 
        WHERE id = ${conversationId}
      `
    ]);

    const message = result[0][0];

    // Add sender information
    const [sender] = await sql`
      SELECT name, email, image FROM auth_users WHERE id = ${session.user.id}
    `;

    const messageWithSender = {
      ...message,
      sender_name: sender.name,
      sender_email: sender.email,
      sender_image: sender.image,
      is_read: true // Always read for sender
    };

    return Response.json(messageWithSender, { status: 201 });
  } catch (error) {
    console.error('Error sending message:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
const v1GET = adaptV1Route(GET, (params: { "id": string }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: { "id": string }) => params);
export { v1POST as POST };
