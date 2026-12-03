/**
 * What is live, and from which commit.
 *
 * The one question the Studio kept having to ask somebody else, answered from
 * Vercel's own deployments endpoint. Nothing here talks to the network: the
 * handler does that and hands a parsed record in, so every rule below — what a
 * state means in a sentence, which deployment is *the* production one, how old
 * is old — is tested without a key and without a deploy.
 *
 * Two things are deliberately conservative:
 *
 * - A project is only "live from <commit>" when a *production* deployment
 *   reached READY. A preview build that passed is not production, and saying so
 *   would be the most expensive kind of wrong answer this page can give.
 * - A newer deployment that is still building does not replace the one that is
 *   serving. Both are reported: "live from abc123, building def456".
 */

/** The three projects this repository deploys, and what each one is. */
export const DEPLOY_PROJECTS = [
  { name: "djkc", what: "The band's site: house music, booking, the nineteen pages." },
  { name: "ecommerce", what: "The shop: catalogue, basket, Stripe checkout, the counter." },
  { name: "studio", what: "This Studio, its API routes and the Atlas." },
] as const;

export type DeployState = "queued" | "building" | "live" | "failed" | "cancelled" | "unknown";

/** Vercel's words, translated once. */
const STATE_WORDS: Record<string, DeployState> = {
  QUEUED: "queued",
  INITIALIZING: "building",
  BUILDING: "building",
  READY: "live",
  ERROR: "failed",
  CANCELED: "cancelled",
  CANCELLED: "cancelled",
};

/** One deployment, as the page shows it. */
export interface DeployRow {
  id: string;
  project: string;
  state: DeployState;
  /** The sentence, not the enum: "live since 09:12" beats "READY". */
  words: string;
  production: boolean;
  /** Seven characters, because that is what a person pastes into GitHub. */
  commit: string | null;
  branch: string | null;
  message: string | null;
  /** The URL a person can open, without a scheme. */
  url: string | null;
  at: number;
  age: string;
}

/** What each project is doing, in one line, for the top of the page. */
export interface ProjectState {
  project: string;
  what: string;
  /** The production deployment that is serving, if there is one. */
  live: DeployRow | null;
  /** A newer production deployment that has not finished. */
  arriving: DeployRow | null;
  /** The newest deployment of any kind, failed or not. */
  latest: DeployRow | null;
  /** One sentence that answers "is production live, and from which commit". */
  sentence: string;
}

export function stateWord(state: unknown): DeployState {
  if (typeof state !== "string") return "unknown";
  return STATE_WORDS[state.toUpperCase()] ?? "unknown";
}

/** "3 hours ago" — coarse on purpose; a build page does not need seconds. */
export function ageOf(at: number, now: number): string {
  if (!Number.isFinite(at) || at <= 0) return "at an unknown time";
  const seconds = Math.max(0, Math.floor((now - at) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months === 1 ? "" : "s"} ago`;
}

function text(value: unknown, max = 200): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.length > max ? `${trimmed.slice(0, max - 1)}…` : trimmed;
}

function num(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) return Number(value);
  return 0;
}

/**
 * One raw deployment → one row. Accepts `unknown` because it is reading a
 * vendor's JSON, and a shape change upstream should produce "at an unknown
 * time" rather than a crash on the page that answers "is it live".
 */
export function normaliseDeploy(raw: unknown, now: number): DeployRow | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const meta = (record.meta && typeof record.meta === "object" ? record.meta : {}) as Record<string, unknown>;
  const id = text(record.uid) ?? text(record.id);
  if (!id) return null;
  const project = text(record.name) ?? null;
  if (!project) return null;

  const state = stateWord(record.state ?? record.readyState);
  /* `ready` is the finish time; `created` the start. Age is from the finish when
     there is one, because "live 3 minutes ago" is the useful number. */
  const at = num(record.ready) || num(record.created) || num(record.createdAt);
  const commit =
    text(meta.githubCommitSha, 40)?.slice(0, 7) ?? null;
  const target = text(record.target) ?? null;
  const production = target === "production";
  const url = text(record.url, 120)?.replace(/^https?:\/\//, "") ?? null;

  const words =
    state === "live"
      ? production
        ? `live${at ? ` since ${new Date(at).toISOString().slice(11, 16)} UTC` : ""}`
        : "built, and it is a preview"
      : state === "building"
        ? "building now"
        : state === "queued"
          ? "waiting to build"
          : state === "failed"
            ? "failed"
            : state === "cancelled"
              ? "cancelled before it finished"
              : "in a state this page does not recognise";

  return {
    id,
    project,
    state,
    words,
    production,
    commit,
    branch: text(meta.githubCommitRef, 60),
    message: text(meta.githubCommitMessage, 120),
    url,
    at,
    age: ageOf(at, now),
  };
}

/** Every deployment worth showing, newest first, with the noise dropped. */
export function normaliseDeployments(raw: unknown, now: number, limit = 30): DeployRow[] {
  const record = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const list = Array.isArray(record.deployments) ? record.deployments : Array.isArray(raw) ? raw : [];
  return list
    .map((entry) => normaliseDeploy(entry, now))
    .filter((row): row is DeployRow => row !== null)
    .sort((a, b) => b.at - a.at)
    .slice(0, limit);
}

/**
 * The whole page's worth of meaning: three projects, each with the production
 * deployment that is serving and any that are on their way.
 *
 * A failed production build is *not* a dead site — Vercel keeps the last good
 * deployment serving — so the sentence says "still live from <commit>" and the
 * failure is named separately. That distinction is the entire value of the page.
 */
export function projectStates(rows: DeployRow[], now: number): ProjectState[] {
  return DEPLOY_PROJECTS.map((project) => {
    const mine = rows.filter((row) => row.project === project.name);
    const production = mine.filter((row) => row.production);
    const live = production.find((row) => row.state === "live") ?? null;
    const arriving = production.find((row) => row.state === "building" || row.state === "queued") ?? null;
    const latest = mine[0] ?? null;

    let sentence: string;
    if (live && arriving) {
      sentence = `Live from ${live.commit ?? "an unnamed commit"} (${live.age}); ${arriving.commit ?? "a newer build"} is building now.`;
    } else if (live) {
      sentence = `Live from ${live.commit ?? "an unnamed commit"}, ${live.age}.`;
    } else if (arriving) {
      sentence = `Nothing live yet${latest?.state === "failed" ? `, and the last attempt failed` : ""}; ${arriving.commit ?? "a build"} is working now.`;
    } else if (latest?.state === "failed") {
      sentence = `The last production build failed ${latest.age}. Nothing in production is serving a commit this page knows about — check Vercel before assuming the site is current.`;
    } else if (latest) {
      sentence = `No production deployment found; the newest is a preview from ${latest.age}.`;
    } else {
      sentence = "No deployment of this project has been recorded.";
    }

    /* A production build older than a fortnight is worth noticing: it means
       nothing has shipped, which is a fact about the fortnight, not the build. */
    if (live && now - live.at > 14 * 24 * 3600 * 1000) {
      sentence += ` That is more than a fortnight — nothing has shipped since.`;
    }

    return { project: project.name, what: project.what, live, arriving, latest, sentence };
  });
}

/** The honest sentence when the deployment's token is missing. */
export const NOT_CONFIGURED =
  "The Studio deploys through Vercel, but this deployment is not allowed to ask Vercel anything: set VERCEL_TOKEN on the studio project (a Vercel → Account → Tokens token, read scope is enough) and this page answers with the three projects and their commits. Until then it cannot tell a live commit from a stale one, so it says so rather than guessing.";
