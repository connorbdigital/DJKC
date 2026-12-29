// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from '@/app/api/utils/sql';
import { auth } from '@/auth';

async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;

    const [file] = await sql`
      SELECT 
        f.*,
        u.name as uploaded_by_name,
        u.email as uploaded_by_email,
        p.name as project_name,
        t.name as team_name
      FROM files f
      LEFT JOIN auth_users u ON f.uploaded_by = u.id
      LEFT JOIN projects p ON f.project_id = p.id
      LEFT JOIN teams t ON f.team_id = t.id
      WHERE f.id = ${id} AND f.deleted_at IS NULL
    `;

    if (!file) {
      return Response.json({ error: 'File not found' }, { status: 404 });
    }

    // Check access permissions
    const hasAccess = await sql`
      SELECT 1 FROM files f
      WHERE f.id = ${id}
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
      return Response.json({ error: 'Access denied' }, { status: 403 });
    }

    // Get file comments
    const comments = await sql`
      SELECT 
        fc.*,
        u.name as user_name,
        u.email as user_email
      FROM file_comments fc
      LEFT JOIN auth_users u ON fc.user_id = u.id
      WHERE fc.file_id = ${id}
      ORDER BY fc.created_at ASC
    `;

    // Get file versions
    const versions = await sql`
      SELECT 
        fv.*,
        u.name as uploaded_by_name
      FROM file_versions fv
      LEFT JOIN auth_users u ON fv.uploaded_by = u.id
      WHERE fv.file_id = ${id}
      ORDER BY fv.version_number DESC
    `;

    // Get file shares
    const shares = await sql`
      SELECT 
        fs.*,
        u.name as shared_with_name,
        u.email as shared_with_email,
        ub.name as shared_by_name
      FROM file_shares fs
      LEFT JOIN auth_users u ON fs.shared_with = u.id
      LEFT JOIN auth_users ub ON fs.shared_by = ub.id
      WHERE fs.file_id = ${id}
      AND (fs.expires_at IS NULL OR fs.expires_at > NOW())
    `;

    return Response.json({
      file,
      comments,
      versions,
      shares
    });

  } catch (error) {
    console.error('Error fetching file details:', error);
    return Response.json({ error: 'Failed to fetch file details' }, { status: 500 });
  }
}

async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const body = await request.json();
    const { description, folder_path, is_public } = body;

    // Check if user owns the file or has edit permissions
    const [file] = await sql`
      SELECT f.*, 
        CASE 
          WHEN f.uploaded_by = ${session.user.id} THEN true
          WHEN EXISTS (
            SELECT 1 FROM file_shares fs 
            WHERE fs.file_id = f.id 
            AND fs.shared_with = ${session.user.id} 
            AND fs.permissions IN ('edit', 'admin')
          ) THEN true
          ELSE false
        END as can_edit
      FROM files f
      WHERE f.id = ${id} AND f.deleted_at IS NULL
    `;

    if (!file) {
      return Response.json({ error: 'File not found' }, { status: 404 });
    }

    if (!file.can_edit) {
      return Response.json({ error: 'Permission denied' }, { status: 403 });
    }

    // Update file
    const [updatedFile] = await sql`
      UPDATE files 
      SET 
        description = COALESCE(${description}, description),
        folder_path = COALESCE(${folder_path}, folder_path),
        is_public = COALESCE(${is_public}, is_public),
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    return Response.json(updatedFile);

  } catch (error) {
    console.error('Error updating file:', error);
    return Response.json({ error: 'Failed to update file' }, { status: 500 });
  }
}

async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;

    // Check if user owns the file
    const [file] = await sql`
      SELECT * FROM files 
      WHERE id = ${id} 
      AND uploaded_by = ${session.user.id} 
      AND deleted_at IS NULL
    `;

    if (!file) {
      return Response.json({ error: 'File not found or permission denied' }, { status: 404 });
    }

    // Soft delete the file
    await sql`
      UPDATE files 
      SET deleted_at = NOW(), updated_at = NOW()
      WHERE id = ${id}
    `;

    // Create notification
    if (file.project_id) {
      const projectMembers = await sql`
        SELECT DISTINCT tm.user_id
        FROM team_members tm
        JOIN projects p ON p.team_id = tm.team_id
        WHERE p.id = ${file.project_id} AND tm.user_id != ${session.user.id}
      `;

      for (const member of projectMembers) {
        await sql`
          INSERT INTO notifications (
            user_id,
            title,
            message,
            type,
            action_url,
            related_id
          ) VALUES (
            ${member.user_id},
            'File Deleted',
            ${`${session.user.name || session.user.email} deleted "${file.original_name}"`},
            'file',
            ${`/files?projectId=${file.project_id}`},
            ${file.id}
          )
        `;
      }
    }

    return Response.json({ message: 'File deleted successfully' });

  } catch (error) {
    console.error('Error deleting file:', error);
    return Response.json({ error: 'Failed to delete file' }, { status: 500 });
  }
}
const v1GET = adaptV1Route(GET, (params: { "id": string }) => params);
export { v1GET as GET };
const v1PATCH = adaptV1Route(PATCH, (params: { "id": string }) => params);
export { v1PATCH as PATCH };
const v1DELETE = adaptV1Route(DELETE, (params: { "id": string }) => params);
export { v1DELETE as DELETE };
