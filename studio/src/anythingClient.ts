/**
 * The one place the browser asks for Anything data.
 *
 * Every call goes through this deployment's `/api/anything`, so no key is in the
 * page; every shape that comes back is treated as untrusted, because it crossed
 * a network and a third party's release schedule to get here.
 */
import { APEX_AUDIT_BRIEF } from "./anythingAudit.js";
import { actionToken } from "./actionToken.js";
import {
  ME_PATH,
  PROJECTS_PATH,
  PROJECT_PREFIX,
  type AnythingMe,
  type AnythingProject,
  type AnythingProjectInfo,
} from "./anything.js";

/** What the Atlas and the tab both want: one app, flattened. */
export interface AnythingApp {
  id: string;
  name: string;
  organizationName: string;
  /** web, mobile, or both. */
  platform: string;
  /** Module names — every screen, component and function inside the app. */
  modules: string[];
  /** How many the project reports, so a capped list can still be honest. */
  moduleCount?: number;
  /** The live URL, if it has ever been published. */
  url?: string;
  updatedAt: string;
}

/** A project's detail that could not be read is not a project that does not exist. */
export type AnythingLoad =
  | { ok: true; apps: AnythingApp[]; me: AnythingMe | null }
  | { ok: false; reason: string };

/* ---------------------------------------------------------------------------
 * The connection, where it can be made better rather than described.
 *
 * Three things were wrong with a single `fetch` and no patience:
 *
 *  - **one blip was a failure.** Anything's API, a cold serverless function and a
 *    phone on a train all fail transiently, and the tab reported it as if the
 *    account were empty. A 429, a 5xx or a dropped connection is now retried, with
 *    a delay that grows and a little jitter so two tabs do not retry in lockstep;
 *  - **a 401 was retried like a blip.** It never is: a refused key answers the
 *    same way on the third try, and the wait only makes the message later. Only
 *    transient failures are retried, and everything else fails on the first
 *    answer;
 *  - **every look paid full price.** The tab and the Atlas both ask for the same
 *    list within a second of each other, and each request is a serverless call to
 *    a third party. Responses are now kept for half a minute — and a Refresh
 *    clears them, because "refresh" that shows a cache is a lie.
 * ------------------------------------------------------------------------- */

export interface RetryOptions {
  /** Total attempts, including the first. */
  attempts?: number;
  /** The first wait; each attempt waits twice the last. */
  baseMs?: number;
}

const DEFAULT_RETRY: Required<RetryOptions> = { attempts: 3, baseMs: 400 };

/** Transient: worth trying again. Everything else is an answer. */
export function shouldRetry(status: number | "network"): boolean {
  if (status === "network") return true;
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

/** Growing, capped, and jittered: 400ms, 800ms, 1.6s, then no more. */
export function backoffDelay(attempt: number, options: RetryOptions = {}, random = Math.random): number {
  const base = options.baseMs ?? DEFAULT_RETRY.baseMs;
  /* Three doublings is the ceiling: past a few seconds of waiting, a person has
     already reached for Refresh. */
  const grow = Math.min(3, Math.max(0, attempt));
  return Math.round(base * 2 ** grow * (0.75 + random() * 0.5));
}

/** The wait between attempts, as a promise so it can be awaited or skipped. */
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The cache. Keyed by path, kept for half a minute, and holding the *promise* so
 * two components asking at the same moment make one request rather than two.
 */
export const CACHE_MS = 30_000;
const cache = new Map<string, { at: number; promise: Promise<Record<string, unknown>> }>();

export function clearAnythingCache(): void {
  cache.clear();
}

/** How many requests are in flight at once, at most. */
export const DETAIL_CONCURRENCY = 4;

/**
 * `Promise.all` over forty projects is forty requests at once: enough to be rate
 * limited by the thing being asked. This keeps a fixed number in flight and hands
 * the answers back in the order they were asked for.
 */
export async function mapWithLimit<T, R>(items: readonly T[], limit: number, run: (item: T, index: number) => Promise<R>): Promise<PromiseSettledResult<R>[]> {
  const size = Math.max(1, Math.round(limit));
  const results = new Array<PromiseSettledResult<R>>(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(size, items.length) }, async () => {
    for (;;) {
      const index = next++;
      if (index >= items.length) return;
      try {
        results[index] = { status: "fulfilled", value: await run(items[index]!, index) };
      } catch (reason) {
        results[index] = { status: "rejected", reason };
      }
    }
  });
  await Promise.all(workers);
  return results;
}

