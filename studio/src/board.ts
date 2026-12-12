/**
 * The whiteboard: the todo lane as something you can move about with your hands.
 *
 * `resources.ts` is the truth — a list, written once, generated into
 * `docs/TODO.md`, read by the shelf and the Atlas. It is not a place to drag
 * things, and it should not become one: a list that moves when somebody's mouse
 * slips is a list nobody can cite.
 *
 * So this is a **view** of it. Notes are derived from the registry, given a place
 * on a board, and can be dragged between Now, Next and Later — but the move is a
 * change to the board's own saved layout, not to the registry. That keeps two
 * promises at once: the board is fun to use, and `docs/TODO.md` still says what it
 * said. When a change is real, it is made in `resources.ts`, in a commit, with a
 * test.
 *
 * Pure: no DOM, no storage, no React. The component does the dragging.
 */
import type { StudioTodo, TodoState } from "./resources";

export type Lane = "now" | "next" | "later";

export const LANES: Lane[] = ["now", "next", "later"];

export const LANE_LABEL: Record<Lane, string> = {
  now: "Now",
  next: "Next",
  later: "Later",
};

/** What a lane means, said once, so the board cannot be read as a ranking. */
export const LANE_NOTE: Record<Lane, string> = {
  now: "Blocking something else, or already broken.",
  next: "Worth doing in this stretch of work.",
  later: "Kept, deliberately, until something else lands.",
};

export interface BoardNote {
  id: string;
  title: string;
  body: string;
  lane: Lane;
  /** Position on the board, in board units (0–1 across, any height down). */
  x: number;
  y: number;
  effort: string;
  where: string;
  /** Where it came from: the registry, or a note somebody chalked on. */
  from: "registry" | "chalk";
}

export const laneOf = (state: TodoState): Lane => (state === "now" ? "now" : state === "next" ? "next" : "later");

/** A chalk note's id: stable for the same text, so typing it twice is one note. */
export function chalkId(text: string): string {
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) | 0;
  }
  return `chalk-${Math.abs(hash).toString(36)}`;
}

/**
 * The registry as notes. Positions are dealt out in a column per lane so the
 * board opens looking like a board rather than a pile, and every note keeps its
 * registry id, which is what makes "which one is this" answerable.
 */
export function notesFromTodos(todos: StudioTodo[], perColumn = 4): BoardNote[] {
  const counts: Record<Lane, number> = { now: 0, next: 0, later: 0 };
  return todos.map((todo) => {
    const lane = laneOf(todo.state);
    const index = counts[lane];
    counts[lane] += 1;
    return {
      id: todo.id,
      title: todo.title,
      body: todo.why,
      lane,
      x: index % perColumn,
      y: Math.floor(index / perColumn) + 0.12,
      effort: todo.effort,
      where: todo.where,
      from: "registry" as	const,
    };
  });
}

/** Move a note to another lane, keeping its place in the column stack. */
export function moveNote(notes: BoardNote[], id: string, lane: Lane): BoardNote[] {
  return notes.map((note) => (note.id === id && note.lane !== lane ? { ...note, lane, x: 0, y: 0.12 } : note));
}

/** Drag a note to a place on the board; the lane is the column it was dropped in. */
export function placeNote(notes: BoardNote[], id: string, lane: Lane, x: number, y: number): BoardNote[] {
  return notes.map((note) =>
    note.id === id
      ? { ...note, lane, x: Math.max(0, Math.min(0.92, x)), y: Math.max(0.06, Math.min(8, y)) }
      : note
  );
}

/** A note somebody typed. Empty text is not a note. */
export function addNote(notes: BoardNote[], text: string, lane: Lane = "now"): BoardNote[] {
  const clean = text.trim();
  if (!clean) return notes;
  const id = chalkId(clean);
  if (notes.some((note) => note.id === id)) return notes;
  return [...notes, { id, title: clean.length > 70 ? `${clean.slice(0, 69)}…` : clean, body: clean, lane, x: 0, y: 0.12, effort: "S", where: "studio", from: "chalk" }];
}

export function removeNote(notes: BoardNote[], id: string): BoardNote[] {
  return notes.filter((note) => note.id !== id);
}

/** How many are in each lane, for the column headers. */
export function boardCounts(notes: BoardNote[]): Record<Lane, number> {
  return {
    now: notes.filter((note) => note.lane === "now").length,
    next: notes.filter((note) => note.lane === "next").length,
    later: notes.filter((note) => note.lane === "later").length,
  };
}

/** Notes in one lane, in the order they sit on the board, top to bottom then left. */
export function laneNotes(notes: BoardNote[], lane: Lane): BoardNote[] {
  return notes
    .filter((note) => note.lane === lane)
    .sort((a, b) => a.y - b.y || a.x - b.x);
}

/**
 * What is saved. The registry's own notes are saved by id and lane only — the
 * title and the reason are read back from the registry, so a rewording there is
 * not undone by a stale board.
 */
export interface BoardState {
  version: 1;
  moved: { id: string; lane: Lane; x: number; y: number }[];
  chalk: { id: string; title: string; body: string; lane: Lane; x: number; y: number }[];
  strokes: { lane: Lane; colour: string; points: [number, number][] }[];
}

export const EMPTY_BOARD: BoardState = { version: 1, moved: [], chalk: [], strokes: [] };

