// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function POST(request) {
  try {
    const session = await auth();
    const body = await request.json();
    const { title = "AI Chat Session", projectId = null } = body;

    // Create conversation
    const result = await sql`
      INSERT INTO conversations (title, created_by, project_id, created_at, updated_at)
      VALUES (${title}, ${session?.user?.id || null}, ${projectId}, NOW(), NOW())
      RETURNING id, title, created_at
    `;

    const conversation = result[0];

    // Add user as participant if authenticated
    if (session?.user?.id) {
      await sql`
        INSERT INTO conversation_participants (conversation_id, user_id, role, joined_at)
        VALUES (${conversation.id}, ${session.user.id}, 'participant', NOW())
      `;
    }

    return Response.json({
      success: true,
      conversation: {
        id: conversation.id,
        title: conversation.title,
        createdAt: conversation.created_at
      }
    });

  } catch (error) {
    console.error('Error creating conversation:', error);
    return Response.json(
      { success: false, error: 'Failed to create conversation' },
      { status: 500 }
    );
  }
}

async function GET(request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return Response.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Get user's conversations
    const conversations = await sql`
      SELECT 
        c.id,
        c.title,
        c.created_at,
        c.updated_at,
        COUNT(m.id) as message_count
      FROM conversations c
      LEFT JOIN conversation_participants cp ON c.id = cp.conversation_id
      LEFT JOIN messages m ON c.id = m.conversation_id
      WHERE cp.user_id = ${session.user.id}
      GROUP BY c.id, c.title, c.created_at, c.updated_at
      ORDER BY c.updated_at DESC
      LIMIT 20
    `;

    return Response.json({
      success: true,
      conversations
    });

  } catch (error) {
    console.error('Error fetching conversations:', error);
    return Response.json(
      { success: false, error: 'Failed to fetch conversations' },
      { status: 500 }
    );
  }
}
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