const reasonFor = (status: number, statusText: string, body: Record<string, unknown> | null): string => {
  if (typeof body?.error === "string") return body.error;
  /* An HTML or empty body at a 5xx means the function crashed before it could
     speak: say that, rather than passing on a status code with no meaning. */
  if (status >= 500) return `the Anything bridge answered ${status} without a message — the function itself failed`;
  if (status === 429) return "Anything is rate-limiting this key. The list is not empty; wait a minute and try again.";
  if (status === 401 || status === 403) return `${status}: Anything refused the key. The tab's diagnostics name what it holds — never its value.`;
  return `${status} ${statusText}`.trim();
};

const POST = async (path: string, signal?: AbortSignal, retry: RetryOptions = {}, useCache = true): Promise<Record<string, unknown>> => {
  const now = Date.now();
  const held = cache.get(path);
  if (useCache && held && now - held.at < CACHE_MS) return held.promise;

  const run = (async () => {
    const attempts = Math.max(1, retry.attempts ?? DEFAULT_RETRY.attempts);
    let last: Error = new Error("Anything did not answer.");
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      let status: number | "network" = "network";
      try {
        const response = await fetch("/api/anything", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ path }),
          ...(signal ? { signal } : {}),
        });
        status = response.status;
        const body = (await response.json().catch(() => null)) as Record<string, unknown> | null;
        if (response.ok) return body ?? {};
        last = new Error(reasonFor(response.status, response.statusText, body));
      } catch (problem) {
        /* An aborted request is the caller's choice, not a blip: never retried. */
        if (signal?.aborted) throw problem;
        last = new Error(problem instanceof Error ? problem.message : "Anything did not answer.");
      }
      const final = attempt === attempts - 1;
      if (final || !shouldRetry(status)) throw last;
      await pause(backoffDelay(attempt, retry));
    }
    throw last;
  })();

  if (useCache) {
    cache.set(path, { at: now, promise: run });
    /* A failed request must not be remembered as a failure for half a minute. */
    run.catch(() => cache.delete(path));
  }
  return run;
};

const text = (value: unknown, limit = 160): string =>
  typeof value === "string" ? value.trim().slice(0, limit) : "";

const httpsOnly = (value: unknown): string | undefined => {
  const raw = text(value, 400);
  return /^https:\/\/[^\s]+$/i.test(raw) ? raw : undefined;
};

/** The list endpoint's shape, made safe. */
export function parseProjects(raw: unknown): AnythingProject[] {
  const list = (raw as { projects?: unknown } | null)?.projects;
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: AnythingProject[] = [];
  for (const entry of list.slice(0, 100)) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Record<string, unknown>;
    const id = text(record.id, 64);
    const name = text(record.name, 80);
    if (!id || !name || seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      name,
      slug: typeof record.slug === "string" ? text(record.slug, 80) : null,
      organizationId: text(record.organizationId, 64),
      organizationName: text(record.organizationName, 80) || "Anything",
      createdAt: text(record.createdAt, 40),
      updatedAt: text(record.updatedAt, 40),
    });
  }
  return out;
}

/** One project's detail, made safe: unknown platforms collapse to "web". */
export function toApp(project: AnythingProject, info: AnythingProjectInfo | null): AnythingApp {
  const platform = info?.platform === "mobile" || info?.platform === "both" ? info.platform : "web";
  /* Every module, not the first screenful: the spaces are a map of what is
     inside an app, and a map that stops at 24 lies about the shape of it. The
     400 is a guard against a pathological response, not a display choice. */
  const names = Array.isArray(info?.files)
    ? info.files.map((file) => text(file?.name, 60)).filter(Boolean)
    : [];
  const modules = names.slice(0, 400);
  const url = httpsOnly(info?.latestPublishedUrl) ?? httpsOnly(info?.publishedUrls?.[0]);
  return {
    id: project.id,
    name: project.name,
    organizationName: project.organizationName,
    platform,
    modules,
    moduleCount: names.length,
    ...(url ? { url } : {}),
    updatedAt: project.updatedAt,
  };
}

export type AnythingList =
  | { ok: true; projects: AnythingProject[]; me: AnythingMe | null }
  | { ok: false; reason: string };

/**
 * Every project the key can open — the list on its own, no details.
 *
 * The detail call is what says what is *inside* a project, and it is one request
 * per project: doing that for a hundred projects before drawing a list is how a
 * tab takes a minute to appear. So the list comes first, and the contents are
 * read when somebody asks for them.
 */