export function toBoardState(notes: BoardNote[], strokes: BoardState["strokes"] = []): BoardState {
  return {
    version: 1,
    moved: notes.filter((note) => note.from === "registry").map((note) => ({ id: note.id, lane: note.lane, x: note.x, y: note.y })),
    chalk: notes
      .filter((note) => note.from === "chalk")
      .map((note) => ({ id: note.id, title: note.title, body: note.body, lane: note.lane, x: note.x, y: note.y })),
    strokes,
  };
}

/** Apply a saved board to the registry's notes. Unknown ids are ignored, not invented. */
export function applyBoard(notes: BoardNote[], state: BoardState | null): BoardNote[] {
  if (!state) return notes;
  const moved = new Map(state.moved.map((entry) => [entry.id, entry]));
  const next = notes.map((note) => {
    const entry = moved.get(note.id);
    return entry ? { ...note, lane: entry.lane, x: entry.x, y: entry.y } : note;
  });
  const chalk = state.chalk
    .filter((entry) => entry && typeof entry.title === "string" && LANES.includes(entry.lane))
    .map((entry) => ({ id: entry.id, title: entry.title, body: entry.body ?? entry.title, lane: entry.lane, x: entry.x ?? 0, y: entry.y ?? 0.12, effort: "S", where: "studio", from: "chalk" as const }));
  const known = new Set(next.map((note) => note.id));
  return [...next, ...chalk.filter((note) => !known.has(note.id))];
}

/** Reading a saved board, without trusting its shape. */
export function parseBoard(text: string): BoardState | null {
  try {
    const raw = JSON.parse(text) as Partial<BoardState>;
    if (!raw || typeof raw !== "object") return null;
    const lanes: Lane[] = ["now", "next", "later"];
    const moved = Array.isArray(raw.moved)
      ? raw.moved
          .filter((entry) => entry && typeof entry.id === "string" && lanes.includes(entry.lane as Lane))
          .map((entry) => ({ id: entry.id, lane: entry.lane as Lane, x: numberOr(entry.x, 0), y: numberOr(entry.y, 0.12) }))
      : [];
    /* A chalk note with no lane is somebody's note, not rubbish: it goes in Now
       rather than being thrown away. Losing a note is worse than filing it wrong. */
    const chalk = Array.isArray(raw.chalk)
      ? raw.chalk
          .filter((entry) => entry && typeof entry.title === "string")
          .map((entry) => ({
            id: typeof entry.id === "string" ? entry.id : chalkId(entry.title as string),
            title: entry.title as string,
            body: typeof entry.body === "string" ? entry.body : (entry.title as string),
            lane: (lanes.includes(entry.lane as Lane) ? entry.lane : "now") as Lane,
            x: numberOr(entry.x, 0),
            y: numberOr(entry.y, 0.12),
          }))
      : [];
    const strokes = Array.isArray(raw.strokes)
      ? raw.strokes
          .filter((stroke) => stroke && Array.isArray(stroke.points) && stroke.points.length > 1)
          .map((stroke) => ({
            lane: (lanes.includes(stroke.lane as Lane) ? stroke.lane : "now") as Lane,
            colour: typeof stroke.colour === "string" ? stroke.colour : "#e7e9f5",
            points: (stroke.points as [number, number][]).filter((point) => Array.isArray(point) && point.length === 2).slice(0, 600),
          }))
      : [];
    return { version: 1, moved, chalk, strokes };
  } catch {
    return null;
  }
}

const numberOr = (value: unknown, fallback: number): number => (typeof value === "number" && Number.isFinite(value) ? value : fallback);

/**
 * A chalk stroke, made cheaper without changing its shape.
 *
 * A pointer emits a point every few milliseconds and every one of them is a
 * number in storage; a minute of scribbling is thousands. Keeping the points that
 * turn a corner, and the ends, is enough for a line drawn at this size — and it
 * is what stops the saved board growing without limit.
 */
export function simplifyStroke(points: [number, number][], tolerance = 0.004): [number, number][] {
  if (points.length <= 2) return points.slice();
  const keep: [number, number][] = [points[0]!];
  let last = points[0]!;
  for (let index = 1; index < points.length - 1; index += 1) {
    const point = points[index]!;
    if (Math.abs(point[0] - last[0]) + Math.abs(point[1] - last[1]) >= tolerance) {
      keep.push(point);
      last = point;
    }
  }
  keep.push(points[points.length - 1]!);
  return keep;
}

/** A stroke as an SVG path, so the same data draws at any size. */
export function strokePath(points: [number, number][]): string {
  if (points.length === 0) return "";
  const [first, ...rest] = points;
  return `M ${first![0].toFixed(3)} ${first![1].toFixed(3)}` + rest.map((point) => ` L ${point[0].toFixed(3)} ${point[1].toFixed(3)}`).join("");
}

/** The board as Markdown, for copying into a plan. Same shape as the todo page. */
export function boardAsMarkdown(notes: BoardNote[]): string {
  const lines: string[] = ["# The board", ""];
  for (const lane of LANES) {
    const mine = laneNotes(notes, lane);
    lines.push(`## ${LANE_LABEL[lane]} (${mine.length})`, "");
    if (mine.length === 0) lines.push("_Nothing._", "");
    for (const note of mine) {
      lines.push(`- [ ] **${note.title}** (${note.effort}, ${note.where})`, `      ${note.body}`);
    }
    lines.push("");
  }
  return lines.join("\n").trimEnd();
}
