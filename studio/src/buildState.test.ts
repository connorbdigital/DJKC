import { describe, expect, it } from "vitest";
import { buildStateAsMarkdown, firstThree, nowLane, projectStates, STAGES, stateOf, whereLine } from "./buildState";
import { gallery, holoFor, holoTint, contentsOf, noteFor } from "./projectHologram";
import { PROJECTS } from "./atlas";
import { PLATFORM_SITES } from "./answerPlatform";

const djkc = PROJECTS.find((project) => project.id === "project-djkc")!;
const cast = (node: unknown) => node as Parameters<typeof holoFor>[0];

describe("where each project is", () => {
  it("starts with the three that have an audience", () => {
    expect(firstThree().map((site) => site.id)).toEqual(["djkc", "sitebuildup", "ecommerce"]);
    expect(projectStates()).toHaveLength(3);
  });

  it("gives every project the same six stages, in order", () => {
    for (const state of projectStates()) {
      expect(state.ladder.map((entry) => entry.stage.id)).toEqual(STAGES.map((stage) => stage.id));
    }
  });

  it("does not round 'not checked' up to done", () => {
    const shop = stateOf(PLATFORM_SITES.find((site) => site.id === "ecommerce")!);
    const measured = shop.ladder.find((entry) => entry.stage.id === "measured")!;
    expect(measured.signal).toBe("unknown");
    expect(measured.note.toLowerCase()).toContain("not been swept");
  });

  it("stops the climb at the first thing not proven", () => {
    for (const state of projectStates()) {
      const reached = STAGES.findIndex((stage) => stage.id === state.stage);
      for (let index = 0; index <= reached; index += 1) expect(state.ladder[index]!.signal).toBe("yes");
      const next = state.ladder[reached + 1];
      if (next) expect(next.signal).not.toBe("yes");
    }
  });

  it("says what proves each stage, rather than a bare tick", () => {
    for (const state of projectStates()) {
      for (const entry of state.ladder) expect(entry.note.length).toBeGreaterThan(20);
    }
  });

  it("names one next action, and where to do it", () => {
    for (const state of projectStates()) {
      expect(state.needs.length).toBeGreaterThanOrEqual(4);
      expect(state.next.length).toBeGreaterThan(20);
      expect(state.needs.every((need) => need.where.length > 2 && need.why.length > 30)).toBe(true);
    }
  });

  it("puts the shop's own domain and identity first, because a distributor does", () => {
    const shop = stateOf(PLATFORM_SITES.find((site) => site.id === "ecommerce")!);
    expect(shop.next.toLowerCase()).toContain("own domain");
  });

  it("says in one line which stage each is on", () => {
    const line = whereLine();
    expect(line).toContain("DJKC is published");
    expect(line).toContain("The shop is built");
    expect(line.split(" · ")).toHaveLength(3);
  });

  it("collects every 'now' across the three, in order", () => {
    const lane = nowLane();
    expect(lane.length).toBeGreaterThan(3);
    expect(new Set(lane.map((entry) => entry.project)).size).toBe(3);
    expect(lane.every((entry) => entry.need.when === "now")).toBe(true);
  });

  it("writes the ladder and the queue into the document", () => {
    const markdown = buildStateAsMarkdown();
    expect(markdown).toContain("# Where each project is");
    expect(markdown).toContain("**Next:**");
    expect(markdown).toContain("✗");
    expect(markdown).toContain("?");
  });
});

describe("a hologram of the project, not of a project", () => {
  it("puts the real pages on the glass, with what each is for", () => {
    const holo = holoFor(djkc);
    expect(holo.lines.some((line) => line.label === "Prices")).toBe(true);
    const prices = holo.lines.find((line) => line.label === "Prices")!;
    expect(prices.note).toBeTruthy();
  });

  it("leads with pages rather than with facts", () => {
    const holo = holoFor(djkc);
    const firstFact = holo.lines.findIndex((line) => line.kind === "fact");
    const lastPage = holo.lines.map((line) => line.kind).lastIndexOf("page");
    if (firstFact !== -1) expect(lastPage).toBeLessThan(firstFact);
  });

  it("does not show the same thing twice", () => {
    const labels = contentsOf(djkc).map((line) => line.label.toLowerCase());
    expect(new Set(labels).size).toBe(labels.length);
  });

  it("grows the glass with the contents, and stops before it is a wall", () => {
    const small = holoFor(cast({ id: "a", kind: "project", label: "A", pages: [{ label: "Home", href: "https://a.test/" }] }));
    const big = holoFor(djkc);
    expect(big.height).toBeGreaterThanOrEqual(small.height);
    expect(big.height).toBeLessThanOrEqual(1.9);
  });

  it("says how much it is not showing instead of pretending it is all of it", () => {
    const holo = holoFor(djkc, 3);
    expect(holo.counts.shown).toBe(3);
    expect(holo.line).toContain("showing 3 of");
  });

  it("gives a project with nothing to say a short sheet, not an empty one", () => {
    const bare = holoFor(cast({ id: "b", kind: "doc", label: "A note", detail: "", line: "", bullets: [], position: [0, 0, 0], size: 1 }));
    expect(bare.lines).toHaveLength(0);
    expect(bare.height).toBeCloseTo(0.6, 5);
    expect(bare.kicker).toBe("a document");
  });

  it("keeps the same colour for the same project", () => {
    expect(holoTint("project-djkc")).toBe(holoTint("project-djkc"));
    expect(holoTint("project-djkc")).not.toBe(holoTint("project-ecommerce"));
  });

  it("can name what one part is for", () => {
    expect(noteFor(djkc, "Prices")).toBe("What it costs");
    expect(noteFor(djkc, "deposit.ts")).toContain("Stripe");
    expect(noteFor(djkc, "not a thing in it")).toBeUndefined();
  });

  it("hangs the biggest projects first in the gallery", () => {
    const walls = gallery(PROJECTS, 5);
    expect(walls.length).toBeGreaterThan(2);
    const sizes = walls.map((holo) => holo.counts.pages + holo.counts.parts);
    expect([...sizes].sort((a, b) => b - a)).toEqual(sizes);
    expect(walls.every((holo) => holo.lines.length > 0)).toBe(true);
  });

  it("carries the project's own address, so the hologram is not a dead thing", () => {
    expect(holoFor(djkc).url).toBe("https://kaysie.sitebuildup.co.uk/");
  });
});
