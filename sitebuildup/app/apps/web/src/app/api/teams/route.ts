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

    const userId = session.user.id;
    
    // Get all teams where user is a member or owner
    const teams = await sql`
      SELECT DISTINCT 
        t.id, 
        t.name, 
        t.description, 
        t.plan_type, 
        t.max_members,
        t.owner_id,
        t.created_at,
        u.name as owner_name,
        u.email as owner_email,
        tm.role as user_role,
        (SELECT COUNT(*) FROM team_members WHERE team_id = t.id) as member_count,
        (SELECT COUNT(*) FROM projects WHERE team_id = t.id AND status = 'active') as active_projects
      FROM teams t
      LEFT JOIN auth_users u ON t.owner_id = u.id
      LEFT JOIN team_members tm ON t.id = tm.team_id AND tm.user_id = ${userId}
      WHERE t.owner_id = ${userId} OR tm.user_id = ${userId}
      ORDER BY t.created_at DESC
    `;

    return Response.json({ success: true, teams });
  } catch (error) {
    console.error("Error fetching teams:", error);
    return Response.json({ error: "Failed to fetch teams" }, { status: 500 });
  }
}

async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, description, plan_type = 'starter' } = await request.json();
    
    if (!name) {
      return Response.json({ error: "Team name is required" }, { status: 400 });
    }

    const maxMembers = {
      'starter': 5,
      'professional': 15,
      'enterprise': 50
    }[plan_type] || 5;

    const result = await sql`
      INSERT INTO teams (name, description, plan_type, max_members, owner_id)
      VALUES (${name}, ${description}, ${plan_type}, ${maxMembers}, ${session.user.id})
      RETURNING id, name, description, plan_type, max_members, created_at
    `;

    // Add activity log
    await sql`
      INSERT INTO team_activity (team_id, user_id, activity_type, description)
      VALUES (${result[0].id}, ${session.user.id}, 'team_created', 'Team was created')
    `;

    return Response.json({ success: true, team: result[0] });
  } catch (error) {
    console.error("Error creating team:", error);
    return Response.json({ error: "Failed to create team" }, { status: 500 });
  }
}
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: {  }) => params);
export { v1POST as POST };
