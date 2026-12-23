/**
 * The shape of the space: what each kind of thing is made of, how a path reads,
 * and where a project's own room puts its pages and its parts.
 *
 * The sky filled with spheres is honest about *how many* things there are and silent
 * about *what* they are — a project, a page and a to-do all arrive as the same ball.
 * This file is the grammar that fixes that, and it is data rather than rendering
 * code so the rules can be tested without a browser:
 *
 *   - **A form per kind.** A project stands on a plinth; a process is a column; a
 *     room is a cage; a part is a hologram of the thing it actually is. The sun is
 *     still there — it is the thing at the centre of every form — but it is no
 *     longer the only shape in the space.
 *   - **A sentence per path.** An edge is "installs", "proves" or "contains", which
 *     is a schema; a person needs "the bookings pack installs the calendar feed".
 *     Every path gets that sentence, and every path says where it leads.
 *   - **A layout per project.** Its own room is a ring of pages with its parts
 *     standing on the floor between them, at a radius that grows with what it holds.
 *
 * The engine draws what this says; `atlasStructure.test.ts` holds it to the atlas.
 */

import type { AtlasEdge, AtlasNode, NodeKind } from "./atlas";

/* ------------------------------------------------------------------ forms */

export type FormFamily =
  /** A star with nothing else: the smallest things. */
  | "sun"
  /** A star on a plinth — a thing you can stand on, go into, or put something on. */
  | "platform"
  /** A column under the star, because a process is a thing with a spine. */
  | "pillar"
  /** A wireframe cage around the star: a room, a page, a container of parts. */
  | "cage"
  /** The thing itself, drawn as what it is rather than as a ball. */
  | "hologram"
  /** A star inside a ring, which is what "somewhere you can go" looks like. */
  | "planet";

export interface Form {
  family: FormFamily;
  /** What a person is looking at, in the panel and in the key. */
  what: string;
  /** Why this shape rather than a sphere. */
  because: string;
  /** Plinth radius as a multiple of the node's size, or 0 for none. */
  plinth: number;
  /** Column height as a multiple of the node's size, or 0 for none. */
  pillar: number;
  /** Cage radius as a multiple of the node's size, or 0 for none. */
  cage: number;
}

const FORM: Record<FormFamily, Omit<Form, "family">> = {
  sun: { what: "a star", because: "Small things are stars: bright, countable, and not worth a structure of their own.", plinth: 0, pillar: 0, cage: 0 },
  platform: { what: "a plinth and a star", because: "A project or a pack is somewhere you can stand, so it stands on something.", plinth: 2.1, pillar: 0, cage: 0 },
  pillar: { what: "a column and a star", because: "A process is a thing with a spine: it is read from the bottom to the top.", plinth: 0, pillar: 3.4, cage: 0 },
  cage: { what: "a star in a wireframe room", because: "A room, a page or a container is a space with parts in it, so it is drawn as one.", plinth: 0, pillar: 0, cage: 2.35 },
  hologram: { what: "a hologram of the thing", because: "A part is not an idea, it is a coin, a diary, a blade or a crate — so it is drawn as that.", plinth: 0, pillar: 0, cage: 0 },
  planet: { what: "a ringed world", because: "A site is somewhere you can go: a body with a ring is what that looks like beside a sky of stars.", plinth: 0, pillar: 0, cage: 0 },
};

const FAMILY_OF: Partial<Record<NodeKind, FormFamily>> = {
  project: "platform",
  pack: "platform",
  template: "platform",
  capability: "pillar",
  brief: "pillar",
  step: "pillar",
  room: "cage",
  page: "cage",
  part: "hologram",
  component: "hologram",
  site: "planet",
  app: "planet",
};

/** The shape a node takes. Unknown kinds are stars, which is the safe default. */
export function formFor(kind: NodeKind | string): Form {
  const family = FAMILY_OF[kind as NodeKind] ?? "sun";
  return { family, ...FORM[family] };
}

/** The key: every family that is actually used, in the order above. */
export function formsInUse(nodes: AtlasNode[]): { family: FormFamily; count: number; what: string }[] {
  const counts = new Map<FormFamily, number>();
  for (const node of nodes) {
    const family = formFor(node.kind).family;
    counts.set(family, (counts.get(family) ?? 0) + 1);
  }
  return (Object.keys(FORM) as FormFamily[])
    .filter((family) => counts.has(family))
    .map((family) => ({ family, count: counts.get(family) ?? 0, what: FORM[family].what }));
}

