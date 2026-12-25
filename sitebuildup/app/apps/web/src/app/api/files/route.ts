// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from '@/app/api/utils/sql';
import { auth } from '@/auth';
import { upload } from '@/app/api/utils/upload';

async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const teamId = searchParams.get('teamId');
    const folder = searchParams.get('folder') || '/';
    const fileType = searchParams.get('fileType');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        f.*,
        u.name as uploaded_by_name,
        u.email as uploaded_by_email,
        p.name as project_name,
        t.name as team_name,
        COALESCE(
          (SELECT COUNT(*) FROM file_comments fc WHERE fc.file_id = f.id),
          0
        ) as comment_count,
        COALESCE(
          (SELECT COUNT(*) FROM file_versions fv WHERE fv.file_id = f.id),
          1
        ) as version_count
      FROM files f
      LEFT JOIN auth_users u ON f.uploaded_by = u.id
      LEFT JOIN projects p ON f.project_id = p.id
      LEFT JOIN teams t ON f.team_id = t.id
      WHERE f.deleted_at IS NULL
    `;
    
    const params = [];
    let paramCount = 0;

    // Check if user has access to the files
    if (projectId) {
      paramCount++;
      query += ` AND f.project_id = $${paramCount}`;
      params.push(projectId);
      
      // Verify user has access to this project
      const projectAccess = await sql`
        SELECT p.id FROM projects p
        LEFT JOIN team_members tm ON p.team_id = tm.team_id
        WHERE p.id = ${projectId} 
        AND (p.created_by = ${session.user.id} OR tm.user_id = ${session.user.id})
      `;
      
      if (projectAccess.length === 0) {
        return Response.json({ error: 'Access denied to this project' }, { status: 403 });
      }
    } else if (teamId) {
      paramCount++;
      query += ` AND f.team_id = $${paramCount}`;
      params.push(teamId);
      
      // Verify user is a member of this team
      const teamAccess = await sql`
        SELECT tm.id FROM team_members tm
        WHERE tm.team_id = ${teamId} AND tm.user_id = ${session.user.id}
      `;
      
      if (teamAccess.length === 0) {
        return Response.json({ error: 'Access denied to this team' }, { status: 403 });
      }
    } else {
      // If no specific project/team, show files user has access to
      query += ` AND (
        f.uploaded_by = $${++paramCount}
        OR f.is_public = true
        OR EXISTS (
          SELECT 1 FROM file_shares fs 
          WHERE fs.file_id = f.id AND fs.shared_with = $${paramCount}
        )
        OR EXISTS (
          SELECT 1 FROM team_members tm 
          WHERE tm.team_id = f.team_id AND tm.user_id = $${paramCount}
        )
      )`;
      params.push(session.user.id);
    }

    if (folder) {
      paramCount++;
      query += ` AND f.folder_path = $${paramCount}`;
      params.push(folder);
    }

    if (fileType && fileType !== 'all') {
      paramCount++;
      query += ` AND f.file_type = $${paramCount}`;
      params.push(fileType);
    }

    if (search) {
      paramCount++;
      query += ` AND (
        LOWER(f.original_name) LIKE LOWER($${paramCount})
        OR LOWER(f.description) LIKE LOWER($${paramCount})
      )`;
      params.push(`%${search}%`);
    }

    // Get total count for pagination
    const countQuery = query.replace(
      /SELECT[\s\S]*?FROM/,
      'SELECT COUNT(*) as total FROM'
    );
    const [{ total }] = await sql(countQuery, params);

    // Add ordering and pagination
    query += ` ORDER BY f.created_at DESC LIMIT $${++paramCount} OFFSET $${++paramCount}`;
    params.push(limit, offset);

    const files = await sql(query, params);

    return Response.json({
      files,
      pagination: {
        page,
        limit,
        total: parseInt(total),
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching files:', error);
    return Response.json({ error: 'Failed to fetch files' }, { status: 500 });
  }
}

async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file');
    const projectId = formData.get('projectId');
    const teamId = formData.get('teamId');
    const description = formData.get('description') || '';
    const folderPath = formData.get('folderPath') || '/';
    const isPublic = formData.get('isPublic') === 'true';

    if (!file) {
      return Response.json({ error: 'No file provided' }, { status: 400 });
    }

    // Verify access to project/team
    if (projectId) {
      const projectAccess = await sql`
        SELECT p.id FROM projects p
        LEFT JOIN team_members tm ON p.team_id = tm.team_id
        WHERE p.id = ${projectId} 
        AND (p.created_by = ${session.user.id} OR tm.user_id = ${session.user.id})
      `;
      
      if (projectAccess.length === 0) {
        return Response.json({ error: 'Access denied to this project' }, { status: 403 });
      }
    } else if (teamId) {
      const teamAccess = await sql`
        SELECT tm.id FROM team_members tm
        WHERE tm.team_id = ${teamId} AND tm.user_id = ${session.user.id}
      `;
      
      if (teamAccess.length === 0) {
        return Response.json({ error: 'Access denied to this team' }, { status: 403 });
      }
    }

    // Convert file to buffer for upload
    const buffer = await file.arrayBuffer();
    const uploadResult = await upload({
      buffer: Buffer.from(buffer),
      originalName: file.name,
      mimeType: file.type
    });

    if (uploadResult.error) {
      return Response.json({ error: uploadResult.error }, { status: 500 });
    }

    // Determine file type based on mime type
    let fileType = 'document';
    if (file.type.startsWith('image/')) fileType = 'image';
    else if (file.type.startsWith('video/')) fileType = 'video';
    else if (file.type.startsWith('audio/')) fileType = 'audio';
    else if (file.type.includes('pdf')) fileType = 'pdf';

    // Generate unique stored name
    const timestamp = Date.now();
    const storedName = `${timestamp}_${file.name}`;

    // Save file record to database
    const [newFile] = await sql`
      INSERT INTO files (
        project_id,
        team_id,
        uploaded_by,
        original_name,
        stored_name,
        file_url,
        file_size,
        mime_type,
        file_type,
        description,
        folder_path,
        is_public
      ) VALUES (
        ${projectId || null},
        ${teamId || null},
        ${session.user.id},
        ${file.name},
        ${storedName},
        ${uploadResult.url},
        ${file.size},
        ${file.type},
        ${fileType},
        ${description},
        ${folderPath},
        ${isPublic}
      )
      RETURNING *
    `;

    // Create notification for file upload
    if (projectId) {
      // Notify project team members
      const projectMembers = await sql`
        SELECT DISTINCT tm.user_id
        FROM team_members tm
        JOIN projects p ON p.team_id = tm.team_id
        WHERE p.id = ${projectId} AND tm.user_id != ${session.user.id}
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
            'New File Uploaded',
            ${`${session.user.name || session.user.email} uploaded "${file.name}" to the project`},
            'file',
            ${`/files?projectId=${projectId}`},
            ${newFile.id}
          )
        `;
      }
    }

    return Response.json(newFile, { status: 201 });

  } catch (error) {
    console.error('Error uploading file:', error);
    return Response.json({ error: 'Failed to upload file' }, { status: 500 });
  }
}
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
