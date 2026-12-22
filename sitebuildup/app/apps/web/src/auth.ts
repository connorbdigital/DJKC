// @ts-nocheck
import { headers } from "next/headers";
import { auth as betterAuth } from "@/lib/auth";

type AuthRequest = {
  headers?: Headers;
};

// V1's auth() resolved to { user, expires } or null. Better Auth's session
// has the same user plus a session object; expires is added for code that
// read it.
export async function auth(request?: AuthRequest) {
  const requestHeaders = request?.headers ?? (await headers());
  const session = await betterAuth.api.getSession({ headers: requestHeaders });
  if (!session) return null;
  return {
    ...session,
    expires: new Date(session.session.expiresAt).toISOString(),
  };
}

export { betterAuth };