export async function loadAnythingList(
  options: { signal?: AbortSignal; retry?: RetryOptions; refresh?: boolean } = {}
): Promise<AnythingList> {
  if (options.refresh) clearAnythingCache();
  let projects: AnythingProject[];
  try {
    projects = parseProjects(await POST(`${PROJECTS_PATH}?limit=100`, options.signal, options.retry));
  } catch (problem) {
    return { ok: false, reason: problem instanceof Error ? problem.message : "Anything did not answer." };
  }
  const me = await POST(ME_PATH, options.signal, options.retry)
    .then((raw) => raw as unknown as AnythingMe)
    .catch(() => null);
  return { ok: true, projects, me };
}

/** One project's contents, asked for on demand. */
export async function loadAnythingProject(
  project: AnythingProject,
  signal?: AbortSignal,
  retry?: RetryOptions
): Promise<{ ok: true; app: AnythingApp } | { ok: false; reason: string }> {
  try {
    const raw = await POST(`${PROJECT_PREFIX}${encodeURIComponent(project.id)}`, signal, retry);
    return { ok: true, app: toApp(project, raw as unknown as AnythingProjectInfo) };
  } catch (problem) {
    return { ok: false, reason: problem instanceof Error ? problem.message : "That project could not be read." };
  }
}

/**
 * Who you are, which projects you have, and what is inside each one.
 *
 * The list failing is the only fatal case; a detail that fails to load leaves an
 * app with its name and no modules, which is still worth putting in the space.
 */
export async function loadAnythingApps(
  options: { limit?: number; signal?: AbortSignal; retry?: RetryOptions; refresh?: boolean } = {}
): Promise<AnythingLoad> {
  if (options.refresh) clearAnythingCache();
  /* Twenty-four detail calls is already a slow first paint; forty is the cap for
     an account with more apps than that, and the rest are still listed by name. */
  const limit = Math.min(Math.max(options.limit ?? 8, 1), 40);
  let projects: AnythingProject[];
  try {
    projects = parseProjects(await POST(`${PROJECTS_PATH}?limit=100`, options.signal, options.retry));
  } catch (problem) {
    return { ok: false, reason: problem instanceof Error ? problem.message : "Anything did not answer." };
  }

  const me = await POST(ME_PATH, options.signal, options.retry)
    .then((raw) => raw as unknown as AnythingMe)
    .catch(() => null);

  const chosen = projects.slice(0, limit);
  /* Four at a time, not forty: an account with forty projects was opening forty
     sockets at once against one third-party key, which is how a "refresh" turns
     into a 429. */
  const details = await mapWithLimit(chosen, DETAIL_CONCURRENCY, async (project) => {
    const raw = await POST(`${PROJECT_PREFIX}${encodeURIComponent(project.id)}`, options.signal, options.retry);
    return raw as unknown as AnythingProjectInfo;
  });
  const apps = chosen.map((project, index) => {
    const result = details[index];
    return toApp(project, result?.status === "fulfilled" ? result.value : null);
  });
  return { ok: true, apps, me };
}

/**
 * The one write: send a brief to a project and start a revision.
 *
 * The prompt defaults to the SiteBuildup audit brief because that is what this
 * Studio has an opinion about; anything else can be passed in. The response is
 * Anything's own — a revision id and a thread — and it is treated like every
 * other shape that crossed the network: checked, and only then believed.
 */
export interface BriefSent {
  revisionId: string;
  threadId: string | null;
}

export async function sendBrief(
  projectId: string,
  prompt: string = APEX_AUDIT_BRIEF.prompt
): Promise<{ ok: true; sent: BriefSent } | { ok: false; reason: string }> {
  try {
    const response = await fetch("/api/anything", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-studio-action-token": actionToken() },
      body: JSON.stringify({ generate: { projectId, prompt } }),
    });
    const body = (await response.json().catch(() => null)) as Record<string, unknown> | null;
    if (!response.ok) {
      const said = typeof body?.error === "string" ? body.error : `${response.status} ${response.statusText}`.trim();
      return { ok: false, reason: said };
    }
    const revisionId = typeof body?.revisionId === "string" ? body.revisionId : "";
    const threadId = typeof body?.threadId === "string" ? body.threadId : null;
    if (!revisionId) {
      return { ok: false, reason: "Anything accepted the brief but sent back no revision id, so there is nothing to follow. Check the project on anything.com before sending again." };
    }
    return { ok: true, sent: { revisionId, threadId } };
  } catch (problem) {
    return { ok: false, reason: problem instanceof Error ? problem.message : "The brief could not be sent." };
  }
}
