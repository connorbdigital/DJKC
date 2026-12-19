import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";

/**
 * Writes `src/generated/timeline.json`: the repository's own history, as data.
 *
 * The Atlas already knows *what* everything is and *when* each file last changed.
 * This adds the third thing a person asks when something has gone wrong — **what
 * happened, in what order** — so an incident can be read beside the commit that
 * caused it and the commit that answered it.
 *
 * Two rules, both learned the hard way:
 *
 *   1. **The history is the source.** Nothing here is summarised by hand: the
 *      subjects are the real ones, the shas are the real ones, and a commit that
 *      is not in git cannot appear on the page.
 *   2. **The page must say when it was read.** A checked-in snapshot is a fact
 *      about a moment; `readAt` and `head` are written into the file so the page
 *      can say "as of" rather than pretending to be live.
 *
 * Run: `npm run timeline`.
 */
const root = path.resolve(import.meta.dirname ?? path.dirname(new URL(import.meta.url).pathname), "..", "..");

/** How much history to keep. Older than this stays in git; the page says so. */
const KEEP = 260;
/** A subject longer than this is a paragraph, not a line on a rail. */
const SUBJECT = 150;
/** The folders worth tagging a commit with — anything else is "root". */
const TRACKED = ["api", "crm", "commerce", "docs", "scripts", "src", "studio", "tests", ".github", "incoming"];

const git = (args: string[]): string =>
  execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

/** Whichever ref the page should describe: main if this checkout has it, else HEAD. */
function describeRef(): { ref: string; note: string } {
  for (const ref of ["origin/main", "main"]) {
    try {
      git(["rev-parse", "--verify", "--quiet", ref]);
      return { ref, note: ref };
    } catch {
      /* not in this checkout; try the next */
    }
  }
  return { ref: "HEAD", note: "this branch" };
}

const { ref, note } = describeRef();

const raw = git([
  "log",
  ref,
  "--no-merges",
  `--max-count=${KEEP}`,
  "--date=short",
  "--format=%x01%h%x1f%cs%x1f%s",
  "--name-only",
]);

interface Commit {
  sha: string;
  date: string;
  subject: string;
  files: number;
  folders: string[];
}

const commits: Commit[] = [];
let current: Commit | null = null;
for (const line of raw.split("\n")) {
  if (line.startsWith("\u0001")) {
    const [sha = "", date = "", subject = ""] = line.slice(1).split("\u001f");
    const clipped = subject.length > SUBJECT ? `${subject.slice(0, SUBJECT - 1).trimEnd()}…` : subject;
    current = { sha, date, subject: clipped, files: 0, folders: [] };
    commits.push(current);
    continue;
  }
  const file = line.trim();
  if (!file || !current) continue;
  current.files += 1;
  const top = file.includes("/") ? (file.split("/")[0] ?? "") : "";
  const folder = TRACKED.includes(top) ? top : "root";
  if (!current.folders.includes(folder)) current.folders.push(folder);
}

/* Every folder, not the first five: a filter built from a truncated list would
   quietly lose a folder, and a commit that touched nine things has nine. */
for (const commit of commits) commit.folders.sort((a, b) => a.localeCompare(b));

const total = Number(git(["rev-list", "--count", ref]).trim());
const head = git(["rev-parse", "--short", ref]).trim();
const first = commits.at(-1)?.date ?? "";
const last = commits[0]?.date ?? "";
const readAt = new Date().toISOString().slice(0, 10);

const payload = { ref: note, head, readAt, total, kept: commits.length, first, last, commits };
const target = path.join(root, "studio", "src", "generated", "timeline.json");
writeFileSync(target, `${JSON.stringify(payload)}\n`, "utf8");

console.log(
  `wrote ${path.relative(root, target)} — ${commits.length} of ${total} commits from ${note}, ${first} to ${last}, head ${head}`
);
