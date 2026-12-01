import { describe, expect, it } from "vitest";
import { PROJECTS, SITE_SHOTS, SITES, buildAtlas, screenshotUrl } from "./atlas";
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
      expect(entry.shot.startsWith("https://")).toBe(true);
      expect(entry.url.startsWith("https://")).toBe(true);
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
    for (const node of atlas.nodes.filter((entry) => entry.kind === "template")) {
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
    expect(node.parts!.every((part) => part.group === "Inside it")).toBe(true);
    expect(node.modules).toEqual(app.modules);
  });

  it("and a project keeps its own parts, so the two shapes agree", () => {
    const atlas = buildAtlas([], [app]);
    const project = atlas.nodes.find((entry) => entry.id === "project-commerce")!;
    expect(project.parts!.length).toBeGreaterThan(4);
    expect(new Set(project.parts!.map((part) => part.group)).size).toBeGreaterThanOrEqual(3);
  });
});
