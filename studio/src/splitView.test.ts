import { describe, expect, it, vi } from "vitest";
import {
  SPACE_MIN_WIDTH,
  SPLIT_MIN_WIDTH,
  SPLIT_STORAGE_KEY,
  describeSplit,
  readSplit,
  splitLabel,
  splitLayout,
  splitTitle,
  writeSplit,
} from "./splitView";

describe("splitLayout", () => {
  it("is nothing at all when it is off", () => {
    expect(splitLayout(false, 1600)).toEqual({ split: false, direction: "row", spaceWidth: 0 });
  });

  it("puts the space beside the tab when there is room, at a share with a floor", () => {
    const wide = splitLayout(true, 1600);
    expect(wide.split).toBe(true);
    expect(wide.direction).toBe("row");
    expect(wide.spaceWidth).toBe(Math.round(1600 * 0.44));
    expect(wide.spaceWidth).toBeGreaterThanOrEqual(SPACE_MIN_WIDTH);

    /* A narrow-but-side-by-side window still gives the space its minimum rather
       than a sliver: a 320px space is a space, a 120px one is a stripe. */
    const tight = splitLayout(true, SPLIT_MIN_WIDTH);
    expect(tight.direction).toBe("row");
    expect(tight.spaceWidth).toBeGreaterThanOrEqual(SPACE_MIN_WIDTH);
  });

  it("stacks instead of squeezing below the width two panes need", () => {
    const phone = splitLayout(true, 420);
    expect(phone.split).toBe(true);
    expect(phone.direction).toBe("column");
    expect(phone.spaceWidth).toBe(420);
    expect(splitLayout(true, SPLIT_MIN_WIDTH - 1).direction).toBe("column");
  });
});

describe("the words", () => {
  it("says what pressing the button does, not what is already true", () => {
    expect(splitLabel(false)).toBe("Space beside");
    expect(splitLabel(true)).toBe("Space away");
    expect(splitTitle(false)).toContain("both at once");
    expect(splitTitle(true)).toContain("own screen");
  });

  it("tells the truth about a narrow window", () => {
    expect(describeSplit(false, 1600)).toContain("own screen");
    expect(describeSplit(true, 1600)).toContain("44%");
    /* No keyboard shortcut on purpose: `S` is how you fly backwards in the
       space, and a key that means two things in one window is a key that does
       the wrong one. */
    expect(describeSplit(true, 1600)).not.toContain("Press S");
    expect(describeSplit(true, 420)).toContain("too narrow");
  });
});

describe("remembering it", () => {
  it("reads back only an explicit 1", () => {
    expect(readSplit({ getItem: (key) => (key === SPLIT_STORAGE_KEY ? "1" : null) })).toBe(true);
    for (const raw of ["0", "", "true", null]) expect(readSplit({ getItem: () => raw })).toBe(false);
    expect(readSplit(null)).toBe(false);
  });

  it("writes 1 and 0, and survives storage that refuses", () => {
    const store = new Map<string, string>();
    writeSplit({ setItem: (key, value) => store.set(key, value) }, true);
    expect(store.get(SPLIT_STORAGE_KEY)).toBe("1");
    writeSplit({ setItem: (key, value) => store.set(key, value) }, false);
    expect(store.get(SPLIT_STORAGE_KEY)).toBe("0");

    const refuses = {
      getItem: vi.fn(() => {
        throw new Error("blocked");
      }),
      setItem: vi.fn(() => {
        throw new Error("blocked");
      }),
    };
    expect(readSplit(refuses)).toBe(false);
    expect(() => writeSplit(refuses, true)).not.toThrow();
  });
});
