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

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("project_id");

    let query = `
      SELECT DISTINCT 
        c.id,
        c.title,
        c.project_id,
        c.created_at,
        c.updated_at,
        p.name as project_name,
        (
          SELECT content 
          FROM messages 
          WHERE conversation_id = c.id 
          ORDER BY created_at DESC 
          LIMIT 1
        ) as last_message,
        (
          SELECT created_at 
          FROM messages 
          WHERE conversation_id = c.id 
          ORDER BY created_at DESC 
          LIMIT 1
        ) as last_message_at,
        (
          SELECT COUNT(*) 
          FROM messages m
          LEFT JOIN message_read_receipts mrr ON m.id = mrr.message_id AND mrr.user_id = $1
          WHERE m.conversation_id = c.id 
          AND m.sender_id != $1 
          AND mrr.id IS NULL
        ) as unread_count
      FROM conversations c
      INNER JOIN conversation_participants cp ON c.id = cp.conversation_id
      LEFT JOIN projects p ON c.project_id = p.id
      WHERE cp.user_id = $1
    `;

    const params = [session.user.id];

    if (projectId) {
      query += ` AND c.project_id = $2`;
      params.push(projectId);
    }

    query += ` ORDER BY c.updated_at DESC`;

    const conversations = await sql(query, params);

    return Response.json(conversations);
  } catch (error) {
    console.error("Error fetching conversations:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, project_id, participant_ids = [] } = await request.json();

    if (!title) {
      return Response.json({ error: "Title is required" }, { status: 400 });
    }

    // Validate project_id if provided
    let validatedProjectId = null;
    if (project_id) {
      const [project] = await sql`
        SELECT id FROM projects WHERE id = ${project_id}
      `;
      if (!project) {
        return Response.json({ error: "Invalid project_id" }, { status: 400 });
      }
      validatedProjectId = project_id;
    }

    const result = await sql.transaction([
      // Create conversation
      sql`
        INSERT INTO conversations (title, project_id, created_by)
        VALUES (${title}, ${validatedProjectId}, ${session.user.id})
        RETURNING id, title, project_id, created_at, updated_at
      `,
      // Add creator as participant
      sql`
        INSERT INTO conversation_participants (conversation_id, user_id, role)
        VALUES ((SELECT id FROM conversations WHERE created_by = ${session.user.id} ORDER BY created_at DESC LIMIT 1), ${session.user.id}, 'admin')
      `,
    ]);

    const conversation = result[0][0];

    // Add additional participants if provided
    if (participant_ids.length > 0) {
      const participantQueries = participant_ids.map(
        (userId) =>
          sql`
          INSERT INTO conversation_participants (conversation_id, user_id)
          VALUES (${conversation.id}, ${userId})
          ON CONFLICT (conversation_id, user_id) DO NOTHING
        `,
      );
      await sql.transaction(participantQueries);
    }

    // Create welcome system message
    await sql`
      INSERT INTO messages (conversation_id, sender_id, content, message_type, is_system_message)
      VALUES (${conversation.id}, ${session.user.id}, 'Conversation started', 'system', true)
    `;

    return Response.json(conversation, { status: 201 });
  } catch (error) {
    console.error("Error creating conversation:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