export function structureLine(nodes: AtlasNode[]): string {
  const forms = formsInUse(nodes);
  return `${nodes.length} things in ${forms.length} forms: ${forms.map((entry) => `${entry.count} ${entry.what}`).join(" · ")}.`;
}

/* ------------------------------------------------------------------ paths */

const VERB: Record<AtlasEdge["kind"], (from: string, to: string) => string> = {
  installs: (from, to) => `${from} installs ${to}`,
  proves: (from, to) => `${to} proves ${from}`,
  contains: (from, to) => `${from} contains ${to}`,
};

export interface PathRead {
  kind: AtlasEdge["kind"];
  /** The two ends, so a path can be filtered by either of them. */
  from: string;
  to: string;
  fromLabel: string;
  /** The edge as a sentence anybody can read: "The bookings pack installs the calendar feed." */
  sentence: string;
  /** The same, in the imperative of a legend: "installs". */
  verb: string;
  /** What the far end is, so a path is not only a line but a way in. */
  target: AtlasNode;
}

/** What a node's address opens, if it has one. */
export interface Destination {
  kind: "page" | "tab" | "site" | "atlas" | "none";
  href: string;
  /** What to call it on a button. */
  label: string;
}

/**
 * Where a node leads.
 *
 * Four kinds, because the build actually has four: a page it writes (`/process/…`),
 * a tab in the Studio (`#tab=…`), somebody else's site (`https://…`), and a place in
 * this space (`#atlas/…`). A node with none of them says so rather than offering a
 * button that does nothing.
 */
