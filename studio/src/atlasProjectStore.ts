/**
 * The Atlas projects, somewhere better than one browser.
 *
 * What is stored is exactly what a person typed into the "add a project" form:
 * a label, a line, a link and a stack. It is not the Atlas, not the registry and
 * not a build — so the store is a small key-value document, not a database.
 *
 * Three rules, and each one is a decision:
 *
 * 1. **The browser is still the floor.** Every save also writes localStorage, so
 *    a LAN-less laptop, a KV that is down and a token nobody set all still leave
 *    a working Atlas. The store is an improvement, never a dependency.
 * 2. **A mismatch is never resolved by guessing.** If the cloud copy and the
 *    browser copy disagree, the person is shown both and picks; nothing is
 *    merged silently, because a project merged twice is a star in the wrong place.
 * 3. **The token never leaves this browser except as a header.** It is the same
 *    pattern as the Studio's other keys, and the shelf names it when it is absent.
 */

export const PROJECTS_KEY = "atlas:projects:v1";
export const TOKEN_KEY = "atlas:store-token";
export const ENDPOINT = "/api/atlas-projects";

import { parseCustomProjects, type CustomProject } from "./atlas";

/** The Atlas's own shape, because it already knows what a project must be. */
export type StoredProject = CustomProject;

export type StoreSource = "cloud" | "browser" | "empty";

export interface LoadedProjects {
  projects: StoredProject[];
  source: StoreSource;
  /** The browser's copy, when it differs from the cloud one. */
  conflict: StoredProject[] | null;
  /** One sentence for the panel. */
  note: string;
}

export interface SavedProjects {
  saved: StoreSource;
  note: string;
}

/** The token, if this browser has been told one. */
export function readToken(): string {
  try {
    return (window.localStorage.getItem(TOKEN_KEY) ?? "").trim();
  } catch {
    return "";
  }
}

export function writeToken(token: string): void {
  try {
    if (token.trim()) window.localStorage.setItem(TOKEN_KEY, token.trim());
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* Storage is a convenience here, never a requirement. */
  }
}

/** The browser's copy. Never throws: a blocked localStorage is `[]`. */
export function readBrowserProjects(raw?: string | null): StoredProject[] {
  let text: string | null = raw ?? null;
  if (text === null) {
    try {
      text = window.localStorage.getItem(PROJECTS_KEY);
    } catch {
      return [];
    }
  }
  if (!text) return [];
  try {
    const parsed = JSON.parse(text) as unknown;
    return normalise(parsed);
  } catch {
    return [];
  }
}

export function writeBrowserProjects(projects: StoredProject[]): void {
  try {
    window.localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  } catch {
    /* Storage is a convenience here, never a requirement. */
  }
}

/**
 * Whatever arrived, into the shape the Atlas draws.
 *
 * There is exactly one validator for an Atlas project and it already exists:
 * `parseCustomProjects` derives the id from the label, caps lengths, refuses a
 * label shorter than two characters and only accepts a link that is a path or
 * http(s). A second copy of those rules here would drift from the first, so this
 * calls that one — a hand-edited KV value and a typed project are the same risk.
 */
export function normalise(raw: unknown): StoredProject[] {
  const list = Array.isArray(raw) ? raw : [];
  return parseCustomProjects(list);
}

const same = (a: StoredProject[], b: StoredProject[]): boolean =>
  JSON.stringify([...a].sort((x, y) => x.id.localeCompare(y.id))) ===
  JSON.stringify([...b].sort((x, y) => x.id.localeCompare(y.id)));

/**
 * Load: asked of the cloud, fallen back to the browser, discrepancy reported.
 *
 * `fetchImpl` is injected so the rules can be tested without a network or a DOM.
 */
export async function loadProjects(options: {
  token?: string;
  browser?: StoredProject[];
  fetchImpl?: typeof fetch;
  note?: string;
} = {}): Promise<LoadedProjects> {
  const browser = options.browser ?? readBrowserProjects();
  const token = (options.token ?? readToken()).trim();
  const call = options.fetchImpl ?? fetch;

  if (!token) {
    return {
      projects: browser,
      source: browser.length ? "browser" : "empty",
      conflict: null,
      note: browser.length
        ? "These projects live in this browser only. Set ATLAS_STORE_TOKEN on the deployment and paste the same token here to have them follow you between machines."
        : "No projects yet. Add one and it is kept in this browser; set ATLAS_STORE_TOKEN to keep it everywhere.",
    };
  }

  try {
    const response = await call(ENDPOINT, {
      method: "GET",
      headers: { Accept: "application/json", "X-Atlas-Token": token },
    });
    if (!response.ok) {
      return {
        projects: browser,
        source: browser.length ? "browser" : "empty",
        conflict: null,
        note:
          response.status === 503
            ? "The cloud copy is not configured on this deployment (no KV or no token), so the browser copy is being used."
            : `The cloud copy answered ${response.status}, so the browser copy is being used. Nothing was changed.`,
      };
    }
    const body = (await response.json()) as { projects?: unknown };
    const cloud = normalise(body.projects);
    const conflict = browser.length && !same(cloud, browser) ? browser : null;
    return {
      /* On a mismatch the browser copy is what is shown, because it is the one
         this person made and can see. The cloud copy is not touched until they
         save, which is the only ordering where nothing disappears unannounced. */
      projects: conflict || !cloud.length ? browser : cloud,
      source: conflict ? "browser" : cloud.length ? "cloud" : browser.length ? "browser" : "empty",
      conflict,
      note: conflict
        ? `This browser has ${browser.length} project${browser.length === 1 ? "" : "s"} and the cloud copy has ${cloud.length}. Both are kept: the browser copy is shown, and saving puts it in the cloud. Nothing has been overwritten.`
        : cloud.length
          ? `${cloud.length} project${cloud.length === 1 ? "" : "s"}, kept outside this browser.`
          : "The cloud copy is empty.",
    };
  } catch {
    return {
      projects: browser,
      source: browser.length ? "browser" : "empty",
      conflict: null,
      note: "The cloud copy could not be reached, so the browser copy is being used. Nothing was changed.",
    };
  }
}

/**
 * Save: cloud if it will take it, browser always.
 *
 * The local write happens first and unconditionally, so a failed request is an
 * inconvenience rather than a loss.
 */
export async function saveProjects(
  projects: StoredProject[],
  options: { token?: string; fetchImpl?: typeof fetch } = {}
): Promise<SavedProjects> {
  writeBrowserProjects(projects);
  const token = (options.token ?? readToken()).trim();
  const call = options.fetchImpl ?? fetch;

  if (!token) {
    return { saved: "browser", note: "Saved in this browser. Set ATLAS_STORE_TOKEN to keep it everywhere." };
  }

  try {
    const response = await call(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Atlas-Token": token },
      body: JSON.stringify({ projects }),
    });
    if (!response.ok) {
      return {
        saved: "browser",
        note:
          response.status === 401
            ? "The studio refused the token, so this is saved in the browser only. Check ATLAS_STORE_TOKEN."
            : `The cloud copy answered ${response.status}; saved in this browser only.`,
      };
    }
    return { saved: "cloud", note: "Saved, and kept outside this browser." };
  } catch {
    return { saved: "browser", note: "The cloud copy could not be reached; saved in this browser only." };
  }
}
