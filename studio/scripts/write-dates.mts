import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";

/**
 * Writes `src/generated/dates.json`: the last commit date of every file.
 *
 * The Atlas needs one thing the code cannot infer — **when** — so it asks git
 * rather than a person. One `git log` call, one map, and every node backed by
 * files can say how old it is. A file git has never seen is simply absent, and
 * the Atlas treats absent as "unknown", never as "today".
 *
 * Run: `npm run dates`, and again whenever the space should know about a change.
 * CI does not run it: a date is a fact about the repository, and the checked-in
 * file is the one the build reads.
 */
const root = path.resolve(import.meta.dirname ?? path.dirname(new URL(import.meta.url).pathname), "..", "..");

const raw = execFileSync(
  "git",
  ["log", "--format=%cs", "--name-only", "--no-merges", "--", "."],
  { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
);

const dates: Record<string, string> = {};
let current = "";
for (const line of raw.split("\n")) {
  const trimmed = line.trim();
  if (!trimmed) continue;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    current = trimmed;
    continue;
  }
  /* `git log` is newest first, so the first date a path appears with is its latest. */
  if (current && !dates[trimmed]) dates[trimmed] = current;
}

const sorted = Object.fromEntries(Object.entries(dates).sort(([a], [b]) => a.localeCompare(b)));
const target = path.join(root, "studio", "src", "generated", "dates.json");
writeFileSync(target, `${JSON.stringify(sorted, null, 0)}\n`, "utf8");

const newest = Object.values(sorted).sort().at(-1) ?? "none";
console.log(`wrote ${path.relative(root, target)} — ${Object.keys(sorted).length} files, newest ${newest}`);