export function destinationOf(node: AtlasNode | undefined): Destination {
  const href = node?.href?.trim() ?? "";
  if (!href) return { kind: "none", href: "", label: "No address yet" };
  if (href.startsWith("#atlas/")) return { kind: "atlas", href, label: "In the space" };
  if (href.startsWith("#tab=")) return { kind: "tab", href, label: "Open the room" };
  if (href.startsWith("/")) return { kind: "page", href, label: "Open the page" };
  if (/^https?:\/\//.test(href)) return { kind: "site", href, label: "Open the site" };
  return { kind: "none", href, label: "No address yet" };
}

/** Every path, as a sentence and a way in. */
export function readPaths(atlas: { nodes: AtlasNode[]; edges: AtlasEdge[] }): PathRead[] {
  const byId = new Map(atlas.nodes.map((node) => [node.id, node]));
  const reads: PathRead[] = [];
  for (const edge of atlas.edges) {
    const from = byId.get(edge.from);
    const to = byId.get(edge.to);
    if (!from || !to) continue;
    reads.push({
      kind: edge.kind,
      from: edge.from,
      to: edge.to,
      fromLabel: from.label,
      sentence: `${VERB[edge.kind](from.label, to.label)}.`,
      verb: edge.kind,
      target: to,
    });
  }
  return reads;
}

/** The paths that start or end at one node. */
export function pathsAt(atlas: { nodes: AtlasNode[]; edges: AtlasEdge[] }, id: string): PathRead[] {
  return readPaths(atlas).filter((path) => path.from === id || path.to === id);
}

/* --------------------------------------------------- parts, as holograms */

export interface Hologram {
  label: string;
  note: string;
  /** Position relative to the node it hangs beside. */
  at: [number, number, number];
  /** How big, relative to a part's natural size. */
  scale: number;
}

/**
 * The parts of a thing, hung around it in the space.
 *
 * This is the answer to "the holograms were of the parts": they are not decoration
 * inside an opened node, they are the node's contents standing around it, so a room
 * says what is in it before you go in. The ring is open at the front, because the
 * label of the thing itself is in front of it.
 */
export function hologramsAround(
  node: Pick<AtlasNode, "parts" | "size">,
  limit = 6,
  radius = 4.2
): Hologram[] {
  const parts = (node.parts ?? []).slice(0, limit);
  if (!parts.length) return [];
  const span = Math.PI * 1.15;
  return parts.map((part, index) => {
    const angle = parts.length === 1 ? 0 : -span / 2 + (span * index) / (parts.length - 1);
    return {
      label: part.label,
      note: part.note ?? part.group ?? "",
      at: [
        Math.round(Math.sin(angle) * radius * 100) / 100,
        Math.round(-node.size * 0.9 * 100) / 100,
        Math.round(Math.cos(angle) * radius * 100) / 100,
      ],
      scale: 0.5 + Math.min(0.25, node.size / 24),
    };
  });
}

/* ------------------------------------------------- a project's own space */

export interface RoomPlace {
  label: string;
  /** What it is, for the panel. */
  note: string;
  href: string;
  /** Position relative to the project's own centre. */
  at: [number, number, number];
}

export interface ProjectRoom {
  id: string;
  label: string;
  /** The radius of the room, which grows with what the project holds. */
  radius: number;
  /** The landing page, standing in the middle: it is what the star *is*. */
  landing: RoomPlace | null;
  /** The rest of the pages, in an arc around it. */
  pages: RoomPlace[];
  /** The parts, on the floor between the pages and the middle. */
  parts: Hologram[];
}

/**
 * A project's own room, as geometry.
 *
 * The same rule the space uses for everything else: the thing you would see first
 * stands in the middle, the rest of the way in is an arc around it, and what it is
 * made of stands on the floor. It is computed from the project rather than authored,
 * so a project with forty pages gets a bigger room and one with four does not get an
 * empty one.
 */
export function roomOf(node: AtlasNode): ProjectRoom {
  const pages = node.pages ?? [];
  const radius = Math.max(22, 16 + Math.min(14, pages.length * 1.4));
  const [landing, ...rest] = pages;
  const shown = rest.slice(0, 12);
  const span = Math.PI * 1.5;
  return {
    id: node.id,
    label: node.label,
    radius: Math.round(radius * 10) / 10,
    landing: landing
      ? { label: landing.label, note: "Its landing page — the page that is the thing.", href: landing.href, at: [0, 0, 0] }
      : null,
    pages: shown.map((page, index) => {
      const angle = shown.length === 1 ? 0 : -span / 2 + (span * index) / (shown.length - 1);
      return {
        label: page.label,
        note: page.group ?? "One of its pages",
        href: page.href,
        at: [
          Math.round(Math.sin(angle) * radius * 10) / 10,
          Math.round((index % 2 === 0 ? 1 : -1) * 2 * 10) / 10,
          Math.round(Math.cos(angle) * radius * 10) / 10,
        ],
      };
    }),
    parts: hologramsAround(node, 8, radius * 0.55),
  };
}

/** One line about a room, for the entry button and the panel. */
export function roomLine(node: AtlasNode): string {
  const room = roomOf(node);
  const pages = node.pages?.length ?? 0;
  const parts = node.parts?.length ?? 0;
  return `${room.label}: ${pages} page${pages === 1 ? "" : "s"}, ${parts} part${parts === 1 ? "" : "s"}, a room ${room.radius} across.`;
}

/* ------------------------------------------------------------ the document */

/**
 * The space, written down.
 *
 * The Atlas is a room you fly through and a document you can read; this is the
 * second one. It is generated from the same grammar the engine draws, so the paper
 * and the sky cannot disagree about what a project is shaped like or where a path
 * goes.
 */
export function spaceAsMarkdown(atlas: { nodes: AtlasNode[]; edges: AtlasEdge[] }): string {
  const lines = ["# The space", "", structureLine(atlas.nodes), ""];

  lines.push("## The forms", "", "Nothing is only a sphere. What a thing is decides what it is drawn as.", "");
  for (const form of formsInUse(atlas.nodes)) {
    const detail = FORM[form.family];
    lines.push(`### ${form.what} — ${form.count}`, "", `*Because:* ${detail.because}`, "");
  }

  lines.push("## The paths", "", "Every wire in the sky, said out loud, with the page it ends on.", "");
  for (const kind of ["installs", "proves", "contains"] as const) {
    const paths = readPaths(atlas).filter((path) => path.kind === kind);
    if (!paths.length) continue;
    lines.push(`### ${kind} — ${paths.length}`, "");
    for (const path of paths) {
      const destination = destinationOf(path.target);
      const where = destination.kind === "none" ? "no address yet" : `[${destination.label}](${destination.href})`;
      lines.push(`- ${path.sentence} ${where}`);
    }
    lines.push("");
  }

  lines.push("## The rooms", "", "Every project's own space: its landing page in the middle, its other pages round it, its parts on the floor.", "");
  for (const project of atlas.nodes.filter((node) => node.kind === "project")) {
    const room = roomOf(project);
    lines.push(`### ${room.label}`, "", roomLine(project), "");
    if (room.landing) lines.push(`- Middle: [${room.landing.label}](${room.landing.href})`);
    for (const page of room.pages) lines.push(`- Round the edge: [${page.label}](${page.href})`);
    for (const part of room.parts) lines.push(`- On the floor: ${part.label}`);
    lines.push("");
  }

  return lines.join("\n");
}
