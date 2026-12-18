import { timingSafeEqual } from "node:crypto";
import type { IncomingMessage } from "node:http";

/** Server-side authorization for metered or state-changing Studio operations. */
export function actionAuthorized(req: IncomingMessage): boolean {
  const expected = (process.env.STUDIO_ACTION_TOKEN ?? "").trim();
  const header = req.headers["x-studio-action-token"];
  const offered = (Array.isArray(header) ? header[0] : header ?? "").trim();
  if (!expected || !offered) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(offered);
  return a.length === b.length && timingSafeEqual(a, b);
}
