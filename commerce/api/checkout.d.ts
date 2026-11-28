/** The Vercel function: a POST prices a basket, a GET reports the bridge. */
import type { IncomingMessage, ServerResponse } from "node:http";

export default function handler(req: IncomingMessage, res: ServerResponse): Promise<void>;

/**
 * The assistants a sale can be attributed to. Declared here as well as in the
 * implementation because this file is what TypeScript reads; a test fails if the
 * two ever drift apart.
 */
export const AI_REF_SOURCES: readonly string[];
