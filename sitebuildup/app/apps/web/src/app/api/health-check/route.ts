// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
async function GET() {
  const checks = {
    timestamp: new Date().toISOString(),
    environment: process.env.ENV || process.env.NODE_ENV || "unknown",
    status: "healthy",
    stripe: {
      configured: !!process.env.STRIPE_SECRET_KEY,
      status: process.env.STRIPE_SECRET_KEY ? "ready" : "missing_key",
    },
    database: {
      configured: !!process.env.DATABASE_URL,
      status: process.env.DATABASE_URL ? "ready" : "missing_connection",
    },
    auth: {
      // Better Auth signs sessions with BETTER_AUTH_SECRET. Never expose any
      // part of it (prefix, length, mode) — this endpoint is unauthenticated.
      configured: !!process.env.BETTER_AUTH_SECRET,
      status: process.env.BETTER_AUTH_SECRET ? "ready" : "missing_secret",
    },
  };

  // Overall status
  const allHealthy = [checks.stripe, checks.database, checks.auth].every(
    (service) => service.status === "ready",
  );
  checks.status = allHealthy ? "healthy" : "degraded";

  return Response.json(checks, {
    status: allHealthy ? 200 : 503,
    headers: {
      "Cache-Control": "no-cache, no-store, must-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    },
  });
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
