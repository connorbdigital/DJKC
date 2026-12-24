import { describe, expect, it } from "vitest";
import { PROJECTS, SITE_SHOTS, SITES, buildAtlas, ownShot, partShape, screenshotUrl, shotFor } from "./atlas";
import type { AnythingApp } from "./anythingClient";

/**
 * The three things this file covers are promises rather than pictures: a
 * screenshot URL that can be checked, a set of homepages that is really every
 * homepage, and a template that sits where a person would look for it.
 */
describe("homepage screenshots", () => {
  it("asks the renderer for an https picture of the actual page", () => {
    const shot = screenshotUrl("https://example.com/");
    expect(shot.startsWith("https://")).toBe(true);
    expect(shot).toContain("https://example.com/");
    expect(shot).toContain("1200");
  });

  it("covers every homepage in the space, once each", () => {
    const ids = SITE_SHOTS.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const site of SITES) expect(ids, site.id).toContain(site.id);
    for (const project of PROJECTS.filter((entry) => entry.href.startsWith("http"))) {
      expect(ids, project.id).toContain(project.id);
    }
    for (const entry of SITE_SHOTS) {
      /* Either our own file (taken in CI, in the repo) or a render — and the
         address itself is always a real https page, because that is what a
         screenshot is of. */
      expect(entry.shot.startsWith("https://") || entry.shot.startsWith("/shots/"), entry.id).toBe(true);
      expect(entry.url.startsWith("https://"), entry.id).toBe(true);
    }
  });
});

describe("where a template stands", () => {
  const atlas = buildAtlas();

  it("stands with the projects, because a template is a whole site", () => {
    const templates = atlas.nodes.filter((node) => node.kind === "template");
    expect(templates.length).toBeGreaterThan(0);
    expect(templates.every((node) => node.district === "projects")).toBe(true);
  });

  it("still points at the pack it installs from", () => {
    /* The written templates install from a pack, so they have that edge. The ones
       read off a repository do not: their provenance is the repository, and an edge
       invented to make a test pass would be a claim the repository cannot back. */
    for (const node of atlas.nodes.filter((entry) => entry.kind === "template")) {
      if (node.id.startsWith("template-from-")) {
        expect(node.href, node.id).toMatch(/^https:\/\/github\.com\/connorbdigital\//);
        continue;
      }
      const edge = atlas.edges.find((entry) => entry.from === node.id);
      expect(edge?.to.startsWith("pack-"), node.id).toBe(true);
    }
  });
});

describe("an Anything project's parts", () => {
  const app: AnythingApp = {
    id: "app-1",
    name: "Kaysie site",
    organizationName: "connorbdigital",
    platform: "web",
    modules: ["Hero", "Booking form", "Deposit", "Set list"],
    moduleCount: 4,
    url: "https://kaysie.sitebuildup.co.uk/",
    updatedAt: "2026-11-20T10:00:00.000Z",
  };

  it("comes in with its modules as parts, grouped like everything else", () => {
    const atlas = buildAtlas([], [app]);
    const node = atlas.nodes.find((entry) => entry.id === "app-app-1")!;
    expect(node.parts).toHaveLength(4);
    /* Grouped by shelf now, not one flat "Inside it": the booking form shelves
       as a booking, and whatever matched no rule says so in its own group. */
    expect(node.parts!.every((part) => part.group !== "Inside it")).toBe(true);
    expect(node.parts!.find((part) => part.label === "Booking form")!.group).toMatch(/book/i);
    expect(node.modules).toEqual(app.modules);
  });

  it("and a project keeps its own parts, so the two shapes agree", () => {
    const atlas = buildAtlas([], [app]);
    const project = atlas.nodes.find((entry) => entry.id === "project-commerce")!;
    expect(project.parts!.length).toBeGreaterThan(4);
    expect(new Set(project.parts!.map((part) => part.group)).size).toBeGreaterThanOrEqual(3);
  });
});

describe("our own screenshots come first", () => {
  it("falls back to the third-party render when we have not taken a picture", () => {
    /* Nothing has been shot yet in this checkout, so every entry is a render —
       and the moment `shots.json` gains an id, the same call returns our file.
       The test asserts the mechanism, not the current state. */
    const shot = shotFor("site-sitebuildup", "https://kaysie.sitebuildup.co.uk/");
    expect(shot === ownShot("site-sitebuildup")?.file || shot.startsWith("https://image.thum.io/")).toBe(true);
  });

  it("prefers a local file for the ids it knows about", () => {
    if (!ownShot("site-sitebuildup")) return;
    expect(shotFor("site-sitebuildup", "https://kaysie.sitebuildup.co.uk/")).toBe("/shots/site-sitebuildup.jpg");
  });

  it("uses our picture for a site, not only for a project", () => {
    /* The bug this holds shut: the site list asked the renderer unconditionally,
       so a committed shot of ikea was drawn from a third party anyway. */
    for (const entry of SITE_SHOTS) {
      const own = ownShot(entry.id);
      if (own) expect(entry.shot, entry.id).toBe(own.file);
    }
    const shot = SITE_SHOTS.filter((entry) => ownShot(entry.id)).length;
    expect(shot).toBeGreaterThan(0);
  });
});

describe("shapes for parts", () => {
  it("reads money, the diary, pages and stock out of the names a project uses", () => {
    expect(partShape({ group: "Money", label: "money.ts" })).toBe("coin");
    expect(partShape({ group: "The diary", label: "availability.ts" })).toBe("calendar");
    expect(partShape({ group: "Pages", label: "Where we cover" })).toBe("blade");
    expect(partShape({ group: "Catalogue", label: "catalog.ts" })).toBe("box");
  });

  it("falls back to a plate rather than a wrong guess", () => {
    expect(partShape({ label: "agent.ts" })).toBe("plate");
  });

  it("gives every project part in the space a shape it can be drawn as", () => {
    const atlas = buildAtlas();
    for (const node of atlas.nodes.filter((entry) => entry.kind === "project" || entry.kind === "template")) {
      for (const part of node.parts ?? []) {
        expect(["coin", "calendar", "blade", "box", "plate"]).toContain(partShape(part));
      }
    }
  });
});
