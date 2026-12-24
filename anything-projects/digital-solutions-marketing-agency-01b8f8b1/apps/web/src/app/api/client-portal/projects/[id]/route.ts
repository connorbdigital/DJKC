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

    const userId = session.user.id;
    const projectId = params.id;

    if (!projectId) {
      return Response.json({ error: 'Project ID required' }, { status: 400 });
    }

    // Get the specific project with access check
    const [projects] = await sql`
      SELECT DISTINCT p.*, 
             t.name as team_name,
             creator.name as created_by_name
      FROM projects p
      LEFT JOIN teams t ON p.team_id = t.id
      LEFT JOIN team_members tm ON t.id = tm.team_id
      LEFT JOIN auth_users creator ON p.created_by = creator.id
      WHERE p.id = ${projectId}
        AND (p.created_by = ${userId} OR tm.user_id = ${userId})
    `;

    if (projects.length === 0) {
      return Response.json({ error: 'Project not found or access denied' }, { status: 404 });
    }

    const project = projects[0];

    // Get tasks for this project
    const tasks = await sql`
      SELECT t.*, 
             assigned_user.name as assigned_to_name
      FROM tasks t
      LEFT JOIN auth_users assigned_user ON t.assigned_to = assigned_user.id
      WHERE t.project_id = ${projectId}
      ORDER BY t.created_at DESC
    `;

    // Get activity for this project (team activity)
    const activity = await sql`
      SELECT ta.*, 
             u.name as user_name
      FROM team_activity ta
      LEFT JOIN auth_users u ON ta.user_id = u.id
      WHERE ta.team_id = ${project.team_id}
      ORDER BY ta.created_at DESC
      LIMIT 20
    `;

    return Response.json({
      project,
      tasks,
      activity,
      success: true
    });

  } catch (error) {
    console.error('Error fetching project details:', error);
    return Response.json(
      { error: 'Failed to fetch project details' },
      { status: 500 }
    );
  }
}
const v1GET = adaptV1Route(GET, (params: { "id": string }) => params);
export { v1GET as GET };
