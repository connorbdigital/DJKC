import { describe, expect, it } from "vitest";
import {
  describeHidden,
  hiddenLabel,
  isPlaceholderName,
  triageProjects,
} from "./anythingProjects";

const project = (id: string, name: string) => ({ id, name });

describe("isPlaceholderName", () => {
  it("knows the default names Anything makes", () => {
    for (const name of ["New project", "new project", "Untitled", "Untitled (2)", "Project 3", "New app", "Empty project", "  "]) {
      expect(isPlaceholderName(name)).toBe(true);
    }
  });

  it("leaves a name somebody typed alone, however odd", () => {
    for (const name of ["sitebuildup", "DJ KC", "New project for Kaysie", "Project X", "Untitled ideas", "car wrap"]) {
      expect(isPlaceholderName(name)).toBe(false);
    }
  });

  it("treats a copy of a placeholder as a placeholder, and a copy of a real one as real", () => {
    expect(isPlaceholderName("copy of New project")).toBe(true);
    expect(isPlaceholderName("copy of sitebuildup")).toBe(false);
  });
});

describe("triageProjects", () => {
  const list = [project("a", "sitebuildup"), project("b", "New project"), project("c", "car wrap"), project("d", "Untitled (2)")];

  it("hides the untitled ones and keeps everything else in order", () => {
    const { shown, hidden } = triageProjects(list);
    expect(shown.map((entry) => entry.id)).toEqual(["a", "c"]);
    expect(hidden.map((entry) => entry.id)).toEqual(["b", "d"]);
  });

  it("keeps a placeholder that has something in it", () => {
    const { shown, hidden } = triageProjects(list, (entry) => (entry.id === "b" ? true : entry.id === "c" ? false : undefined));
    /* b was called "New project" and has modules: it is a real project. */
    expect(shown.map((entry) => entry.id)).toEqual(["a", "b", "c"]);
    expect(hidden.map((entry) => entry.id)).toEqual(["d"]);
  });

  it("never hides a named project, even when it is empty", () => {
    const { shown, hidden } = triageProjects(list, (entry) => (entry.id === "c" ? false : undefined));
    expect(shown.map((entry) => entry.id)).toContain("c");
    expect(hidden.map((entry) => entry.id)).toEqual(["b", "d"]);
  });

  it("survives an empty list, and does not rearrange one", () => {
    expect(triageProjects([])).toEqual({ shown: [], hidden: [] });
    const many = Array.from({ length: 20 }, (_, index) => project(`p${index}`, `app ${index}`));
    expect(triageProjects(many).shown).toEqual(many);
  });
});

describe("the words", () => {
  it("says how many are hidden and why", () => {
    expect(describeHidden(0)).toBe("");
    expect(describeHidden(1)).toContain("1 untitled project");
    expect(describeHidden(1)).toContain("nothing in it");
    expect(describeHidden(3)).toContain("3 untitled projects");
    /* It says who made them, and that nobody came back — not that they were deleted. */
    expect(describeHidden(3)).toContain("nobody came back");
  });

  it("has a way back both ways", () => {
    expect(hiddenLabel(1, false)).toBe("Show the empty one");
    expect(hiddenLabel(4, false)).toBe("Show all 4");
    expect(hiddenLabel(4, true)).toBe("Hide the empty ones again");
  });
});
