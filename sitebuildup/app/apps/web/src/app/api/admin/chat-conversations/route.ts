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
      return Response.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Get all conversations with message counts and last message info
    const conversations = await sql`
      SELECT 
        c.id,
        c.title,
        c.created_at,
        c.updated_at,
        COUNT(m.id) as message_count,
        COUNT(CASE WHEN m.is_system_message = false THEN 1 END) as user_message_count,
        COUNT(CASE WHEN m.is_system_message = true THEN 1 END) as bot_message_count,
        MAX(CASE 
          WHEN m.content LIKE '📧 Email captured:%' 
          THEN TRIM(SUBSTRING(m.content FROM 19))
          ELSE NULL 
        END) as captured_email,
        MAX(CASE WHEN m.is_system_message = false THEN m.created_at END) as last_user_message_at,
        MAX(CASE WHEN m.is_system_message = false THEN m.content END) as last_user_message
      FROM conversations c
      LEFT JOIN messages m ON c.id = m.conversation_id
      GROUP BY c.id, c.title, c.created_at, c.updated_at
      ORDER BY c.updated_at DESC
      LIMIT 100
    `;

    // Format the data
    const formattedConversations = conversations.map(conv => ({
      id: conv.id,
      title: conv.title,
      createdAt: conv.created_at,
      updatedAt: conv.updated_at,
      messageCount: parseInt(conv.message_count) || 0,
      userMessageCount: parseInt(conv.user_message_count) || 0,
      botMessageCount: parseInt(conv.bot_message_count) || 0,
      capturedEmail: conv.captured_email,
      lastUserMessageAt: conv.last_user_message_at,
      lastUserMessage: conv.last_user_message,
      hasEmail: !!conv.captured_email
    }));

    // Get summary stats
    const stats = await sql`
      SELECT 
        COUNT(DISTINCT c.id) as total_conversations,
        COUNT(DISTINCT CASE 
          WHEN m.content LIKE '📧 Email captured:%' 
          THEN c.id 
        END) as conversations_with_email,
        COUNT(m.id) as total_messages,
        COUNT(CASE WHEN m.created_at > NOW() - INTERVAL '24 hours' THEN 1 END) as messages_today,
        COUNT(CASE WHEN c.created_at > NOW() - INTERVAL '24 hours' THEN 1 END) as conversations_today
      FROM conversations c
      LEFT JOIN messages m ON c.id = m.conversation_id
    `;

    return Response.json({
      success: true,
      conversations: formattedConversations,
      stats: stats[0] || {
        total_conversations: 0,
        conversations_with_email: 0,
        total_messages: 0,
        messages_today: 0,
        conversations_today: 0
      }
    });

  } catch (error) {
    console.error('Error fetching chat conversations:', error);
    return Response.json(
      { success: false, error: 'Failed to fetch conversations' },
      { status: 500 }
    );
  }
}
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
