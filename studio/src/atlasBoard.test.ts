import { describe, expect, it } from "vitest";
import { chalkboard, chalkboardAsMarkdown } from "./atlasBoard";
import { boardCounts, notesFromTodos, type Lane } from "./board";
import { TODOS } from "./resources";

const counts = boardCounts(notesFromTodos(TODOS));

describe("the board in the sky", () => {
  it("carries the same three lanes, with the same labels, as the tab", () => {
    const board = chalkboard(TODOS);
    expect(board.columns.map((column) => column.lane)).toEqual(["now", "next", "later"]);
    expect(board.columns.map((column) => column.label)).toEqual(["Now", "Next", "Later"]);
  });

  it("counts what the registry counts", () => {
    const board = chalkboard(TODOS);
    expect(board.counts).toEqual(counts);
    for (const column of board.columns) expect(column.count).toBe(counts[column.lane as Lane]);
  });

  it("shows what a person can read standing up, and says how much it held back", () => {
    const board = chalkboard(TODOS, { perColumn: 4 });
    expect(board.slips.length).toBeLessThanOrEqual(12);
    expect(board.hidden).toBeGreaterThan(0);
    expect(board.line).toContain("held back");
    const held = board.columns.reduce((total, column) => total + column.hidden, 0);
    expect(held).toBe(board.hidden);
  });

  it("keeps every slip inside its column and on the board", () => {
    const board = chalkboard(TODOS);
    for (const slip of board.slips) {
      const column = board.columns.find((entry) => entry.lane === slip.lane)!;
      expect(slip.x).toBeGreaterThanOrEqual(column.x);
      expect(slip.x + slip.w).toBeLessThanOrEqual(column.x + column.width);
      expect(slip.y).toBeGreaterThan(0);
      expect(slip.y + slip.h).toBeLessThanOrEqual(1);
    }
  });

  it("does not let two slips in a lane overlap", () => {
    const board = chalkboard(TODOS, { perColumn: 8 });
    for (const lane of ["now", "next", "later"] as Lane[]) {
      const slips = board.slips.filter((slip) => slip.lane === lane).sort((left, right) => left.y - right.y);
      for (let index = 1; index < slips.length; index += 1) {
        expect(slips[index]!.y).toBeGreaterThanOrEqual(slips[index - 1]!.y + slips[index - 1]!.h);
      }
    }
  });

  it("shortens a note rather than letting it run off the board", () => {
    const board = chalkboard(TODOS);
    for (const slip of board.slips) {
      expect(slip.title.length).toBeLessThanOrEqual(47);
      expect(slip.body.length).toBeLessThanOrEqual(79);
    }
  });

  it("keeps the note's own id, so a slip can be traced to the registry", () => {
    const board = chalkboard(TODOS);
    const ids = new Set(TODOS.map((todo) => todo.id));
    for (const slip of board.slips) expect(ids.has(slip.id)).toBe(true);
  });

  it("is the same board tomorrow: same layout for the same notes", () => {
    expect(chalkboard(TODOS)).toEqual(chalkboard(TODOS));
  });

  it("says what it did in one line", () => {
    const board = chalkboard(TODOS);
    expect(board.line).toContain(`${counts.now} now`);
    expect(board.line).toContain(`${counts.next} next`);
    expect(board.line).toContain(`${counts.later} later`);
  });

  it("writes the lanes and the held-back count into the document", () => {
    const markdown = chalkboardAsMarkdown(chalkboard(TODOS, { perColumn: 2 }));
    expect(markdown).toContain("# What is waiting on you");
    expect(markdown).toContain("## Now —");
    expect(markdown).toContain("held back on the board");
  });

  it("survives an empty registry without inventing a board", () => {
    const board = chalkboard([]);
    expect(board.slips).toHaveLength(0);
    expect(board.hidden).toBe(0);
    expect(board.line).toContain("0 now");
  });
});
