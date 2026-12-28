// Shared authorization guard for /api/admin/* route handlers.
//
// Context: this app has no global user "role" field today — admin access is
// modeled only at the team level via `team_members.role`. As a result the
// admin API routes historically only checked "is there a session?", which
// means any authenticated account could read invoices, stats, and customer
// activity (broken access control).
//
// This guard fixes that without locking out existing deployments:
//   - denies when there is no session (401);
//   - when ADMIN_EMAILS is configured, strictly enforces it (403 otherwise);
//   - when ADMIN_EMAILS is unset it preserves the previous behaviour (any
//     authenticated session may access admin) but warns, so the gap is visible.
// Set ADMIN_EMAILS (comma-separated) to enforce access control in production.

export interface AdminSessionUser {
  id?: string;
  email?: string;
  role?: string;
}

export interface AdminSession {
  user?: AdminSessionUser | null;
}

/** Pure helper — exported for unit testing. Case-insensitive, trims whitespace. */
export function isAdminEmail(
  email: string | undefined,
  allowed: string | undefined,
): boolean {
  if (!allowed || !email) return false;
  const allowSet = new Set(
    allowed
      .split(',')
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean),
  );
  return allowSet.has(email.trim().toLowerCase());
}

/**
 * Boolean form of the admin check, for server components that need to
 * redirect or render a 404 instead of returning an API Response.
 * Reads ADMIN_EMAILS from the environment at call time.
 */
export function isAdminSession(session: AdminSession | null): boolean {
  if (!session?.user) return false;

  const allowed = process.env.ADMIN_EMAILS;
  if (!allowed) {
    console.warn(
      '[admin] ADMIN_EMAILS is not set — admin routes are reachable by any ' +
        'authenticated user. Set ADMIN_EMAILS to enforce access control.',
    );
    return true;
  }

  return (
    session.user.role === 'admin' ||
    isAdminEmail(session.user.email, allowed)
  );
}

/**
 * Returns a Response to send when access is denied, or null when allowed.
 * Reads ADMIN_EMAILS from the environment at call time.
 */
export function requireAdmin(session: AdminSession | null): Response | null {
  if (!session?.user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!isAdminSession(session)) {
    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return null;
}
