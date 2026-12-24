// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function GET(request) {
  try {
    const session = await auth();
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get current date and calculate periods
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    // Booking stats
    const [bookingStats] = await sql.transaction([
      // Total bookings this month
      sql`
        SELECT 
          COUNT(*) as total_bookings,
          COUNT(CASE WHEN status = 'confirmed' THEN 1 END) as confirmed_bookings,
          COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_bookings,
          COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_bookings
        FROM consultation_bookings 
        WHERE created_at >= ${startOfMonth.toISOString()}
      `,
      
      // Bookings last month for comparison
      sql`
        SELECT COUNT(*) as last_month_bookings
        FROM consultation_bookings 
        WHERE created_at >= ${startOfLastMonth.toISOString()} 
        AND created_at <= ${endOfLastMonth.toISOString()}
      `,

      // Project stats
      sql`
        SELECT 
          COUNT(*) as total_projects,
          COUNT(CASE WHEN status = 'active' THEN 1 END) as active_projects,
          COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_projects,
          AVG(budget) as avg_budget
        FROM projects
      `,

      // Team stats
      sql`
        SELECT 
          COUNT(*) as total_teams,
          COUNT(CASE WHEN plan_type = 'enterprise' THEN 1 END) as enterprise_teams,
          COUNT(CASE WHEN plan_type = 'professional' THEN 1 END) as professional_teams,
          COUNT(CASE WHEN plan_type = 'starter' THEN 1 END) as starter_teams
        FROM teams
      `,

      // Recent activity
      sql`
        SELECT 
          COUNT(*) as total_messages,
          COUNT(DISTINCT conversation_id) as active_conversations
        FROM messages 
        WHERE created_at >= ${startOfMonth.toISOString()}
      `,

      // Booking trends (last 7 days)
      sql`
        SELECT 
          DATE(created_at) as date,
          COUNT(*) as bookings,
          COUNT(CASE WHEN status = 'confirmed' THEN 1 END) as confirmed
        FROM consultation_bookings 
        WHERE created_at >= NOW() - INTERVAL '7 days'
        GROUP BY DATE(created_at)
        ORDER BY date DESC
      `,

      // Service popularity
      sql`
        SELECT 
          service,
          COUNT(*) as count,
          ROUND((COUNT(*) * 100.0 / SUM(COUNT(*)) OVER()), 2) as percentage
        FROM consultation_bookings 
        WHERE created_at >= ${startOfMonth.toISOString()}
        GROUP BY service
        ORDER BY count DESC
        LIMIT 10
      `
    ]);

    const [
      currentBookings,
      lastMonthBookings,
      projectStats,
      teamStats,
      activityStats,
      bookingTrends,
      servicePopularity
    ] = bookingStats;

    // Calculate growth percentage
    const bookingGrowth = lastMonthBookings[0]?.last_month_bookings > 0 
      ? ((currentBookings[0].total_bookings - lastMonthBookings[0].last_month_bookings) / lastMonthBookings[0].last_month_bookings * 100).toFixed(1)
      : 0;

    return Response.json({
      overview: {
        bookings: {
          total: parseInt(currentBookings[0].total_bookings),
          confirmed: parseInt(currentBookings[0].confirmed_bookings),
          pending: parseInt(currentBookings[0].pending_bookings),
          cancelled: parseInt(currentBookings[0].cancelled_bookings),
          growth: parseFloat(bookingGrowth)
        },
        projects: {
          total: parseInt(projectStats[0].total_projects),
          active: parseInt(projectStats[0].active_projects),
          completed: parseInt(projectStats[0].completed_projects),
          avgBudget: parseFloat(projectStats[0].avg_budget || 0)
        },
        teams: {
          total: parseInt(teamStats[0].total_teams),
          enterprise: parseInt(teamStats[0].enterprise_teams),
          professional: parseInt(teamStats[0].professional_teams),
          starter: parseInt(teamStats[0].starter_teams)
        },
        activity: {
          messages: parseInt(activityStats[0].total_messages),
          conversations: parseInt(activityStats[0].active_conversations)
        }
      },
      trends: {
        bookings: bookingTrends.map(row => ({
          date: row.date,
          total: parseInt(row.bookings),
          confirmed: parseInt(row.confirmed)
        }))
      },
      services: servicePopularity.map(row => ({
        name: row.service,
        value: parseInt(row.count),
        percentage: parseFloat(row.percentage)
      }))
    });

  } catch (error) {
    console.error("Error fetching analytics:", error);
    return Response.json(
      { error: "Failed to fetch analytics data" },
      { status: 500 }
    );
  }
}
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
