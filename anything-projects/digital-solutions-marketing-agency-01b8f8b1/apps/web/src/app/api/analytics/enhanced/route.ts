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

    // Get query parameters for date range
    const url = new URL(request.url);
    const range = url.searchParams.get('range') || '7d';
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');

    // Calculate date ranges based on parameters
    const now = new Date();
    let currentStart, currentEnd, previousStart, previousEnd;

    if (startDate && endDate) {
      // Custom date range
      currentStart = new Date(startDate);
      currentEnd = new Date(endDate);
      const diffDays = Math.ceil((currentEnd - currentStart) / (1000 * 60 * 60 * 24));
      previousStart = new Date(currentStart.getTime() - (diffDays * 24 * 60 * 60 * 1000));
      previousEnd = new Date(currentStart.getTime() - (24 * 60 * 60 * 1000));
    } else {
      // Preset ranges
      switch (range) {
        case '30d':
          currentStart = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
          previousStart = new Date(now.getTime() - (60 * 24 * 60 * 60 * 1000));
          previousEnd = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
          break;
        case '90d':
          currentStart = new Date(now.getTime() - (90 * 24 * 60 * 60 * 1000));
          previousStart = new Date(now.getTime() - (180 * 24 * 60 * 60 * 1000));
          previousEnd = new Date(now.getTime() - (90 * 24 * 60 * 60 * 1000));
          break;
        default: // 7d
          currentStart = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
          previousStart = new Date(now.getTime() - (14 * 24 * 60 * 60 * 1000));
          previousEnd = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
      }
      currentEnd = now;
    }

    // Enhanced analytics queries
    const [analyticsData] = await sql.transaction([
      // Current period bookings
      sql`
        SELECT 
          COUNT(*) as total_bookings,
          COUNT(CASE WHEN status = 'confirmed' THEN 1 END) as confirmed_bookings,
          COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_bookings,
          COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_bookings,
          AVG(CASE 
            WHEN budget = '$2,500-$5,000' THEN 3750
            WHEN budget = '$5,000-$10,000' THEN 7500  
            WHEN budget = '$10,000-$25,000' THEN 17500
            WHEN budget = '$25,000+' THEN 35000
            ELSE 0 
          END) as avg_booking_value
        FROM consultation_bookings 
        WHERE created_at >= ${currentStart.toISOString()} AND created_at <= ${currentEnd.toISOString()}
      `,
      
      // Previous period bookings for comparison
      sql`
        SELECT 
          COUNT(*) as prev_total_bookings,
          COUNT(CASE WHEN status = 'confirmed' THEN 1 END) as prev_confirmed_bookings,
          AVG(CASE 
            WHEN budget = '$2,500-$5,000' THEN 3750
            WHEN budget = '$5,000-$10,000' THEN 7500  
            WHEN budget = '$10,000-$25,000' THEN 17500
            WHEN budget = '$25,000+' THEN 35000
            ELSE 0 
          END) as prev_avg_booking_value
        FROM consultation_bookings 
        WHERE created_at >= ${previousStart.toISOString()} AND created_at <= ${previousEnd.toISOString()}
      `,

      // Daily trends for the current period
      sql`
        SELECT 
          DATE(created_at) as date,
          COUNT(*) as bookings,
          COUNT(CASE WHEN status = 'confirmed' THEN 1 END) as confirmed,
          COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending,
          COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled,
          SUM(CASE 
            WHEN budget = '$2,500-$5,000' THEN 3750
            WHEN budget = '$5,000-$10,000' THEN 7500  
            WHEN budget = '$10,000-$25,000' THEN 17500
            WHEN budget = '$25,000+' THEN 35000
            ELSE 0 
          END) as daily_revenue
        FROM consultation_bookings 
        WHERE created_at >= ${currentStart.toISOString()} AND created_at <= ${currentEnd.toISOString()}
        GROUP BY DATE(created_at)
        ORDER BY date ASC
      `,

      // Service performance with conversion rates
      sql`
        SELECT 
          service,
          COUNT(*) as total_inquiries,
          COUNT(CASE WHEN status = 'confirmed' THEN 1 END) as confirmed_bookings,
          ROUND((COUNT(CASE WHEN status = 'confirmed' THEN 1 END) * 100.0 / COUNT(*)), 2) as conversion_rate,
          AVG(CASE 
            WHEN budget = '$2,500-$5,000' THEN 3750
            WHEN budget = '$5,000-$10,000' THEN 7500  
            WHEN budget = '$10,000-$25,000' THEN 17500
            WHEN budget = '$25,000+' THEN 35000
            ELSE 0 
          END) as avg_value
        FROM consultation_bookings 
        WHERE created_at >= ${currentStart.toISOString()} AND created_at <= ${currentEnd.toISOString()}
        GROUP BY service
        ORDER BY total_inquiries DESC
      `,

      // Hourly heatmap data
      sql`
        SELECT 
          EXTRACT(HOUR FROM created_at) as hour,
          EXTRACT(DOW FROM created_at) as day_of_week,
          COUNT(*) as bookings
        FROM consultation_bookings 
        WHERE created_at >= ${currentStart.toISOString()} AND created_at <= ${currentEnd.toISOString()}
        GROUP BY EXTRACT(HOUR FROM created_at), EXTRACT(DOW FROM created_at)
        ORDER BY day_of_week, hour
      `,

      // Project and team stats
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
        WHERE created_at >= ${currentStart.toISOString()} AND created_at <= ${currentEnd.toISOString()}
      `
    ]);

    const [
      currentMetrics,
      previousMetrics,
      dailyTrends,
      servicePerformance,
      heatmapData,
      projectStats,
      teamStats,
      activityStats
    ] = analyticsData;

    // Calculate growth percentages
    const calculateGrowth = (current, previous) => {
      if (!previous || previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous * 100);
    };

    const current = currentMetrics[0] || {};
    const previous = previousMetrics[0] || {};

    return Response.json({
      dateRange: {
        start: currentStart.toISOString(),
        end: currentEnd.toISOString(),
        range
      },
      overview: {
        bookings: {
          total: parseInt(current.total_bookings || 0),
          confirmed: parseInt(current.confirmed_bookings || 0),
          pending: parseInt(current.pending_bookings || 0),
          cancelled: parseInt(current.cancelled_bookings || 0),
          growth: calculateGrowth(current.total_bookings, previous.prev_total_bookings),
          confirmationRate: current.total_bookings > 0 ? (current.confirmed_bookings / current.total_bookings * 100).toFixed(1) : 0
        },
        revenue: {
          current: parseFloat(current.avg_booking_value || 0) * parseInt(current.confirmed_bookings || 0),
          avgBookingValue: parseFloat(current.avg_booking_value || 0),
          growth: calculateGrowth(
            parseFloat(current.avg_booking_value || 0) * parseInt(current.confirmed_bookings || 0),
            parseFloat(previous.prev_avg_booking_value || 0) * parseInt(previous.prev_confirmed_bookings || 0)
          )
        },
        projects: {
          total: parseInt(projectStats[0]?.total_projects || 0),
          active: parseInt(projectStats[0]?.active_projects || 0),
          completed: parseInt(projectStats[0]?.completed_projects || 0),
          avgBudget: parseFloat(projectStats[0]?.avg_budget || 0),
          completionRate: projectStats[0]?.total_projects > 0 ? (projectStats[0].completed_projects / projectStats[0].total_projects * 100).toFixed(1) : 0
        },
        teams: {
          total: parseInt(teamStats[0]?.total_teams || 0),
          enterprise: parseInt(teamStats[0]?.enterprise_teams || 0),
          professional: parseInt(teamStats[0]?.professional_teams || 0),
          starter: parseInt(teamStats[0]?.starter_teams || 0)
        },
        activity: {
          messages: parseInt(activityStats[0]?.total_messages || 0),
          conversations: parseInt(activityStats[0]?.active_conversations || 0)
        }
      },
      trends: {
        daily: dailyTrends.map(row => ({
          date: row.date,
          bookings: parseInt(row.bookings || 0),
          confirmed: parseInt(row.confirmed || 0),
          pending: parseInt(row.pending || 0),
          cancelled: parseInt(row.cancelled || 0),
          revenue: parseFloat(row.daily_revenue || 0)
        }))
      },
      services: servicePerformance.map(row => ({
        name: row.service,
        inquiries: parseInt(row.total_inquiries || 0),
        confirmed: parseInt(row.confirmed_bookings || 0),
        conversionRate: parseFloat(row.conversion_rate || 0),
        avgValue: parseFloat(row.avg_value || 0)
      })),
      heatmap: heatmapData.map(row => ({
        hour: parseInt(row.hour),
        dayOfWeek: parseInt(row.day_of_week),
        bookings: parseInt(row.bookings || 0)
      })),
      // Goals and alerts data
      goals: {
        monthlyBookings: { target: 20, current: parseInt(current.total_bookings || 0) },
        conversionRate: { target: 75, current: parseFloat(current.total_bookings > 0 ? (current.confirmed_bookings / current.total_bookings * 100) : 0) },
        monthlyRevenue: { target: 50000, current: parseFloat(current.avg_booking_value || 0) * parseInt(current.confirmed_bookings || 0) },
        projectCompletion: { target: 80, current: parseFloat(projectStats[0]?.total_projects > 0 ? (projectStats[0].completed_projects / projectStats[0].total_projects * 100) : 0) }
      }
    });

  } catch (error) {
    console.error("Error fetching enhanced analytics:", error);
    return Response.json(
      { error: "Failed to fetch analytics data" },
      { status: 500 }
    );
  }
}
const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
