/**
 * AEO and GEO findings, in the same lane as the SEO ones.
 *
 * The site audit learned this lesson first: a score is not work. A fix line with
 * no id, no size and no place in the lane is a sentence somebody reads once. The
 * todo emitter already solved it for search engines — stable ids, blocking work
 * first, deduplicated across runs — and the two engines that quote deserve the
 * same treatment rather than a second, differently-shaped list.
 *
 * So this borrows `AuditTodo` exactly and prefixes the check id with the engine
 * (`aeo:answer-first`, `geo:prices`), which means one project can fail both and
 * the lane can tell them apart, and a second run updates rather than duplicates.
 */
import type { AnswerCheck, AnswerReport, Engine } from "./aeoGeo";
import { answerAudit } from "./aeoGeo";
import type { AuditTodo } from "./auditTodos";

const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || "project";

/**
 * What each fix really costs. A price is a number somebody has to decide; a
 * question heading is a rewrite of a line; a source is a decision about what you
 * are willing to stand behind.
 */
const EFFORT: Record<string, "S" | "M" | "L"> = {
  "answer-first": "S",
  "question-headings": "S",
  definition: "S",
  faq: "M",
  steps: "M",
  quotable: "M",
  "questions-answered": "S",
  prices: "S",
  dates: "S",
  "contact-facts": "S",
  address: "S",
  sources: "M",
  publisher: "S",
  "schema-types": "M",
  measures: "S",
  table: "L",
  llms: "M",
  readable: "L",
};

/** The checks that block the rest: an engine cannot quote a page it cannot read. */
const BLOCKING = new Set(["readable", "answer-first", "definition"]);

/** The fix as the todo's reason, with why this engine cares attached. */
function whyFor(check: AnswerCheck): string {
  const engine =
    check.engine === "aeo"
      ? "An answer engine quotes the first passage that answers the question, so this is the shape it looks for."
      : "A generative engine repeats facts it can check and hedges the rest, so this is what makes the facts usable.";
  return `${check.fix} ${engine} What the page does now: ${check.evidence}`;
}

/** The failures of one page, as entries shaped exactly like `StudioTodo`. */
export function todosFromAnswer(report: AnswerReport, project: string): AuditTodo[] {
  const name = slug(project);
  return report.checks
    .filter((check) => check.verdict === "fail")
    .map((check) => {
      const prefix: Engine = check.engine;
      return {
        id: `${prefix}:${name}:${check.id}`,
        title: `${name}: ${check.name}`,
        why: whyFor(check),
        effort: EFFORT[check.id] ?? "M",
        where: "studio" as const,
        state: BLOCKING.has(check.id) ? ("now" as const) : ("next" as const),
        project: name,
        check: check.id,
        group: prefix,
      };
    });
}

/** The same, straight from HTML, when a caller has a page and not a report. */
export function todosFromPage(html: string, url: string, project: string): AuditTodo[] {
  return todosFromAnswer(answerAudit({ url, html }), project);
}

/** The findings as the sentence a Copy button reports back. */
export function describeAnswerTodos(todos: AuditTodo[]): string {
  if (todos.length === 0) return "Nothing failing, so nothing to add.";
  const now = todos.filter((todo) => todo.state === "now").length;
  const aeo = todos.filter((todo) => todo.group === "aeo").length;
  const geo = todos.length - aeo;
  return `${todos.length} to add: ${aeo} answer-engine, ${geo} generative, ${now} blocking.`;
}
