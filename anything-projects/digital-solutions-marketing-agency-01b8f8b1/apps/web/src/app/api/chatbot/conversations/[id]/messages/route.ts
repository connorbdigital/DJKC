// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function GET(request, { params }) {
  try {
    const conversationId = params.id;

    // Get messages for this conversation
    const messages = await sql`
      SELECT 
        m.id,
        m.content,
        m.message_type,
        m.attachment_url,
        m.created_at,
        m.is_system_message,
        m.sender_id,
        u.name as sender_name,
        u.email as sender_email
      FROM messages m
      LEFT JOIN auth_users u ON m.sender_id = u.id
      WHERE m.conversation_id = ${conversationId}
      ORDER BY m.created_at ASC
    `;

    // Format messages for frontend
    const formattedMessages = messages.map((msg) => ({
      id: msg.id,
      text: msg.content,
      isBot: msg.is_system_message || msg.sender_id === null,
      timestamp: new Date(msg.created_at),
      senderId: msg.sender_id,
      senderName: msg.sender_name,
      messageType: msg.message_type,
      attachmentUrl: msg.attachment_url,
    }));

    return Response.json({
      success: true,
      messages: formattedMessages,
    });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return Response.json(
      { success: false, error: "Failed to fetch messages" },
      { status: 500 },
    );
  }
}

async function POST(request, { params }) {
  try {
    const session = await auth();
    const conversationId = params.id;
    const body = await request.json();
    const {
      content,
      isBot = false,
      messageType = "text",
      attachmentUrl = null,
      email = null,
    } = body;

    if (!content?.trim()) {
      return Response.json(
        { success: false, error: "Message content required" },
        { status: 400 },
      );
    }

    // Save message to database
    const result = await sql`
      INSERT INTO messages (
        conversation_id, 
        sender_id, 
        content, 
        message_type, 
        attachment_url, 
        is_system_message,
        created_at
      )
      VALUES (
        ${conversationId}, 
        ${isBot ? null : session?.user?.id || null}, 
        ${content}, 
        ${messageType}, 
        ${attachmentUrl}, 
        ${isBot},
        NOW()
      )
      RETURNING id, content, created_at, is_system_message, sender_id
    `;

    const message = result[0];

    // If email is provided, update conversation title and save contact info
    if (email && !isBot) {
      await sql`
        UPDATE conversations 
        SET updated_at = NOW(),
            title = CASE 
              WHEN title = 'AI Chat Session' THEN CONCAT('Chat with ', ${email})
              ELSE title 
            END
        WHERE id = ${conversationId}
      `;

      // Store email as system message for admin tracking
      await sql`
        INSERT INTO messages (conversation_id, sender_id, content, message_type, created_at, is_system_message)
        VALUES (${conversationId}, NULL, ${`📧 Email captured: ${email}`}, 'system', NOW(), true)
      `;
    }

    // Update conversation updated_at timestamp
    await sql`
      UPDATE conversations 
      SET updated_at = NOW() 
      WHERE id = ${conversationId}
    `;

    return Response.json({
      success: true,
      message: {
        id: message.id,
        text: message.content,
        isBot: message.is_system_message || message.sender_id === null,
        timestamp: new Date(message.created_at),
        senderId: message.sender_id,
      },
    });
  } catch (error) {
    console.error("Error saving message:", error);
    return Response.json(
      { success: false, error: "Failed to save message" },
      { status: 500 },
    );
  }
}

const v1GET = adaptV1Route(GET, (params: { "id": string }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: { "id": string }) => params);
export { v1POST as POST };
