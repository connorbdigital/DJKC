// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const teamId = searchParams.get('team_id');
    const status = searchParams.get('status');
    const userId = session.user.id;

    let whereConditions = [];
    let values = [userId, userId];
    let paramIndex = 3;

    // Base query to get projects from teams user has access to
    let baseWhere = `
      WHERE (t.owner_id = $1 OR tm.user_id = $2)
    `;

    if (teamId) {
      baseWhere += ` AND p.team_id = $${paramIndex}`;
      values.push(teamId);
      paramIndex++;
    }

    if (status) {
      baseWhere += ` AND p.status = $${paramIndex}`;
      values.push(status);
      paramIndex++;
    }

    const projects = await sql(`
      SELECT DISTINCT
        p.id,
        p.name,
        p.description,
        p.status,
        p.priority,
        p.start_date,
        p.end_date,
        p.budget,
        p.created_at,
        p.updated_at,
        t.id as team_id,
        t.name as team_name,
        u.name as created_by_name,
        (SELECT COUNT(*) FROM tasks WHERE project_id = p.id) as total_tasks,
        (SELECT COUNT(*) FROM tasks WHERE project_id = p.id AND status = 'completed') as completed_tasks
      FROM projects p
      JOIN teams t ON p.team_id = t.id
      LEFT JOIN team_members tm ON t.id = tm.team_id
      LEFT JOIN auth_users u ON p.created_by = u.id
      ${baseWhere}
      ORDER BY p.updated_at DESC
    `, values);

    return Response.json({ success: true, projects });
  } catch (error) {
    console.error("Error fetching projects:", error);
    return Response.json({ error: "Failed to fetch projects" }, { status: 500 });
  }
}

async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { team_id, name, description, priority = 'medium', start_date, end_date, budget } = await request.json();

    if (!team_id || !name) {
      return Response.json({ error: "Team ID and project name are required" }, { status: 400 });
    }

    // Check if user has access to create projects in this team
    const teamAccess = await sql`
      SELECT t.id 
      FROM teams t
      LEFT JOIN team_members tm ON t.id = tm.team_id AND tm.user_id = ${session.user.id}
      WHERE t.id = ${team_id} AND (t.owner_id = ${session.user.id} OR tm.user_id = ${session.user.id})
    `;

    if (teamAccess.length === 0) {
      return Response.json({ error: "Access denied" }, { status: 403 });
    }

    const result = await sql`
      INSERT INTO projects (team_id, name, description, priority, start_date, end_date, budget, created_by)
      VALUES (${team_id}, ${name}, ${description}, ${priority}, ${start_date}, ${end_date}, ${budget}, ${session.user.id})
      RETURNING id, name, description, status, priority, start_date, end_date, budget, created_at
    `;

    // Add activity log
    await sql`
      INSERT INTO team_activity (team_id, user_id, activity_type, description, metadata)
      VALUES (${team_id}, ${session.user.id}, 'project_created', 'Created new project: ${name}', ${JSON.stringify({ project_id: result[0].id })})
    `;

    return Response.json({ success: true, project: result[0] });
  } catch (error) {
    console.error("Error creating project:", error);
    return Response.json({ error: "Failed to create project" }, { status: 500 });
  }
}
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
