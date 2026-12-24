// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get all stats in parallel for better performance
    const [
      totalProjects,
      totalTeams,
      pendingBookings,
      messagesToday,
      completedTasks,
      totalUsers,
      activeProjects,
      revenueThisMonth,
      invoiceStats,
    ] = await Promise.all([
      sql`SELECT COUNT(*) as count FROM projects`,
      sql`SELECT COUNT(*) as count FROM teams`,
      sql`SELECT COUNT(*) as count FROM consultation_bookings WHERE status = 'pending'`,
      sql`SELECT COUNT(*) as count FROM messages WHERE DATE(created_at) = CURRENT_DATE`,
      sql`SELECT COUNT(*) as count FROM tasks WHERE status = 'completed'`,
      sql`SELECT COUNT(*) as count FROM auth_users`,
      sql`SELECT COUNT(*) as count FROM projects WHERE status = 'active'`,
      sql`SELECT COALESCE(SUM(budget), 0) as revenue FROM projects WHERE EXTRACT(MONTH FROM created_at) = EXTRACT(MONTH FROM CURRENT_DATE) AND EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM CURRENT_DATE)`,
      sql`SELECT 
          COALESCE(SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END), 0) as paid,
          COALESCE(SUM(CASE WHEN status != 'paid' THEN total_amount ELSE 0 END), 0) as pending
        FROM invoices`,
    ]).catch(async (err) => {
      console.error("Stats query failed, falling back to basics:", err.message);
      // Fallback: return safe defaults if any table is missing
      const safe = async (q, fallback) => {
        try {
          const r = await q;
          return r;
        } catch {
          return [{ count: 0, revenue: 0, paid: 0, pending: 0 }];
        }
      };
      return Promise.all([
        safe(sql`SELECT COUNT(*) as count FROM projects`),
        safe(sql`SELECT COUNT(*) as count FROM teams`),
        safe(
          sql`SELECT COUNT(*) as count FROM consultation_bookings WHERE status = 'pending'`,
        ),
        safe(
          sql`SELECT COUNT(*) as count FROM messages WHERE DATE(created_at) = CURRENT_DATE`,
        ),
        safe(
          sql`SELECT COUNT(*) as count FROM tasks WHERE status = 'completed'`,
        ),
        safe(sql`SELECT COUNT(*) as count FROM auth_users`),
        safe(
          sql`SELECT COUNT(*) as count FROM projects WHERE status = 'active'`,
        ),
        safe(sql`SELECT COALESCE(SUM(budget), 0) as revenue FROM projects`),
        safe(sql`SELECT 0 as paid, 0 as pending`),
      ]);
    });

    const stats = {
      totalProjects: parseInt(totalProjects[0].count),
      totalTeams: parseInt(totalTeams[0].count),
      pendingBookings: parseInt(pendingBookings[0].count),
      messagesToday: parseInt(messagesToday[0].count),
      completedTasks: parseInt(completedTasks[0].count),
      totalUsers: parseInt(totalUsers[0].count),
      activeProjects: parseInt(activeProjects[0].count),
      revenueThisMonth: parseFloat(revenueThisMonth[0].revenue) || 0,
      revenue: parseFloat(invoiceStats[0]?.paid || 0),
      revenuePending: parseFloat(invoiceStats[0]?.pending || 0),
    };

    return Response.json(stats);
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return Response.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
