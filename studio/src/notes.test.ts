import { describe, expect, it } from "vitest";
import { describeNotes, noteStats, NOTES_KEY, NOTE_MAX, readNotes, writeNotes } from "./notes";

const storage = (held: Record<string, string> = {}) => ({
  getItem: (key: string) => held[key] ?? null,
  setItem: (key: string, value: string) => {
    held[key] = value;
  },
  held,
});

describe("the scratchpad", () => {
  it("keeps what was written, and gives it back", () => {
    const store = storage();
    expect(writeNotes(store, "ask Kaysie about the price ladder")).toBe(true);
    expect(store.held[NOTES_KEY]).toBe("ask Kaysie about the price ladder");
    expect(readNotes(store)).toBe("ask Kaysie about the price ladder");
  });

  it("starts empty, including on a browser with no storage at all", () => {
    expect(readNotes(storage())).toBe("");
    expect(readNotes(null)).toBe("");
  });

  it("says so when a note could not be kept, rather than pretending", () => {
    const refusing = {
      getItem: () => "",
      setItem: () => {
        throw new Error("quota");
      },
    };
    expect(writeNotes(refusing, "hello")).toBe(false);
    expect(writeNotes(null, "hello")).toBe(false);
  });

  it("cuts a note at the ceiling instead of failing to save it", () => {
    const store = storage();
    writeNotes(store, "x".repeat(NOTE_MAX + 500));
    expect(readNotes(store)).toHaveLength(NOTE_MAX);
  });

  it("survives a getItem that throws", () => {
    expect(
      readNotes({
        getItem: () => {
          throw new Error("blocked");
        },
      })
    ).toBe("");
  });

  it("counts the words it says it counted", () => {
    expect(noteStats("").words).toBe(0);
    expect(noteStats("   ").words).toBe(0);
    expect(noteStats("one two  three").words).toBe(3);
    expect(noteStats("one two").characters).toBe(7);
    expect(noteStats("x".repeat(NOTE_MAX)).full).toBe(true);
    expect(noteStats("short").full).toBe(false);
  });

  it("describes an empty box and a kept one differently", () => {
    expect(describeNotes("")).toContain("Empty");
    expect(describeNotes("two words")).toContain("2 words");
    expect(describeNotes("one")).toContain("1 word,");
  });
});
