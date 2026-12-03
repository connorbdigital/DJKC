/**
 * Is production live, and from which commit?
 *
 * A read-only window onto Vercel, behind the deployment's own token. The token
 * never leaves the server, the answer is cached for half a minute so that the
 * tab can be reopened without spending the API's rate limit, and everything the
 * page says comes from `src/deploys.ts` — where the rules are tested without a
 * key.
 *
 * Refusals, named here rather than found later:
 *   - it never writes. No promote, no rollback, no redeploy: those are decisions
 *     with a person's name on them, and this page's job is to say what is true.
 *   - it never returns the token, and never echoes an upstream body that might
 *     contain one.
 *   - it says "not configured" instead of an empty list, because an empty list
 *     reads as "nothing is deployed" and that is a different, wrong sentence.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import {
  NOT_CONFIGURED,
  DEPLOY_PROJECTS,
  normaliseDeployments,
  projectStates,
  type DeployRow,
} from "../src/deploys.js";

const API = "https://api.vercel.com/v6/deployments";
const TIMEOUT_MS = 8_000;
const CACHE_MS = 30_000;
/** Thirty deployments is the whole of a busy week and one page of JSON. */
const LIMIT = 30;

interface Cached {
  at: number;
  body: Record<string, unknown>;
}

let cache: Cached | null = null;

const json = (res: ServerResponse, status: number, body: unknown, cache = "no-store") => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", cache);
  res.end(JSON.stringify(body));
};

const token = (): string => (process.env.VERCEL_TOKEN ?? "").trim();
const team = (): string => (process.env.VERCEL_TEAM_ID ?? process.env.VERCEL_ORG_ID ?? "").trim();

type Asked =
  | { ok: true; rows: DeployRow[]; status: number }
  | { ok: false; status: number; detail: string };

async function ask(key: string, now: number): Promise<Asked> {
  const url = new URL(API);
  url.searchParams.set("limit", String(LIMIT));
  const teamId = team();
  if (teamId) url.searchParams.set("teamId", teamId);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const upstream = await fetch(url, {
      headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
      signal: controller.signal,
      redirect: "error",
    });
    const text = await upstream.text();
    if (!upstream.ok) {
      /* The status matters, the body might quote the key: say which failure it is
         and nothing else. */
      const detail =
        upstream.status === 401 || upstream.status === 403
          ? "Vercel refused the token. Make one at Vercel → Account Settings → Tokens (read scope is enough) and replace VERCEL_TOKEN."
          : `Vercel answered ${upstream.status}. The Studio does not repeat the body, because it can quote the token back.`;
      return { ok: false, status: upstream.status, detail };
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return { ok: false, status: 502, detail: "Vercel answered something that is not JSON." };
    }
    return { ok: true, status: 200, rows: normaliseDeployments(parsed, now) };
  } catch (problem) {
    const timedOut = problem instanceof Error && problem.name === "AbortError";
    return {
      ok: false,
      status: timedOut ? 504 : 502,
      detail: timedOut
        ? `Vercel did not answer within ${TIMEOUT_MS / 1000} seconds.`
        : "The Studio could not reach Vercel from this deployment.",
    };
  } finally {
    clearTimeout(timer);
  }
}

/** The body, for the cache and for the test. */
export async function deploysBody(now = Date.now()): Promise<Record<string, unknown>> {
  const key = token();
  const projects = DEPLOY_PROJECTS.map((project) => ({ name: project.name, what: project.what }));

  if (!key) {
    return {
      ok: true,
      configured: false,
      projects,
      states: [],
      deploys: [],
      note: NOT_CONFIGURED,
    };
  }

  const asked = await ask(key, now);
  if (!asked.ok) {
    return {
      ok: false,
      configured: true,
      projects,
      states: [],
      deploys: [],
      status: asked.status,
      error: asked.detail,
    };
  }

  const rows = asked.rows;
  return {
    ok: true,
    configured: true,
    projects,
    /* Only the three this repository deploys: the account may hold more, and a
       page about this repo should not quietly become a page about all of them. */
    states: projectStates(
      rows.filter((row) => projects.some((project) => project.name === row.project)),
      now
    ),
    deploys: rows.slice(0, 20),
    others: [...new Set(rows.map((row) => row.project))].filter(
      (name) => !projects.some((project) => project.name === name)
    ).length,
  };
}

async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    json(res, 405, { ok: false, error: "GET only: this page reads Vercel and changes nothing." });
    return;
  }

  const now = Date.now();
  if (cache && now - cache.at < CACHE_MS) {
    json(res, 200, { ...cache.body, cached: true, ageSeconds: Math.round((now - cache.at) / 1000) });
    return;
  }

  const body = await deploysBody(now);
  if (body.ok) cache = { at: now, body };
  json(res, 200, body);
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    await handle(req, res);
  } catch {
    /* Never a stack trace to a browser: this is an ops page, and a stack trace
       can carry a URL with a token in it. */
    json(res, 500, {
      ok: false,
      error: "The deploys endpoint failed before it could answer. Open Vercel itself; nothing here was changed.",
    });
  }
}
