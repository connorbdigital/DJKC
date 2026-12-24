/**
 * The chalkboard, standing in the Atlas.
 *
 * The board exists twice already: `board.ts` is the thing you drag notes on, and
 * `resources.ts` is the list those notes come from. What was missing is the one
 * the room needs — a **big board in the sky**, readable from where you are
 * standing, saying what is waiting on you in the same three lanes the tab uses.
 * A studio you fly through that never tells you what to do next is a diorama.
 *
 * This module is the layout, not the drawing: it decides what stands where on a
 * 16:9 board, how much of each note fits, and how many were left off. The engine
 * paints it, because a canvas belongs to the renderer and this belongs to a test.
 *
 * Two rules carried from the tab, so the two boards cannot disagree:
 *
 *   - the lanes and their labels are `board.ts`'s, and the notes are the registry's;
 *   - a board with twenty-seven notes does not show twenty-seven. It shows what a
 *     person can read standing up, and says how many it held back, because a board
 *     that quietly drops notes is a board that lies about the pile.
 */
import { LANES, LANE_LABEL, LANE_NOTE, boardCounts, notesFromTodos, type BoardNote, type Lane } from "./board";
import type { StudioTodo } from "./resources";

export interface BoardColumn {
  lane: Lane;
  label: string;
  note: string;
  /** Left edge and width, in board units (0–1 across the board). */
  x: number;
  width: number;
  count: number;
  /** How many notes this column is holding back. */
  hidden: number;
}

export interface BoardSlip {
  id: string;
  title: string;
  /** One line of the body, shortened to what fits on a slip. */
  body: string;
  effort: string;
  where: string;
  lane: Lane;
  /** Rect in board units: 0–1 across, 0–1 down. */
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Chalkboard {
  columns: BoardColumn[];
  slips: BoardSlip[];
  counts: Record<Lane, number>;
  /** What the header says, in one line. */
  title: string;
  subtitle: string;
  line: string;
  /** Notes that did not fit anywhere, all lanes together. */
  hidden: number;
}

const shorten = (text: string, max: number): string => {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).trimEnd()}…`;
};

/**
 * Lay the board out.
 *
 * Fixed geometry rather than a solver: three columns of equal width, slips of a
 * fixed height, top to bottom in the order `board.ts` already sorts them. A board
 * whose layout depends on its content is a board that changes every time a note is
 * added, and the one thing a board should be is in the same place tomorrow.
 */
export function chalkboard(todos: StudioTodo[], options: { perColumn?: number; boardName?: string } = {}): Chalkboard {
  const perColumn = Math.max(1, options.perColumn ?? 6);
  const notes = notesFromTodos(todos);
  const counts = boardCounts(notes);

  const margin = 0.03;
  const gutter = 0.02;
  const width = (1 - margin * 2 - gutter * (LANES.length - 1)) / LANES.length;

  const columns: BoardColumn[] = LANES.map((lane, index) => ({
    lane,
    label: LANE_LABEL[lane],
    note: LANE_NOTE[lane],
    x: margin + index * (width + gutter),
    width,
    count: counts[lane],
    hidden: Math.max(0, counts[lane] - perColumn),
  }));

  const slips: BoardSlip[] = [];
  for (const column of columns) {
    const mine = notes
      .filter((note): note is BoardNote => note.lane === column.lane)
      .sort((left, right) => left.y - right.y || left.x - right.x);
    const shown = mine.slice(0, perColumn);
    shown.forEach((note, index) => {
      const top = 0.2;
      const height = 0.09;
      const gap = 0.014;
      slips.push({
        id: note.id,
        title: shorten(note.title, 46),
        body: shorten(note.body, 78),
        effort: note.effort,
        where: note.where,
        lane: column.lane,
        x: column.x + 0.008,
        y: top + index * (height + gap),
        w: column.width - 0.016,
        h: height,
      });
    });
  }

  const hidden = slips.length ? notes.length - slips.length : 0;
  const line = `${counts.now} now, ${counts.next} next, ${counts.later} later — ${slips.length} chalked on the board${
    hidden > 0 ? `, ${hidden} held back so it can be read standing up` : ""
  }.`;

  return {
    columns,
    slips,
    counts,
    title: options.boardName ?? "What is waiting on you",
    subtitle: "Now, Next and Later — the registry, chalked. Nothing here moves unless a commit moves it.",
    line,
    hidden,
  };
}

/** The board as Markdown, for `docs/`, in the order the lanes are drawn. */
export function chalkboardAsMarkdown(board: Chalkboard): string {
  const lines = [`# ${board.title}`, "", board.subtitle, "", board.line, ""];
  for (const column of board.columns) {
    lines.push(`## ${column.label} — ${column.count}`, "", column.note, "");
    for (const slip of board.slips.filter((entry) => entry.lane === column.lane)) {
      lines.push(`- **${slip.title}** (${slip.effort}, ${slip.where}) — ${slip.body}`);
    }
    if (column.hidden) lines.push(`- … and ${column.hidden} more, held back on the board`);
    lines.push("");
  }
  return lines.join("\n");
}
