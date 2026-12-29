// @ts-nocheck
/**
 * Simple in-memory rate limiting
 * For production, consider using Redis or a dedicated rate limiting service
 */

const rateLimitMap = new Map();

/**
 * Rate limit checker
 * @param {string} identifier - Unique identifier (IP, user ID, email)
 * @param {number} limit - Max requests allowed in window
 * @param {number} window - Time window in milliseconds (default: 60 seconds)
 * @returns {object} { allowed: boolean, remaining: number, resetAt: number }
 */
export function rateLimit(identifier, limit = 10, window = 60000) {
  const now = Date.now();
  const requests = rateLimitMap.get(identifier) || [];

  // Filter out requests outside the current window
  const recentRequests = requests.filter((time) => now - time < window);

  // Check if limit exceeded
  if (recentRequests.length >= limit) {
    const oldestRequest = Math.min(...recentRequests);
    const resetAt = oldestRequest + window;

    return {
      allowed: false,
      remaining: 0,
      resetAt,
      retryAfter: Math.ceil((resetAt - now) / 1000), // seconds
    };
  }

  // Add current request
  recentRequests.push(now);
  rateLimitMap.set(identifier, recentRequests);

  return {
    allowed: true,
    remaining: limit - recentRequests.length,
    resetAt: now + window,
  };
}

/**
 * Get client IP from request
 * Handles proxies and cloud providers
 */
export function getClientIP(request) {
  // Check common proxy headers
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }

  const realIP = request.headers.get("x-real-ip");
  if (realIP) {
    return realIP;
  }

  const cfConnectingIP = request.headers.get("cf-connecting-ip");
  if (cfConnectingIP) {
    return cfConnectingIP;
  }

  // Fallback (won't work in serverless, but good for local dev)
  return "unknown";
}

/**
 * Express/Next.js middleware wrapper
 * Usage in API route:
 *
 * import { rateLimitMiddleware } from '@/app/api/middleware/rateLimit';
 *
 * export async function POST(request) {
 *   const rateLimitResult = rateLimitMiddleware(request, { limit: 5, window: 60000 });
 *   if (!rateLimitResult.allowed) {
 *     return Response.json(
 *       { error: 'Too many requests. Please try again later.' },
 *       {
 *         status: 429,
 *         headers: {
 *           'Retry-After': String(rateLimitResult.retryAfter),
 *           'X-RateLimit-Limit': String(rateLimitResult.limit),
 *           'X-RateLimit-Remaining': '0',
 *           'X-RateLimit-Reset': String(rateLimitResult.resetAt),
 *         }
 *       }
 *     );
 *   }
 *
 *   // Your API logic here
 * }
 */
export function rateLimitMiddleware(request, options = {}) {
  const { limit = 10, window = 60000, identifier = null } = options;

  // Use custom identifier or default to IP
  const id = identifier || getClientIP(request);

  const result = rateLimit(id, limit, window);

  return {
    ...result,
    limit,
    window,
  };
}

/**
 * Cleanup old entries periodically
 * Run this in a background task or cron job
 */
export function cleanup() {
  const now = Date.now();
  const maxAge = 300000; // 5 minutes

  for (const [identifier, requests] of rateLimitMap.entries()) {
    const recentRequests = requests.filter((time) => now - time < maxAge);

    if (recentRequests.length === 0) {
      rateLimitMap.delete(identifier);
    } else {
      rateLimitMap.set(identifier, recentRequests);
    }
  }
}

// Auto cleanup every 5 minutes
if (typeof setInterval !== "undefined") {
  setInterval(cleanup, 300000);
}
