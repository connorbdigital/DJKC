// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const teamId = params.id;

    // Check if user has access to this team
    const teamAccess = await sql`
      SELECT t.id, tm.role 
      FROM teams t
      LEFT JOIN team_members tm ON t.id = tm.team_id AND tm.user_id = ${session.user.id}
      WHERE t.id = ${teamId} AND (t.owner_id = ${session.user.id} OR tm.user_id = ${session.user.id})
    `;

    if (teamAccess.length === 0) {
      return Response.json({ error: "Access denied" }, { status: 403 });
    }

    // Get team members
    const members = await sql`
      SELECT 
        tm.id,
        tm.role,
        tm.joined_at,
        u.id as user_id,
        u.name,
        u.email,
        u.image,
        CASE WHEN t.owner_id = u.id THEN true ELSE false END as is_owner
      FROM team_members tm
      JOIN auth_users u ON tm.user_id = u.id
      JOIN teams t ON tm.team_id = t.id
      WHERE tm.team_id = ${teamId}
      UNION
      SELECT 
        NULL as id,
        'owner' as role,
        t.created_at as joined_at,
        u.id as user_id,
        u.name,
        u.email,
        u.image,
        true as is_owner
      FROM teams t
      JOIN auth_users u ON t.owner_id = u.id
      WHERE t.id = ${teamId}
      ORDER BY is_owner DESC, joined_at ASC
    `;

    return Response.json({ success: true, members });
  } catch (error) {
    console.error("Error fetching team members:", error);
    return Response.json({ error: "Failed to fetch team members" }, { status: 500 });
  }
}

async function POST(request, { params }) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const teamId = params.id;
    const { email, role = 'member' } = await request.json();

    if (!email) {
      return Response.json({ error: "Email is required" }, { status: 400 });
    }

    // Check if user is team owner or admin
    const team = await sql`
      SELECT * FROM teams WHERE id = ${teamId} AND owner_id = ${session.user.id}
    `;

    if (team.length === 0) {
      return Response.json({ error: "Only team owners can invite members" }, { status: 403 });
    }

    // Check if team has reached member limit
    const memberCount = await sql`
      SELECT COUNT(*) as count FROM team_members WHERE team_id = ${teamId}
    `;

    if (parseInt(memberCount[0].count) >= team[0].max_members) {
      return Response.json({ error: "Team has reached maximum member limit" }, { status: 400 });
    }

    // Check if user is already a member
    const existingMember = await sql`
      SELECT tm.id FROM team_members tm
      JOIN auth_users u ON tm.user_id = u.id
      WHERE tm.team_id = ${teamId} AND u.email = ${email}
    `;

    if (existingMember.length > 0) {
      return Response.json({ error: "User is already a team member" }, { status: 400 });
    }

    // Generate invitation token
    const token = crypto.randomUUID();

    // Create invitation
    const invitation = await sql`
      INSERT INTO team_invitations (team_id, email, role, invited_by, token)
      VALUES (${teamId}, ${email}, ${role}, ${session.user.id}, ${token})
      RETURNING id, email, role, token, created_at
    `;

    // Add activity log
    await sql`
      INSERT INTO team_activity (team_id, user_id, activity_type, description, metadata)
      VALUES (${teamId}, ${session.user.id}, 'member_invited', 'Invited new member to team', ${JSON.stringify({ email, role })})
    `;

    return Response.json({ 
      success: true, 
      invitation: invitation[0],
      message: "Invitation sent successfully" 
    });
  } catch (error) {
    console.error("Error inviting team member:", error);
    return Response.json({ error: "Failed to invite team member" }, { status: 500 });
  }
}
const v1GET = adaptV1Route(GET, (params: { "id": string }) => params);
export { v1GET as GET };
const v1POST = adaptV1Route(POST, (params: { "id": string }) => params);
export { v1POST as POST };
