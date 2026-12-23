/**
 * A hologram of the project itself — not of the idea of a project.
 *
 * The room already had holograms, and they were the weakest thing in it: a
 * floating sheet with a name on it, one per module, so a project with forty parts
 * became forty glowing rectangles and no way to tell what any of them did. Stars
 * had the same problem at scale: the more there is, the less any one thing means.
 *
 * This module decides what goes on the glass. A project's hologram is built from
 * what the project actually contains — its pages, its parts, the notes that say
 * what each part is for — so the sheet is a contents page you can read from
 * across the room rather than a label with a name on it. Nothing here invents a
 * line: every one comes from the node, and a node with nothing to say gets a short
 * sheet rather than a long empty one.
 */
import type { AtlasNode } from "./atlas";

/**
 * Everything a hologram needs, and nothing it does not. Kept structural so the
 * same sheet can be built for an Atlas node in the room and for a project in the
 * gallery, without either having to know about the other's shape.
 */
export type HoloSource = Pick<AtlasNode, "id" | "label"> & {
  pages?: readonly { label: string; href?: string; group?: string }[];
  parts?: readonly { group: string; label: string; note?: string }[];
  sections?: readonly { title: string; lines: readonly string[] }[];
  facts?: readonly { label: string; value: string }[];
  href?: string;
  kind?: string;
};

export interface HoloLine {
  label: string;
  /** What it is for, when the node says. */
  note?: string;
  kind: "page" | "part" | "section" | "fact";
}

export interface Holo {
  id: string;
  title: string;
  /** The one line under the title: what kind of thing this is. */
  kicker: string;
  url: string | null;
  lines: HoloLine[];
  counts: { pages: number; parts: number; shown: number };
  /** Emissive colour, stable per project. */
  tint: string;
  /** How tall the sheet is, 0.6–1.9: more contents, more glass. */
  height: number;
  /** One sentence for a list view. */
  line: string;
}

const TINTS = ["#8b7bff", "#4fd1c5", "#f6ad55", "#f472b6", "#7dd3fc", "#a3e635", "#f87171", "#c084fc"];

/** A colour that belongs to the project and does not change between renders. */
export function holoTint(seed: string): string {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) hash = (hash * 31 + seed.charCodeAt(index)) % 100003;
  return TINTS[hash % TINTS.length]!;
}

/**
 * What a project contains, page first because a page is what a person can visit.
 *
 * A part that shares a name with a page is dropped: "prices.html" as a page and
 * "prices.html" as a part are one thing, and showing it twice makes the sheet
 * look fuller and read as padding.
 */
export function contentsOf(project: HoloSource): HoloLine[] {
  const lines: HoloLine[] = [];
  const seen = new Set<string>();
  for (const page of project.pages ?? []) {
    const key = page.label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    lines.push({ label: page.label, note: page.group, kind: "page" });
  }
  for (const part of project.parts ?? []) {
    const key = part.label.toLowerCase().replace(/\.(html|ts|tsx|mts|js)$/, "");
    if (seen.has(key) || seen.has(part.label.toLowerCase())) continue;
    seen.add(key);
    lines.push({ label: part.label, note: part.note ?? part.group, kind: "part" });
  }
  for (const section of project.sections ?? []) {
    if (!section.lines.length) continue;
    lines.push({ label: section.title, note: `${section.lines.length} lines`, kind: "section" });
  }
  for (const fact of project.facts ?? []) lines.push({ label: fact.label, note: fact.value, kind: "fact" });
  return lines;
}

const KICKER: Record<string, string> = {
  project: "a property",
  site: "a site",
  app: "an app",
  tool: "a tool",
  doc: "a document",
  todo: "a job",
};

export function holoFor(project: HoloSource, max = 7): Holo {
  const all = contentsOf(project);
  /* Pages and parts first: a sheet that opens with four facts reads as a caption,
     and a caption is not a contents page. */
  const order: Record<HoloLine["kind"], number> = { page: 0, part: 1, section: 2, fact: 3 };
  const ordered = [...all].sort((left, right) => order[left.kind] - order[right.kind]);
  const lines = ordered.slice(0, max);
  const counts = {
    pages: project.pages?.length ?? 0,
    parts: project.parts?.length ?? 0,
    shown: lines.length,
  };
  const height = Math.min(1.9, Math.max(0.6, 0.6 + lines.length * 0.17));
  const hidden = all.length - lines.length;
  const line = [
    `${project.label}`,
    counts.pages ? `${counts.pages} pages` : `${counts.parts} parts`,
    hidden > 0 ? `showing ${lines.length} of ${all.length}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return {
    id: project.id,
    title: project.label,
    kicker: (project.kind ? KICKER[project.kind] : undefined) ?? "a project",
    url: project.href ?? null,
    lines,
    counts,
    tint: holoTint(project.id),
    height,
    line,
  };
}

/** The note for one named part, used when a single star is promoted to a sheet. */
export function noteFor(project: HoloSource, label: string): string | undefined {
  const lower = label.toLowerCase();
  const page = (project.pages ?? []).find((entry) => entry.label.toLowerCase() === lower);
  if (page?.group) return page.group;
  const part = (project.parts ?? []).find((entry) => entry.label.toLowerCase() === lower);
  return part?.note;
}

/**
 * The walls of a hologram gallery: every project that has contents, biggest
 * first, with what is on its sheet. This is what the `Where` tab renders in HTML,
 * so the same reading exists whether or not WebGL is available.
 */
export function gallery(projects: readonly HoloSource[], max = 6): Holo[] {
  return projects
    .filter((project) => (project.pages?.length ?? 0) + (project.parts?.length ?? 0) > 0)
    .map((project) => holoFor(project, max))
    .sort((left, right) => right.counts.pages + right.counts.parts - (left.counts.pages + left.counts.parts));
}
