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

    let preferences = await sql(
      `SELECT * FROM notification_preferences WHERE user_id = $1`,
      [session.user.id]
    );

    // Create default preferences if none exist
    if (preferences.length === 0) {
      preferences = await sql(
        `INSERT INTO notification_preferences (user_id) VALUES ($1) RETURNING *`,
        [session.user.id]
      );
    }

    return Response.json(preferences[0]);
  } catch (error) {
    console.error('Error fetching notification preferences:', error);
    return Response.json({ error: "Failed to fetch preferences" }, { status: 500 });
  }
}

async function PATCH(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      email_notifications,
      browser_notifications,
      booking_notifications,
      message_notifications,
      task_notifications,
      project_notifications,
      team_notifications,
      urgent_only
    } = body;

    // First try to update existing preferences
    const existing = await sql(
      `SELECT id FROM notification_preferences WHERE user_id = $1`,
      [session.user.id]
    );

    let result;
    if (existing.length > 0) {
      // Update existing preferences
      result = await sql(
        `UPDATE notification_preferences 
         SET email_notifications = COALESCE($1, email_notifications),
             browser_notifications = COALESCE($2, browser_notifications),
             booking_notifications = COALESCE($3, booking_notifications),
             message_notifications = COALESCE($4, message_notifications),
             task_notifications = COALESCE($5, task_notifications),
             project_notifications = COALESCE($6, project_notifications),
             team_notifications = COALESCE($7, team_notifications),
             urgent_only = COALESCE($8, urgent_only),
             updated_at = NOW()
         WHERE user_id = $9
         RETURNING *`,
        [
          email_notifications, browser_notifications, booking_notifications,
          message_notifications, task_notifications, project_notifications,
          team_notifications, urgent_only, session.user.id
        ]
      );
    } else {
      // Create new preferences
      result = await sql(
        `INSERT INTO notification_preferences 
         (user_id, email_notifications, browser_notifications, booking_notifications,
          message_notifications, task_notifications, project_notifications,
          team_notifications, urgent_only)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [
          session.user.id, email_notifications ?? true, browser_notifications ?? true,
          booking_notifications ?? true, message_notifications ?? true,
          task_notifications ?? true, project_notifications ?? true,
          team_notifications ?? true, urgent_only ?? false
        ]
      );
    }

    return Response.json(result[0]);
  } catch (error) {
    console.error('Error updating notification preferences:', error);
    return Response.json({ error: "Failed to update preferences" }, { status: 500 });
  }
}
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
const v1PATCH = adaptV1Route(PATCH, (params: {  }) => params);
export { v1PATCH as PATCH };
