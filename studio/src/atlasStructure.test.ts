import { describe, expect, it } from "vitest";
import { buildAtlas, type AtlasNode } from "./atlas";
import {
  destinationOf,
  formFor,
  formsInUse,
  hologramsAround,
  pathsAt,
  readPaths,
  roomLine,
  roomOf,
  structureLine,
} from "./atlasStructure";

const atlas = buildAtlas();
const byId = new Map(atlas.nodes.map((node) => [node.id, node]));

describe("the space is not a cloud of orbs", () => {
  it("gives the kinds that matter a form of their own", () => {
    /* The whole point of the grammar: a project is not a page is not a part. If
       these ever collapse back to one family, the sky is a bag of balls again. */
    expect(formFor("project").family).toBe("platform");
    expect(formFor("capability").family).toBe("pillar");
    expect(formFor("step").family).toBe("pillar");
    expect(formFor("room").family).toBe("cage");
    expect(formFor("page").family).toBe("cage");
    expect(formFor("part").family).toBe("hologram");
    expect(formFor("component").family).toBe("hologram");
    expect(formFor("site").family).toBe("planet");
  });

  it("uses every form it claims to use, in the real atlas", () => {
    const forms = formsInUse(atlas.nodes);
    expect(forms.length).toBeGreaterThanOrEqual(6);
    expect(new Set(forms.map((form) => form.family)).size).toBe(forms.length);
    for (const form of forms) expect(form.count).toBeGreaterThan(0);
  });

  it("counts the whole space, and says so in one line", () => {
    const line = structureLine(atlas.nodes);
    expect(line).toContain(`${atlas.nodes.length} things`);
    for (const form of formsInUse(atlas.nodes)) expect(line).toContain(`${form.count} ${form.what}`);
    /* The parts are the reason the request exists: they are holograms of what they
       are, and there are more than a hundred of them. */
    const parts = atlas.nodes.filter((node) => node.kind === "part" || node.kind === "component");
    expect(parts.length).toBeGreaterThan(100);
  });

  it("puts every part of a project around the project, not only inside it", () => {
    const project = atlas.nodes.find((node) => node.kind === "project" && (node.parts?.length ?? 0) > 3);
    expect(project).toBeTruthy();
    const holograms = hologramsAround(project!, 6, 4.2);
    expect(holograms.length).toBe(6);
    for (const hologram of holograms) {
      const [x, , z] = hologram.at;
      expect(Math.hypot(x, z)).toBeLessThanOrEqual(4.21);
      expect(hologram.label.length).toBeGreaterThan(0);
      expect(hologram.scale).toBeGreaterThan(0);
    }
  });

  it("does not invent holograms for a thing with no parts", () => {
    const bare: AtlasNode = {
      id: "x",
      kind: "page",
      district: "pages",
      label: "A page",
      line: "",
      detail: "",
      bullets: [],
      size: 2,
      position: [0, 0, 0],
    } as unknown as AtlasNode;
    expect(hologramsAround(bare)).toEqual([]);
  });
});

