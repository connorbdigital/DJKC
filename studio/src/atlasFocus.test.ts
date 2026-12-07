import { describe, expect, it, vi } from "vitest";
import {
  describeFocus,
  focusIntent,
  focusLabel,
  focusTitle,
  FOCUS_SHORTCUT,
  FOCUS_STORAGE_KEY,
  isTypingTarget,
  readFocus,
  writeFocus,
} from "./atlasFocus";

const field = (tagName: string, over: { isContentEditable?: boolean } = {}) =>
  ({ tagName, ...over }) as unknown as EventTarget;

describe("focusIntent", () => {
  it("toggles on the letter, in either case, once", () => {
    expect(focusIntent({ key: "h" })).toBe("toggle");
    expect(focusIntent({ key: "H" })).toBe("toggle");
    expect(focusIntent({ key: "h", repeat: true })).toBeNull();
  });

  it("leaves alone every other key, so nothing else changes meaning", () => {
    for (const key of ["f", "w", "Escape ", " ", "Tab", "Enter"]) {
      expect(focusIntent({ key })).toBeNull();
    }
  });

  it("does not steal a letter from a field", () => {
    expect(focusIntent({ key: "h", target: field("INPUT") })).toBeNull();
    expect(focusIntent({ key: "h", target: field("TEXTAREA") })).toBeNull();
    expect(focusIntent({ key: "h", target: field("SELECT") })).toBeNull();
    expect(focusIntent({ key: "h", target: field("DIV", { isContentEditable: true }) })).toBeNull();
    /* A button or the canvas is not a field: H still works after a click. */
    expect(focusIntent({ key: "h", target: field("BUTTON") })).toBe("toggle");
  });

  it("ignores the browser's own shortcuts", () => {
    expect(focusIntent({ key: "h", metaKey: true })).toBeNull();
    expect(focusIntent({ key: "h", ctrlKey: true })).toBeNull();
    expect(focusIntent({ key: "h", altKey: true })).toBeNull();
  });

  it("treats Escape as the way back, even from a field", () => {
    /* Escape is the one key a person presses when they cannot find the menu: it
       has to work wherever the pointer went last. */
    expect(focusIntent({ key: "Escape" })).toBe("leave");
    expect(focusIntent({ key: "Escape", target: field("INPUT") })).toBe("leave");
  });
});

describe("isTypingTarget", () => {
  it("knows a field from a button, and survives a null target", () => {
    expect(isTypingTarget(null)).toBe(false);
    expect(isTypingTarget(undefined)).toBe(false);
    expect(isTypingTarget(field("INPUT"))).toBe(true);
    expect(isTypingTarget(field("CANVAS"))).toBe(false);
    /* A window or an SVG element has no tagName string; that is not a field. */
    expect(isTypingTarget({} as unknown as EventTarget)).toBe(false);
  });
});

describe("the remembered choice", () => {
  it("reads back only an explicit 1", () => {
    const storage = { getItem: vi.fn(() => "1") };
    expect(readFocus(storage)).toBe(true);
    expect(storage.getItem).toHaveBeenCalledWith(FOCUS_STORAGE_KEY);

    for (const raw of ["0", "", "true", "yes", null]) {
      expect(readFocus({ getItem: () => raw })).toBe(false);
    }
  });

  it("writes 1 and 0, and never throws when storage refuses", () => {
    const store = new Map<string, string>();
    writeFocus({ setItem: (key, value) => store.set(key, value) }, true);
    expect(store.get(FOCUS_STORAGE_KEY)).toBe("1");
    writeFocus({ setItem: (key, value) => store.set(key, value) }, false);
    expect(store.get(FOCUS_STORAGE_KEY)).toBe("0");

    const refuses = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    expect(readFocus(refuses)).toBe(false);
    expect(() => writeFocus(refuses, true)).not.toThrow();
    expect(readFocus(null)).toBe(false);
    expect(() => writeFocus(undefined, true)).not.toThrow();
  });
});

describe("what the person is told", () => {
  it("names the key and the button, both ways", () => {
    expect(describeFocus(true)).toContain("space alone");
    expect(describeFocus(true)).toContain("H");
    expect(describeFocus(true)).toContain("Show menu");
    expect(describeFocus(false)).toContain("Press H");
    expect(focusLabel(true)).toBe("Show menu");
    expect(focusLabel(false)).toBe("Hide menu");
    expect(focusTitle(true)).toContain("Bring the menu back");
    expect(focusTitle(false)).toContain("full full screen");
  });

  it("keeps the shortcut the engine already uses free", () => {
    /* F means "fly to the selected node" in the engine; a spoken-for key cannot
       also hide the menu. */
    expect(FOCUS_SHORTCUT).toBe("h");
  });
});
