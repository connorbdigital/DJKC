/**
 * The repository's history, as data the Atlas can draw.
 *
 * `scripts/write-timeline.mts` writes `generated/timeline.json` from `git log`, and
 * this reads it. Two readers, one file — the same arrangement as `dates.json`, and
 * for the same reason: a page that recomputed history in the browser would need the
 * network, and a page that guessed at it would be fiction.
 *
 * The interesting case is not a list of commits. It is that an incident and the
 * commit that caused it are the same event seen twice, and nobody has a good place
 * to put them next to each other. Here they are the same rail: an incident is a
 * marker on the commit, and the commit is the marker's address.
 */

import { INCIDENTS, type Incident } from "./dataBoundary";

export interface Commit {
  /** Short sha, as git prints it. */
  sha: string;
  /** `YYYY-MM-DD`, in the author's date, which is what a person means by "when". */
  date: string;
  subject: string;
  /** How many files the commit touched. */
  files: number;
  /** Top-level folders it touched, or `root` for a file at the top. */
  folders: string[];
}

export interface TimelineFile {
  /** Which ref was read: `origin/main` in CI, `this branch` if there was no main. */
  ref: string;
  head: string;
  /** The day `npm run timeline` was last run. A snapshot, and the page says so. */
  readAt: string;
  /** Commits in the repository. */
  total: number;
  /** Commits kept in this file. */
  kept: number;
  first: string;
  last: string;
  commits: Commit[];
}

const files = import.meta.glob("./generated/timeline.json", { eager: true, import: "default" }) as Record<
  string,
  TimelineFile
>;

/** Empty rather than invented: a checkout without the generated file has no history
 *  to show, and a page that made some up would be worse than a page that says so. */
const EMPTY: TimelineFile = { ref: "no history read", head: "", readAt: "", total: 0, kept: 0, first: "", last: "", commits: [] };

export const TIMELINE: TimelineFile = files["./generated/timeline.json"] ?? EMPTY;
export const COMMITS: Commit[] = TIMELINE.commits;

/** Newest first, which is how git gives them and how a rail reads. */
export function commitHref(sha: string): string {
  return `https://github.com/connorbdigital/DJKC/commit/${sha}`;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** `2026-12-17` as `17 December 2026`, without a timezone in sight. */
export function dayLabel(date: string): string {
  const [year = "", month = "", day = ""] = date.split("-");
  const name = MONTHS[Number(month) - 1] ?? month;
  return `${Number(day)} ${name} ${year}`;
}

/** `2026-12` as `December 2026`. */
export function monthLabel(month: string): string {
  const [year = "", index = ""] = month.split("-");
  return `${MONTHS[Number(index) - 1] ?? index} ${year}`;
}

export interface MonthGroup {
  month: string;
  label: string;
  commits: Commit[];
}

/** The rail, grouped by month — the unit a person remembers a piece of work in. */
export function months(commits: Commit[] = COMMITS): MonthGroup[] {
  const groups: MonthGroup[] = [];
  for (const commit of commits) {
    const month = commit.date.slice(0, 7);
    const last = groups.at(-1);
    if (last && last.month === month) last.commits.push(commit);
    else groups.push({ month, label: monthLabel(month), commits: [commit] });
  }
  return groups;
}

/** Every folder a commit has touched, with how many commits touched it. */
export function folderCounts(commits: Commit[] = COMMITS): { folder: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const commit of commits) {
    for (const folder of commit.folders) counts.set(folder, (counts.get(folder) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([folder, count]) => ({ folder, count }))
    .sort((a, b) => b.count - a.count || a.folder.localeCompare(b.folder));
}

/** One line for the top of the page, with the size of the window in it. */
export function timelineLine(timeline: TimelineFile = TIMELINE): string {
  if (!timeline.kept) return "No history has been read into this build yet — run `npm run timeline`.";
  return `${timeline.kept} of ${timeline.total} commits, read from ${timeline.ref} on ${dayLabel(timeline.readAt)}, ${dayLabel(timeline.first)} to ${dayLabel(timeline.last)}.`;
}

export interface Anchor {
  incident: Incident;
  /** The commits the incident names, as commits this file actually holds. */
  commits: Commit[];
  /** Shas the incident names that the window does not hold. */
  missing: string[];
}

/**
 * The incidents, joined to their commits.
 *
 * A sha named by an incident but not in the window is reported as missing rather
 * than dropped: "this happened before the part of the history on this page" is a
 * different sentence from "this never happened", and only one of them is true.
 */
export function anchors(incidents: Incident[] = INCIDENTS, commits: Commit[] = COMMITS): Anchor[] {
  const byId = new Map(commits.map((commit) => [commit.sha, commit]));
  return incidents.map((incident) => {
    const named = incident.commits ?? [];
    return {
      incident,
      commits: named.map((sha) => byId.get(sha)).filter((commit): commit is Commit => Boolean(commit)),
      missing: named.filter((sha) => !byId.has(sha)),
    };
  });
}

/** The commits that touched one folder, newest first. */
export function inFolder(folder: string, commits: Commit[] = COMMITS): Commit[] {
  return commits.filter((commit) => commit.folders.includes(folder));
}

/**
 * Search the window.
 *
 * Three ways in, because there are three ways a person remembers a commit: by what
 * it said, by its sha (somebody pasted it to them), or by which folder it was in.
 * Case is ignored and nothing is fuzzed — a search that guesses finds the wrong
 * commit in the same tone as the right one.
 */
export function searchCommits(query: string, commits: Commit[] = COMMITS): Commit[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return commits;
  return commits.filter(
    (commit) =>
      commit.subject.toLowerCase().includes(needle) ||
      commit.sha.toLowerCase().startsWith(needle) ||
      commit.folders.some((folder) => folder.toLowerCase().includes(needle))
  );
}

export interface MonthActivity {
  month: string;
  label: string;
  commits: number;
  files: number;
}

/** Commits per month, oldest first — a bar chart reads left to right. */
export function activity(commits: Commit[] = COMMITS): MonthActivity[] {
  const seen = new Map<string, MonthActivity>();
  for (const commit of commits) {
    const month = commit.date.slice(0, 7);
    const entry = seen.get(month) ?? { month, label: monthLabel(month), commits: 0, files: 0 };
    entry.commits += 1;
    entry.files += commit.files;
    seen.set(month, entry);
  }
  return [...seen.values()].sort((a, b) => a.month.localeCompare(b.month));
}

export interface FolderSpan {
  folder: string;
  count: number;
  files: number;
  /** The newest commit in the folder, and the oldest one this window holds. */
  latest?: Commit;
  earliest?: Commit;
}

/** When a folder was last touched, and how far back this window can see. */
export function folderSpan(folder: string, commits: Commit[] = COMMITS): FolderSpan {
  const found = inFolder(folder, commits);
  return {
    folder,
    count: found.length,
    files: found.reduce((total, commit) => total + commit.files, 0),
    latest: found[0],
    earliest: found.at(-1),
  };
}

/** Every sha an incident pins, so the rail can mark them without a second join. */
export function pinnedShas(incidents: Incident[] = INCIDENTS): Set<string> {
  return new Set(incidents.flatMap((incident) => incident.commits ?? []));
}
