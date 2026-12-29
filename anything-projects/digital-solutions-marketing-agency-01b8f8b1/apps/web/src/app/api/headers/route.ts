// @ts-nocheck
// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
async function GET(request) {
  const headers = new Headers();

  // Cache static assets for 1 year
  headers.set("Cache-Control", "public, max-age=31536000, immutable");

  // Security headers
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("X-XSS-Protection", "1; mode=block");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  // Performance headers
  headers.set("X-DNS-Prefetch-Control", "on");

  return new Response(JSON.stringify({ success: true }), {
    headers,
  });
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
