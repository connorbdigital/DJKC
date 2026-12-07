/**
 * The audit, as work.
 *
 * A failing check is not a todo until somebody decides it is: it has no owner, no
 * size and no place in the lane, and a checker that writes forty rows into a work
 * list is a checker people stop opening. So this module is deliberately narrow.
 * It turns **the failures of one page or one site** into entries shaped exactly
 * like `StudioTodo`, with:
 *
 *  - an id that names the check and the project, so the same failure audited
 *    twice does not become two rows (`seo:sitebuildup:canonical`);
 *  - the check's own `fix` line as the reason, because the engine already wrote
 *    the one action that turns a failure into a pass, and rewriting it is how two
 *    versions of the same advice start to disagree;
 *  - a size taken from the kind of work — a canonical is a line, a sitemap is a
 *    file, a structured-data block is an afternoon;
 *  - and a state: the three that block everything else go in `now`, the rest in
 *    `next`. A lane that is all `now` is the backlog this repository's own test
 *    refuses.
 *
 * The output is plain data and plain Markdown: paste it into the registry, or let
 * a script write `docs/AUDIT.md` from a run. Nothing here writes to the registry
 * itself — the todo page stays a reviewed file, not a log.
 */
import type { Check, Report } from "../../commerce/src/siteAudit";
import type { SiteReport } from "./siteWide";

export interface AuditTodo {
  /** `seo:<project>:<check>` — stable, so a second run updates rather than adds. */
  id: string;
  title: string;
  why: string;
  effort: "S" | "M" | "L";
  where: "studio" | "ops";
  state: "now" | "next" | "later";
  /** The project the failure belongs to, for grouping in a document. */
  project: string;
  check: string;
  group: string;
}

const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || "project";

/** How big each kind of fix really is. Not a guess: these are the shapes of the work. */
const EFFORT: Record<string, "S" | "M" | "L"> = {
  title: "S",
  description: "S",
  canonical: "S",
  "canonical-conflict": "S",
  lang: "S",
  alt: "M",
  "alt-site": "M",
  h1: "S",
  "robots-sitemap": "S",
  sitemap: "S",
  "sitemap-coverage": "M",
  "llms-file": "M",
  schema: "M",
  "image-size": "M",
  lazy: "M",
  freshness: "M",
  stale: "M",
  "duplicate-titles": "M",
  "duplicate-descriptions": "M",
  orphans: "M",
  depth: "M",
  thin: "L",
  hreflang: "M",
};

/** The three that make everything else pointless until they are done. */
const BLOCKING = new Set(["canonical", "canonical-conflict", "title", "h1", "noindex", "sitemap"]);

export function todosFromReport(project: string, report: Report): AuditTodo[] {
  return report.checks
    .filter((check) => check.verdict === "fail")
    .map((check) => todoFromCheck(project, check));
}

export function todosFromSite(project: string, report: SiteReport): AuditTodo[] {
  return report.checks
    .filter((check) => check.verdict === "fail")
    .map((check) =>
      todoFromCheck(project, {
        id: check.id,
        group: "seo",
        name: check.name,
        verdict: check.verdict,
        evidence: check.evidence,
        fix: check.fix,
      } as Check)
    );
}

function todoFromCheck(project: string, check: Check): AuditTodo {
  return {
    id: `${slug(check.group)}:${slug(project)}:${slug(check.id)}`,
    title: `${project}: ${check.name.charAt(0).toLowerCase()}${check.name.slice(1)}`,
    why: `${check.evidence}. ${check.fix}`,
    effort: EFFORT[check.id] ?? "M",
    where: "studio",
    state: BLOCKING.has(check.id) ? "now" : "next",
    project,
    check: check.id,
    group: check.group,
  };
}

/**
 * What is new, given what the lane already has.
 *
 * Auditing twice must not double the list. Ids that the registry already holds —
 * or that were already generated in this run — are dropped, and the caller is
 * told how many, so a report can say "3 new, 9 already in the lane".
 */
export function freshTodos(existing: Iterable<string>, additions: AuditTodo[]): { fresh: AuditTodo[]; known: number } {
  const seen = new Set(existing);
  const fresh: AuditTodo[] = [];
  let known = 0;
  for (const todo of additions) {
    if (seen.has(todo.id)) {
      known += 1;
      continue;
    }
    seen.add(todo.id);
    fresh.push(todo);
  }
  return { fresh, known };
}

/** The entries as the TypeScript that goes in `resources.ts`. */
export function todosAsSource(todos: AuditTodo[]): string {
  return todos
    .map(
      (todo) =>
        `  {\n    id: ${JSON.stringify(todo.id)},\n    title: ${JSON.stringify(todo.title)},\n    why: ${JSON.stringify(todo.why)},\n    effort: ${JSON.stringify(todo.effort)},\n    where: ${JSON.stringify(todo.where)},\n    state: ${JSON.stringify(todo.state)},\n  },`
    )
    .join("\n");
}

/** The entries as Markdown, for a document or a message. */
export function todosAsMarkdown(todos: AuditTodo[], heading = "What the audit found"): string {
  if (!todos.length) return `## ${heading}\n\nNothing failing. That is the whole finding.\n`;
  const byProject = new Map<string, AuditTodo[]>();
  for (const todo of todos) byProject.set(todo.project, [...(byProject.get(todo.project) ?? []), todo]);
  const lines = [`## ${heading}`, ""];
  for (const [project, entries] of byProject) {
    lines.push(`### ${project}`, "");
    for (const entry of entries) {
      lines.push(`- [ ] **${entry.title}** (${entry.effort}, ${entry.state})`);
      lines.push(`      ${entry.why}`);
      lines.push(`      \`${entry.id}\``);
    }
    lines.push("");
  }
  const now = todos.filter((todo) => todo.state === "now").length;
  lines.push(`${todos.length} items · ${now} that block the rest. Ids are stable: a second audit updates these rather than adding more.`);
  return lines.join("\n");
}

/** One line for a header: how many, how big, how much is new. */
export function describeTodos(todos: AuditTodo[], known = 0): string {
  if (!todos.length) return known ? `Every one of the ${known} findings is already in the lane.` : "Nothing failing.";
  const small = todos.filter((todo) => todo.effort === "S").length;
  return `${todos.length} new finding${todos.length === 1 ? "" : "s"}${known ? ` (${known} already in the lane)` : ""} — ${small} of them a ${small === 1 ? "line" : "few lines"}.`;
}
