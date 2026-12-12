import { describe, expect, it } from "vitest";
import {
  addNote,
  applyBoard,
  boardAsMarkdown,
  boardCounts,
  chalkId,
  EMPTY_BOARD,
  laneNotes,
  laneOf,
  LANES,
  moveNote,
  notesFromTodos,
  parseBoard,
  placeNote,
  removeNote,
  simplifyStroke,
  strokePath,
  toBoardState,
} from "./board";
import type { StudioTodo } from "./resources";

const todo = (id: string, state: StudioTodo["state"], title = id): StudioTodo => ({
  id,
  title,
  why: `why ${id}`,
  effort: "M",
  where: "studio",
  state,
});

const todos = [todo("a", "now"), todo("b", "now"), todo("c", "next"), todo("d", "later"), todo("e", "later")];

describe("the registry as notes", () => {
  it("keeps every id and puts each note in the lane its state says", () => {
    const notes = notesFromTodos(todos);
    expect(notes.map((note) => note.id)).toEqual(["a", "b", "c", "d", "e"]);
    expect(notes.find((note) => note.id === "a")?.lane).toBe("now");
    expect(notes.find((note) => note.id === "d")?.lane).toBe("later");
    expect(notes.every((note) => note.from === "registry")).toBe(true);
  });

  it("deals positions out per column, so the board does not open as a pile", () => {
    const notes = notesFromTodos(todos);
    const now = notes.filter((note) => note.lane === "now");
    expect(now[0]!.x).toBe(0);
    expect(now[1]!.x).toBe(1);
    expect(now[1]!.y).toBe(now[0]!.y);
  });

  it("counts each lane", () => {
    expect(boardCounts(notesFromTodos(todos))).toEqual({ now: 2, next: 1, later: 2 });
  });

  it("maps each state to a lane, and every lane is reachable", () => {
    expect(laneOf("now")).toBe("now");
    expect(laneOf("next")).toBe("next");
    expect(laneOf("later")).toBe("later");
    expect(LANES).toEqual(["now", "next", "later"]);
  });
});

describe("moving things about", () => {
  it("moves a note to another lane and leaves the rest alone", () => {
    const moved = moveNote(notesFromTodos(todos), "c", "now");
    expect(moved.find((note) => note.id === "c")?.lane).toBe("now");
    expect(moved.filter((note) => note.lane === "next")).toHaveLength(0);
    expect(moved).toHaveLength(5);
  });

  it("does nothing when the note is already there", () => {
    const before = notesFromTodos(todos);
    const after = moveNote(before, "c", "next");
    expect(after).toEqual(before);
  });

  it("drops a note where it was dropped, inside the board", () => {
    const placed = placeNote(notesFromTodos(todos), "a", "later", 5, -3);
    const note = placed.find((entry) => entry.id === "a")!;
    expect(note.lane).toBe("later");
    expect(note.x).toBeLessThanOrEqual(0.92);
    expect(note.y).toBeGreaterThan(0);
  });

  it("sorts a lane by where the notes actually are", () => {
    let notes = notesFromTodos(todos);
    notes = placeNote(notes, "b", "now", 0, 0.9);
    notes = placeNote(notes, "a", "now", 0, 0.2);
    expect(laneNotes(notes, "now").map((note) => note.id)).toEqual(["a", "b"]);
  });
});

describe("chalk notes", () => {
  it("adds what somebody typed, once", () => {
    const added = addNote([], "  Ring the plumber  ", "next");
    expect(added).toHaveLength(1);
    expect(added[0]!.title).toBe("Ring the plumber");
    expect(added[0]!.lane).toBe("next");
    expect(addNote(added, "Ring the plumber", "now")).toHaveLength(1);
  });

  it("ignores empty text", () => {
    expect(addNote([], "   ")).toEqual([]);
  });

  it("keeps a short title and the whole body", () => {
    const long = "a".repeat(120);
    const note = addNote([], long)[0]!;
    expect(note.title.length).toBeLessThanOrEqual(70);
    expect(note.body).toBe(long);
  });

  it("gives the same text the same id, whoever typed it", () => {
    expect(chalkId("same")).toBe(chalkId("same"));
    expect(chalkId("same")).not.toBe(chalkId("different"));
  });

  it("removes one", () => {
    const notes = addNote([], "erase me");
    expect(removeNote(notes, notes[0]!.id)).toEqual([]);
  });
});

describe("saving the board", () => {
  it("saves a move and a chalk note, and reads them back", () => {
    let notes = notesFromTodos(todos);
    notes = moveNote(notes, "c", "now");
    notes = addNote(notes, "A chalk thought", "later");
    const saved = toBoardState(notes);
    expect(saved.moved.some((entry) => entry.id === "c" && entry.lane === "now")).toBe(true);
    expect(saved.chalk).toHaveLength(1);

    const restored = applyBoard(notesFromTodos(todos), parseBoard(JSON.stringify(saved)));
    expect(restored.find((note) => note.id === "c")?.lane).toBe("now");
    expect(restored.some((note) => note.title === "A chalk thought")).toBe(true);
  });

  it("does not resurrect a registry note that was deleted there", () => {
    const saved = toBoardState(notesFromTodos(todos));
    const shrunk = applyBoard(notesFromTodos([todo("a", "now")]), saved);
    expect(shrunk.map((note) => note.id)).toEqual(["a"]);
  });

  it("reads rubbish without throwing, and without inventing notes", () => {
    expect(parseBoard("not json")).toBeNull();
    expect(parseBoard("{}")).toEqual(EMPTY_BOARD);
    const partial = parseBoard('{"version":1,"moved":[{"id":"a","lane":"sideways"},{"id":"b","lane":"later"}],"chalk":[{"title":"hi"}]}');
    expect(partial!.moved).toHaveLength(1);
    expect(partial!.moved[0]!.id).toBe("b");
    expect(partial!.chalk[0]!.title).toBe("hi");
  });

  it("accepts an empty board", () => {
    expect(parseBoard(JSON.stringify(EMPTY_BOARD))).toEqual(EMPTY_BOARD);
  });
});

describe("chalk strokes", () => {
  it("keeps the ends and the corners, not every mouse move", () => {
    const points: [number, number][] = Array.from({ length: 400 }, (_, index) => [index / 1000, 0]);
    const simplified = simplifyStroke(points);
    expect(simplified.length).toBeLessThan(points.length);
    expect(simplified[0]).toEqual(points[0]);
    expect(simplified[simplified.length - 1]).toEqual(points[points.length - 1]);
  });

  it("leaves a two-point line alone", () => {
    const line: [number, number][] = [[0, 0], [1, 1]];
    expect(simplifyStroke(line)).toEqual(line);
  });

  it("writes a path a browser can draw, and nothing for an empty stroke", () => {
    expect(strokePath([[0.1, 0.2], [0.3, 0.4]])).toBe("M 0.100 0.200 L 0.300 0.400");
    expect(strokePath([])).toBe("");
  });
});

describe("the board as a plan", () => {
  it("writes each lane, with what is in it", () => {
    const markdown = boardAsMarkdown(notesFromTodos(todos));
    expect(markdown).toContain("## Now (2)");
    expect(markdown).toContain("## Next (1)");
    expect(markdown).toContain("## Later (2)");
    expect(markdown).toContain("- [ ] **a**");
  });

  it("says when a lane is empty rather than leaving a gap", () => {
    expect(boardAsMarkdown(notesFromTodos([todo("a", "now")]))).toContain("_Nothing._");
  });
});
