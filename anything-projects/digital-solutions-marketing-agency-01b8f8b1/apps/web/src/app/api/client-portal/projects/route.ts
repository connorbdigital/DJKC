// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from '@/app/api/utils/sql';
import { auth } from '@/auth';

async function GET(request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;

    // Get projects where user is either the creator or a team member
    const [projects, tasks] = await sql.transaction([
      sql`
        SELECT DISTINCT p.*, 
               t.name as team_name,
               creator.name as created_by_name
        FROM projects p
        LEFT JOIN teams t ON p.team_id = t.id
        LEFT JOIN team_members tm ON t.id = tm.team_id
        LEFT JOIN auth_users creator ON p.created_by = creator.id
        WHERE p.created_by = ${userId} 
           OR tm.user_id = ${userId}
        ORDER BY p.created_at DESC
      `,
      sql`
        SELECT t.*, 
               assigned_user.name as assigned_to_name,
               p.id as project_id
        FROM tasks t
        LEFT JOIN auth_users assigned_user ON t.assigned_to = assigned_user.id
        LEFT JOIN projects p ON t.project_id = p.id
        LEFT JOIN teams team ON p.team_id = team.id
        LEFT JOIN team_members tm ON team.id = tm.team_id
        WHERE p.created_by = ${userId} 
           OR tm.user_id = ${userId}
        ORDER BY t.created_at DESC
      `
    ]);

    // Group tasks by project
    const projectsWithTasks = projects.map(project => ({
      ...project,
      tasks: tasks.filter(task => task.project_id === project.id)
    }));

    return Response.json({
      projects: projectsWithTasks,
      success: true
    });

  } catch (error) {
    console.error('Error fetching client projects:', error);
    return Response.json(
      { error: 'Failed to fetch client projects' },
      { status: 500 }
    );
  }
}
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
