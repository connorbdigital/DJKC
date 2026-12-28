// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// @ts-nocheck
import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";
import { requireAdmin } from "@/lib/admin-auth";

async function GET() {
  try {
    const session = await auth();

    const denied = requireAdmin(session);
    if (denied) return denied;

    // Get all stats in parallel for better performance.
    // Each query is isolated so one missing table cannot take down the whole
    // dashboard, but failures are surfaced instead of being silently turned
    // into zero-valued stats.
    const queries = [
      ["totalProjects", sql`SELECT COUNT(*) as count FROM projects`],
      ["totalTeams", sql`SELECT COUNT(*) as count FROM teams`],
      [
        "pendingBookings",
        sql`SELECT COUNT(*) as count FROM consultation_bookings WHERE status = 'pending'`,
      ],
      [
        "messagesToday",
        sql`SELECT COUNT(*) as count FROM messages WHERE DATE(created_at) = CURRENT_DATE`,
      ],
      [
        "completedTasks",
        sql`SELECT COUNT(*) as count FROM tasks WHERE status = 'completed'`,
      ],
      ["totalUsers", sql`SELECT COUNT(*) as count FROM auth_users`],
      [
        "activeProjects",
        sql`SELECT COUNT(*) as count FROM projects WHERE status = 'active'`,
      ],
      [
        "revenueThisMonth",
        sql`SELECT COALESCE(SUM(budget), 0) as revenue FROM projects WHERE EXTRACT(MONTH FROM created_at) = EXTRACT(MONTH FROM CURRENT_DATE) AND EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM CURRENT_DATE)`,
      ],
      [
        "invoiceStats",
        sql`SELECT
            COALESCE(SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END), 0) as paid,
            COALESCE(SUM(CASE WHEN status != 'paid' THEN total_amount ELSE 0 END), 0) as pending
          FROM invoices`,
      ],
    ];

    const settled = await Promise.all(
      queries.map(async ([name, query]) => {
        try {
          const rows = await query;
          return { name, rows, error: null };
        } catch (error) {
          console.error(`Admin stats query "${name}" failed:`, error);
          return { name, rows: undefined, error };
        }
      }),
    );

    const failures = settled.filter((result) => result.error);
    if (failures.length === queries.length) {
      // Every query failed — the database is unreachable or misconfigured.
      // Return an error instead of a misleading all-zero payload.
      return Response.json(
        {
          error: "Failed to fetch stats",
          details: failures.map((failure) => failure.name),
        },
        { status: 500 },
      );
    }

    const result = Object.fromEntries(
      settled.map(({ name, rows }) => [name, rows]),
    );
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
    ] = [
      result.totalProjects ?? [{ count: 0 }],
      result.totalTeams ?? [{ count: 0 }],
      result.pendingBookings ?? [{ count: 0 }],
      result.messagesToday ?? [{ count: 0 }],
      result.completedTasks ?? [{ count: 0 }],
      result.totalUsers ?? [{ count: 0 }],
      result.activeProjects ?? [{ count: 0 }],
      result.revenueThisMonth ?? [{ revenue: 0 }],
      result.invoiceStats ?? [{ paid: 0, pending: 0 }],
    ];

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

    if (failures.length > 0) {
      // Partial failure: report which metrics could not be read.
      stats.partial = true;
      stats.unavailable = failures.map((failure) => failure.name);
    }

    return Response.json(stats);
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return Response.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
