import { describe, expect, it } from "vitest";
import { TABS } from "./tabs";
import { PLACES, placeHref, placeOf, placesByDistrict, STUDIO_DISTRICTS, studioAtlasAsMarkdown, studioAtlasLine } from "./studioAtlas";
import { BUDGETS, contentsCount, DENSITY_LABEL, legibilityPlan, weightOf } from "./atlasLegibility";
import { buildAtlas, type AtlasNode } from "./atlas";

describe("the atlas of the studio", () => {
  it("gives every tab a place, and nothing that is not a tab", () => {
    expect(PLACES.map((place) => place.id).sort()).toEqual(TABS.map((tab) => tab.id).sort());
  });

  it("keeps the tab's own name rather than inventing a better one", () => {
    for (const tab of TABS) expect(placeOf(tab.id)!.label).toBe(tab.label);
  });

  it("links with the hash the tab already understands", () => {
    for (const place of PLACES) {
      expect(place.href).toBe(placeHref(place.id));
      expect(place.href).toBe(`#tab=${place.id}`);
    }
  });

  it("gives the chalkboard a room with a board in it", () => {
    const board = placeOf("board")!;
    expect(board.room).toBe("The chalkboard room");
    expect(board.holds.join(" ")).toContain("Now, Next and Later");
  });

  it("says what is inside every room", () => {
    for (const place of PLACES) {
      expect(place.holds.length).toBeGreaterThanOrEqual(3);
      expect(place.room.length).toBeGreaterThan(4);
      expect(place.blurb.length).toBeGreaterThan(20);
    }
  });

  it("puts every place in a district, and no district empty", () => {
    for (const { places } of placesByDistrict()) expect(places.length).toBeGreaterThan(0);
    expect(placesByDistrict()).toHaveLength(STUDIO_DISTRICTS.length);
  });

  it("keeps every place on the plan, and no two in the same spot", () => {
    const seen = new Set<string>();
    for (const place of PLACES) {
      expect(place.at[0]).toBeGreaterThanOrEqual(0);
      expect(place.at[0]).toBeLessThanOrEqual(100);
      expect(place.at[1]).toBeGreaterThanOrEqual(0);
      expect(place.at[1]).toBeLessThanOrEqual(100);
      const key = `${place.at[0]},${place.at[1]}`;
      expect(seen.has(key)).toBe(false);
      seen.add(key);
    }
  });

  it("counts the places in one line", () => {
    const line = studioAtlasLine();
    expect(line).toContain(`${PLACES.length} places`);
    expect(line).toContain(`${STUDIO_DISTRICTS.length} districts`);
  });

  it("writes every room into the document", () => {
    const markdown = studioAtlasAsMarkdown();
    for (const place of PLACES) expect(markdown).toContain(place.room);
    expect(markdown).toContain("# The Atlas of the Studio");
  });
});

describe("how busy the atlas is allowed to be", () => {
  const nodes = buildAtlas().nodes;

  it("calm names a handful and makes the rest stars", () => {
    const plan = legibilityPlan(nodes, { density: "calm" });
    expect(plan.counts.named).toBeLessThanOrEqual(BUDGETS.calm.labels);
    expect(plan.counts.quiet).toBeGreaterThan(0);
    expect(plan.readings.filter((reading) => !reading.named).length).toBeGreaterThan(nodes.length / 2);
  });

  it("dense names more than calm, and never fewer holograms", () => {
    const calm = legibilityPlan(nodes, { density: "calm" });
    const dense = legibilityPlan(nodes, { density: "dense" });
    expect(dense.counts.named).toBeGreaterThan(calm.counts.named);
    expect(dense.counts.holos).toBeGreaterThanOrEqual(calm.counts.holos);
  });

  it("only gives glass to something with contents worth reading", () => {
    const plan = legibilityPlan(nodes, { density: "calm" });
    for (const reading of plan.readings.filter((entry) => entry.repr === "holo")) {
      const node = nodes.find((entry) => entry.id === reading.id)!;
      expect(contentsCount(node)).toBeGreaterThanOrEqual(3);
      expect(reading.lines).toBeGreaterThan(0);
      expect(reading.lines).toBeLessThanOrEqual(5);
    }
  });

  it("keeps a star for a thing that is one fact", () => {
    const thin: AtlasNode = {
      id: "thin",
      kind: "todo",
      district: "library",
      label: "A note",
      line: "",
      detail: "",
      bullets: [],
      position: [0, 0, 0],
      size: 1,
    };
    const plan = legibilityPlan([...nodes, thin], { density: "calm" });
    const reading = plan.readings.find((entry) => entry.id === "thin")!;
    expect(reading.repr).toBe("star");
    expect(reading.because).toContain("one fact");
  });

  it("always names the thing you selected, whatever the budget", () => {
    const focus = nodes[nodes.length - 1]!.id;
    const plan = legibilityPlan(nodes, { density: "calm", focus });
    expect(plan.named).toContain(focus);
    expect(plan.readings.find((reading) => reading.id === focus)!.because).toBe("the one you selected");
  });

  it("weighs a project with a live address above a blog post", () => {
    const project = nodes.find((node) => node.kind === "project")!;
    const page = nodes.find((node) => node.kind === "page");
    expect(weightOf(project)).toBeGreaterThan(weightOf(page ?? { ...project, kind: "page" }));
  });

  it("says what it did in one line, with no zero dressed up", () => {
    const plan = legibilityPlan(nodes, { density: "calm" });
    expect(plan.line).toContain(`${nodes.length} things`);
    expect(plan.line).toContain("quiet stars");
    expect(DENSITY_LABEL.calm).toContain("stars for the rest");
  });

  it("survives an empty sky", () => {
    const plan = legibilityPlan([], {});
    expect(plan.counts.total).toBe(0);
    expect(plan.named).toHaveLength(0);
    expect(plan.line).toContain("0 things");
  });
});
