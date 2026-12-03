/**
 * The Atlas projects, kept outside one browser.
 *
 * One small document — a label, a line, a link and a stack per project — in KV,
 * behind a token the person sets. Three refusals, each because the alternative
 * is worse:
 *
 *   - **No token, no write.** The Studio is public; a shared document anyone can
 *     replace is a page anyone can deface.
 *   - **A constant-time comparison.** `sameToken` exists in the repo's storage
 *     layer for the same reason it exists everywhere else.
 *   - **A cap, and a shape.** Two megabytes and 200 projects: past that, this is
 *     a database pretending to be a text field, and the answer says so.
 *
 * Reads are behind the same token. These are somebody's half-finished ideas, not
 * a directory listing.
 */
import type { IncomingMessage, ServerResponse } from "node:http";

const KEY = "studio:atlas:projects";
const MAX_PROJECTS = 200;
const MAX_BYTES = 2 * 1024 * 1024;

const json = (res: ServerResponse, status: number, body: unknown) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
};

const expected = (): string => (process.env.ATLAS_STORE_TOKEN ?? "").trim();

/** The KV pair, or null. Read from the environment, never returned. */
function kv(): { url: string; token: string } | null {
  const url = (process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL ?? "").trim();
  const token = (process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN ?? "").trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

async function command(config: { url: string; token: string }, args: (string | number)[]): Promise<unknown> {
  const response = await fetch(`${config.url}/${args.map(encodeURIComponent).join("/")}`, {
    headers: { Authorization: `Bearer ${config.token}` },
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error(`KV answered ${response.status}`);
  const body = (await response.json()) as { result?: unknown };
  return body.result ?? null;
}

/** Compared without leaking where the first difference is. */
function sameToken(given: string, wanted: string): boolean {
  if (given.length !== wanted.length) return false;
  let difference = 0;
  for (let index = 0; index < given.length; index += 1) {
    difference |= given.charCodeAt(index) ^ wanted.charCodeAt(index);
  }
  return difference === 0;
}

function authorised(req: IncomingMessage): boolean {
  const wanted = expected();
  if (!wanted) return false;
  const header = req.headers["x-atlas-token"];
  const given = Array.isArray(header) ? header[0] : header;
  return typeof given === "string" && sameToken(given.trim(), wanted);
}

function projectsFrom(raw: unknown): { projects: unknown[]; problem: string | null } {
  if (!Array.isArray(raw)) return { projects: [], problem: "The document is not a list of projects." };
  if (raw.length > MAX_PROJECTS) {
    return { projects: raw.slice(0, MAX_PROJECTS), problem: `Only the first ${MAX_PROJECTS} projects were kept.` };
  }
  return { projects: raw, problem: null };
}

async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const wanted = expected();
  const store = kv();

  if (!wanted) {
    json(res, 503, {
      ok: false,
      error:
        "No ATLAS_STORE_TOKEN is set on this deployment, so the cloud copy is switched off. The Atlas keeps its projects in the browser instead, and says so.",
      fix: "Add ATLAS_STORE_TOKEN (a long random string) to the studio project in Vercel, redeploy, then paste the same token into the Atlas. Without KV connected the draft is still kept in the browser.",
    });
    return;
  }

  if (!authorised(req)) {
    json(res, 401, {
      ok: false,
      error: "The token does not match ATLAS_STORE_TOKEN. Nothing was read and nothing was written.",
    });
    return;
  }

  if (req.method === "GET") {
    if (!store) {
      json(res, 200, {
        ok: true,
        stored: false,
        projects: [],
        note: "There is a token but no KV on this deployment, so nothing survives a cold start. Connect a KV store to the studio project.",
      });
      return;
    }
    try {
      const raw = await command(store, ["GET", KEY]);
      if (raw === null) {
        json(res, 200, { ok: true, stored: true, projects: [], note: "Nothing has been saved yet." });
        return;
      }
      const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
      const list = Array.isArray(parsed) ? parsed : (parsed as { projects?: unknown })?.projects;
      const { projects, problem } = projectsFrom(list);
      json(res, 200, { ok: true, stored: true, projects, ...(problem ? { problem } : {}) });
    } catch {
      /* A store that is down is not a reason to lose the browser copy; the
         client falls back and says which copy it is showing. */
      json(res, 200, {
        ok: true,
        stored: false,
        projects: [],
        note: "KV could not be read just now; the browser copy is being used.",
      });
    }
    return;
  }

  if (req.method === "POST") {
    if (!store) {
      json(res, 503, { ok: false, error: "There is no KV on this deployment, so nothing can be saved outside the browser." });
      return;
    }
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req) {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      size += buffer.length;
      if (size > MAX_BYTES) {
        json(res, 413, { ok: false, error: "That document is over two megabytes; the Atlas does not take projects that big." });
        return;
      }
      chunks.push(buffer);
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
      json(res, 400, { ok: false, error: "Send JSON like {\"projects\":[…]}" });
      return;
    }
    const list = Array.isArray(parsed) ? parsed : (parsed as { projects?: unknown })?.projects;
    const { projects, problem } = projectsFrom(list);
    if (!Array.isArray(list)) {
      json(res, 400, { ok: false, error: "A project list is required." });
      return;
    }
    try {
      await command(store, ["SET", KEY, JSON.stringify(projects)]);
      json(res, 200, { ok: true, count: projects.length, ...(problem ? { problem } : {}) });
    } catch {
      json(res, 502, {
        ok: false,
        error: "KV did not take the write. Nothing here was changed; the browser copy is still the one being shown.",
      });
    }
    return;
  }

  res.setHeader("Allow", "GET, POST");
  json(res, 405, { ok: false, error: "GET or POST." });
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    await handle(req, res);
  } catch {
    json(res, 500, { ok: false, error: "The Atlas store failed before it could answer; nothing was written." });
  }
}
