import { describe, expect, it } from "vitest";
import { asPane, describePane, paneInfo, PANE_IDS, readPane, writePane } from "./panes";

const storage = (held: Record<string, string> = {}) => ({
  getItem: (key: string) => held[key] ?? null,
  setItem: (key: string, value: string) => {
    held[key] = value;
  },
  held,
});

describe("the windows beside the tab", () => {
  it("offers four faces, each with a name and a reason", () => {
    expect(PANE_IDS).toEqual(["space", "notes", "work", "anything"]);
    for (const id of PANE_IDS) {
      const pane = paneInfo(id);
      expect(pane.label.length).toBeGreaterThan(0);
      expect(pane.blurb.length).toBeGreaterThan(20);
    }
  });

  it("remember what it was left on", () => {
    const store = storage();
    writePane(store, "notes");
    expect(readPane(store)).toBe("notes");
    expect(store.held["studio-pane"]).toBe("notes");
  });

  it("opens on the space when nothing is remembered, or the value is nonsense", () => {
    expect(readPane(storage())).toBe("space");
    expect(readPane(storage({ "studio-pane": "something-else" }))).toBe("space");
    expect(readPane(null)).toBe("space");
    expect(asPane(undefined)).toBe("space");
  });

  it("does not throw when the browser refuses storage", () => {
    const refusing = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    expect(readPane(refusing)).toBe("space");
    expect(() => writePane(refusing, "work")).not.toThrow();
  });

  it("says where the pane is, and says so honestly on a narrow window", () => {
    expect(describePane("notes", 1600)).toContain("beside the tab");
    expect(describePane("notes", 600)).toContain("above the tab");
    expect(describePane("work", 1600)).toContain("Work");
  });
});