describe("the paths are specific and always there", () => {
  it("says each path as a sentence naming both ends", () => {
    const paths = readPaths(atlas);
    expect(paths.length).toBe(atlas.edges.length);
    for (const path of paths) {
      const from = byId.get(path.from);
      const to = byId.get(path.to);
      expect(from).toBeTruthy();
      expect(to).toBeTruthy();
      expect(path.sentence.endsWith(".")).toBe(true);
      expect(path.sentence).toContain(from!.label);
      expect(path.sentence).toContain(to!.label);
      expect(path.sentence.length).toBeGreaterThan(from!.label.length + to!.label.length);
    }
  });

  it("reads the kind of a path, not just its ends", () => {
    const installs = readPaths(atlas).find((path) => path.kind === "installs");
    const proves = readPaths(atlas).find((path) => path.kind === "proves");
    const contains = readPaths(atlas).find((path) => path.kind === "contains");
    expect(installs?.sentence).toContain("installs");
    expect(proves?.sentence).toContain("proves");
    expect(contains?.sentence).toContain("contains");
  });

  it("finds the paths at either end of a node", () => {
    const wired = atlas.edges[0]!;
    const at = pathsAt(atlas, wired.from);
    expect(at.length).toBeGreaterThan(0);
    expect(at.some((path) => path.to === wired.to)).toBe(true);
    expect(pathsAt(atlas, "nothing-here")).toEqual([]);
  });

  it("tells you where each path leads, and never offers a dead button", () => {
    const kinds = new Set(atlas.nodes.map((node) => destinationOf(node).kind));
    expect(kinds.has("page")).toBe(true);
    expect(kinds.has("none")).toBe(true);
    for (const node of atlas.nodes) {
      const destination = destinationOf(node);
      if (destination.kind === "none") {
        expect(destination.href).toBe("");
        expect(destination.label).toBe("No address yet");
      } else {
        expect(destination.href.length).toBeGreaterThan(1);
        expect(destination.label.length).toBeGreaterThan(3);
      }
    }
  });

  it("sorts the four kinds of address the build actually has", () => {
    const base = { bullets: [], detail: "", district: "studio", id: "x", kind: "page", label: "x", line: "", size: 1, position: [0, 0, 0], detail2: "" };
    const at = (href: string) => destinationOf({ ...base, href } as unknown as AtlasNode);
    expect(at("/process/booking").kind).toBe("page");
    expect(at("#tab=atlas").kind).toBe("tab");
    expect(at("#atlas/djkc").kind).toBe("atlas");
    expect(at("https://example.com").kind).toBe("site");
    expect(at("").kind).toBe("none");
    expect(at("not-an-address").kind).toBe("none");
  });
});

describe("each project has a room of its own", () => {
  const projects = atlas.nodes.filter((node) => node.kind === "project");

  it("has a project to put in a room", () => {
    expect(projects.length).toBeGreaterThanOrEqual(4);
  });

  it("stands its landing page in the middle and the rest of the pages around it", () => {
    for (const project of projects) {
      const room = roomOf(project);
      expect(room.id).toBe(project.id);
      expect(room.landing).not.toBeNull();
      expect(room.landing!.href).toBe(project.pages![0]!.href);
      expect(room.landing!.at).toEqual([0, 0, 0]);
      expect(room.pages.length).toBeLessThanOrEqual(12);
      expect(room.pages.length).toBe(Math.min(12, project.pages!.length - 1));
      for (const page of room.pages) expect(Math.hypot(page.at[0]!, page.at[2]!)).toBeLessThanOrEqual(room.radius + 0.1);
      for (const part of room.parts) expect(Math.hypot(part.at[0]!, part.at[2]!)).toBeLessThanOrEqual(room.radius * 0.7);
    }
  });

  it("grows the room with the project rather than handing everyone the same one", () => {
    const radii = projects.map((project) => roomOf(project).radius);
    expect(new Set(radii).size).toBeGreaterThan(1);
    for (const radius of radii) {
      expect(radius).toBeGreaterThanOrEqual(22);
      expect(radius).toBeLessThanOrEqual(30);
    }
  });

  it("describes the room in the line a button can carry", () => {
    for (const project of projects) {
      const line = roomLine(project);
      expect(line).toContain(project.label);
      expect(line).toContain(`${project.pages!.length} page`);
      expect(line).toContain(`${project.parts?.length ?? 0} part`);
    }
  });

  it("gives every project somewhere to go in from", () => {
    /* Each project's own space has to be reachable from the space itself: a room
       with no door is a picture of a room. */
    for (const project of projects) {
      expect(destinationOf(project).kind).not.toBe("none");
      expect(roomOf(project).landing?.href).toMatch(/^(https?:|\/|#)/);
    }
  });
});
