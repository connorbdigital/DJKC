import { auth } from "@/auth";

/** Admin endpoints must use an explicit allowlist; any signed-in account is not an administrator. */
export async function isAdminRequest() {
  const configured = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  if (configured.length === 0) return false;

  const session = await auth();
  const email = session?.user?.email?.trim().toLowerCase();
  return Boolean(email && configured.includes(email));
}
