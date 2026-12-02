/**
 * The lane, and the two things a lane is for: finishing something and starting
 * the next thing.
 *
 * The Studio is a browser, so it cannot mark a todo landed — that is a pull
 * request. What it *can* do is stop pretending: ticking here records "I have
 * dealt with this" in this browser, keeps the node visible in the space, and
 * hands over the exact line the changelog wants plus the brief the Agent tab
 * wants. Nothing is deleted, and nothing claims to be merged.
 */
import type { StudioTodo, TodoState } from "./resources";

export const DONE_KEY = "atlas:todos-done";
/** Where the Agent tab looks for a brief somebody sent it from the Atlas. */
export const SEED_KEY = "draft:seed";

const STATE_ORDER: Record<TodoState, number> = { now: 0, next: 1, later: 2 };
const EFFORT_ORDER: Record<StudioTodo["effort"], number> = { S: 0, M: 1, L: 2 };

/** A stored list that no longer parses is an empty list, not a crash. */
export function parseDone(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((entry): entry is string => typeof entry === "string" && entry.length > 0))];
  } catch {
    return [];
  }
}

export function toggleDone(done: string[], id: string): string[] {
  return done.includes(id) ? done.filter((entry) => entry !== id) : [...done, id];
}

export interface Lane {
  /** Still to do, in the order a person would do them. */
  open: StudioTodo[];
  /** Ticked in this browser, which is not the same as landed. */
  done: StudioTodo[];
  byState: Record<TodoState, number>;
  /** The one to pick up: soonest state, smallest effort, earliest in the list. */
  nextUp: StudioTodo | null;
}

/**
 * The order is deliberate: what is due now before what is next, and within a
 * state the small things first, because a lane sorted by nothing is a list.
 */
export function laneOf(todos: StudioTodo[], done: string[]): Lane {
  const ticked = new Set(done);
  const open = todos
    .filter((todo) => !ticked.has(todo.id))
    .slice()
    .sort((a, b) => STATE_ORDER[a.state] - STATE_ORDER[b.state] || EFFORT_ORDER[a.effort] - EFFORT_ORDER[b.effort]);
  const byState = { now: 0, next: 0, later: 0 } as Record<TodoState, number>;
  for (const todo of open) byState[todo.state] += 1;
  return {
    open,
    done: todos.filter((todo) => ticked.has(todo.id)),
    byState,
    nextUp: open[0] ?? null,
  };
}

/** The line `docs/TODO.md` wants, in the shape `LANDED` already uses. */
export function landedLine(todo: StudioTodo, ref = "#000", date = new Date().toISOString().slice(0, 10)): string {
  return `- **${todo.title}** — ${ref}, ${date}\n      ${todo.why}`;
}

/** The lane as text, for pasting into an issue or handing to the Agent tab. */
export function laneText(todos: StudioTodo[], done: string[]): string {
  const lane = laneOf(todos, done);
  const lines = [
    `# The lane — ${lane.open.length} open, ${lane.done.length} ticked but not landed`,
    "",
    `Now: ${lane.byState.now} · Next: ${lane.byState.next} · Later: ${lane.byState.later}`,
    "",
    ...lane.open.map(
      (todo, index) => `${index + 1}. [${todo.state}/${todo.effort}/${todo.where}] ${todo.title}\n   ${todo.why}`
    ),
  ];
  return `${lines.join("\n")}\n`;
}
