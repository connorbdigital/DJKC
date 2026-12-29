// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from '@/app/api/utils/sql';
import { auth } from '@/auth';

async function POST(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: fileId } = params;
    const body = await request.json();
    const { comment, comment_type = 'comment' } = body;

    if (!comment) {
      return Response.json({ error: 'Comment is required' }, { status: 400 });
    }

    // Check if user has access to the file
    const hasAccess = await sql`
      SELECT f.*, p.name as project_name FROM files f
      LEFT JOIN projects p ON f.project_id = p.id
      WHERE f.id = ${fileId} AND f.deleted_at IS NULL
      AND (
        f.uploaded_by = ${session.user.id}
        OR f.is_public = true
        OR EXISTS (
          SELECT 1 FROM file_shares fs 
          WHERE fs.file_id = f.id AND fs.shared_with = ${session.user.id}
        )
        OR EXISTS (
          SELECT 1 FROM team_members tm 
          WHERE tm.team_id = f.team_id AND tm.user_id = ${session.user.id}
        )
        OR EXISTS (
          SELECT 1 FROM projects p
          LEFT JOIN team_members tm ON p.team_id = tm.team_id
          WHERE p.id = f.project_id 
          AND (p.created_by = ${session.user.id} OR tm.user_id = ${session.user.id})
        )
      )
    `;

    if (hasAccess.length === 0) {
      return Response.json({ error: 'File not found or access denied' }, { status: 404 });
    }

    const [file] = hasAccess;

    // Add comment
    const [newComment] = await sql`
      INSERT INTO file_comments (
        file_id,
        user_id,
        comment,
        comment_type
      ) VALUES (
        ${fileId},
        ${session.user.id},
        ${comment},
        ${comment_type}
      )
      RETURNING *
    `;

    // Get comment with user details
    const [commentWithUser] = await sql`
      SELECT 
        fc.*,
        u.name as user_name,
        u.email as user_email
      FROM file_comments fc
      LEFT JOIN auth_users u ON fc.user_id = u.id
      WHERE fc.id = ${newComment.id}
    `;

    // Create notifications for relevant users
    const notificationMessage = comment_type === 'approval' 
      ? `${session.user.name || session.user.email} approved "${file.original_name}"`
      : comment_type === 'rejection'
      ? `${session.user.name || session.user.email} requested changes to "${file.original_name}"`
      : `${session.user.name || session.user.email} commented on "${file.original_name}"`;

    // Notify file owner if not the commenter
    if (file.uploaded_by !== session.user.id) {
      await sql`
        INSERT INTO notifications (
          user_id,
          title,
          message,
          type,
          priority,
          action_url,
          related_id
        ) VALUES (
          ${file.uploaded_by},
          'File Comment',
          ${notificationMessage},
          'file',
          ${comment_type === 'approval' || comment_type === 'rejection' ? 'high' : 'normal'},
          ${`/files/${fileId}`},
          ${newComment.id}
        )
      `;
    }

    // Notify project team members for approvals/rejections
    if ((comment_type === 'approval' || comment_type === 'rejection') && file.project_id) {
      const projectMembers = await sql`
        SELECT DISTINCT tm.user_id
        FROM team_members tm
        JOIN projects p ON p.team_id = tm.team_id
        WHERE p.id = ${file.project_id} 
        AND tm.user_id != ${session.user.id}
        AND tm.user_id != ${file.uploaded_by}
      `;

      for (const member of projectMembers) {
        await sql`
          INSERT INTO notifications (
            user_id,
            title,
            message,
            type,
            priority,
            action_url,
            related_id
          ) VALUES (
            ${member.user_id},
            ${comment_type === 'approval' ? 'File Approved' : 'File Changes Requested'},
            ${notificationMessage},
            'file',
            'high',
            ${`/files/${fileId}`},
            ${newComment.id}
          )
        `;
      }
    }

    return Response.json(commentWithUser, { status: 201 });

  } catch (error) {
    console.error('Error adding comment:', error);
    return Response.json({ error: 'Failed to add comment' }, { status: 500 });
  }
}

async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: fileId } = params;

    // Check if user has access to the file
    const hasAccess = await sql`
      SELECT 1 FROM files f
      WHERE f.id = ${fileId} AND f.deleted_at IS NULL
      AND (
        f.uploaded_by = ${session.user.id}
        OR f.is_public = true
        OR EXISTS (
          SELECT 1 FROM file_shares fs 
          WHERE fs.file_id = f.id AND fs.shared_with = ${session.user.id}
        )
        OR EXISTS (
          SELECT 1 FROM team_members tm 
          WHERE tm.team_id = f.team_id AND tm.user_id = ${session.user.id}
        )
        OR EXISTS (
          SELECT 1 FROM projects p
          LEFT JOIN team_members tm ON p.team_id = tm.team_id
          WHERE p.id = f.project_id 
          AND (p.created_by = ${session.user.id} OR tm.user_id = ${session.user.id})
        )
      )
    `;

    if (hasAccess.length === 0) {
      return Response.json({ error: 'File not found or access denied' }, { status: 404 });
    }

    // Get comments
    const comments = await sql`
      SELECT 
        fc.*,
        u.name as user_name,
        u.email as user_email
      FROM file_comments fc
      LEFT JOIN auth_users u ON fc.user_id = u.id
      WHERE fc.file_id = ${fileId}
      ORDER BY fc.created_at ASC
    `;

    return Response.json(comments);

  } catch (error) {
    console.error('Error fetching comments:', error);
    return Response.json({ error: 'Failed to fetch comments' }, { status: 500 });
  }
}
const v1POST = adaptV1Route(POST, (params: { "id": string }) => params);
export { v1POST as POST };
const v1GET = adaptV1Route(GET, (params: { "id": string }) => params);
export { v1GET as GET };
