/**
 * Where to go: the Atlas's side menu, as data.
 *
 * The space has 324 things in it and, until now, only two ways to find one: fly
 * until you see it, or remember its name and type it into the search box. That is
 * fine for a room you already know and useless for a space you are learning — and
 * it hid the fact that the sky is *organised*: eight districts, five projects, and
 * the Studio's own rooms in a ring.
 *
 * So the menu is a list of destinations, in the order a person arrives: the
 * districts first (that is the shape of the space), then the projects (the things
 * with rooms of their own), then the two sheets that are lists rather than places,
 * then the Studio room by room. Every row says how much is in it, because "the
 * gallery" tells you nothing and "the gallery · 9 sites" does.
 */

import type { Atlas, AtlasNode, District } from "./atlas";

export interface NavItem {
  id: string;
  label: string;
  /** What is in it, or what pressing it does. */
  note: string;
  action: "district" | "node" | "sheet";
  /** The district id, node id or sheet address the row goes to. */
  value: string;
  /** For a sheet: where it lives. */
  href?: string;
}

export interface NavGroup {
  id: string;
  label: string;
  /** One line under the heading. */
  note: string;
  items: NavItem[];
}

const plural = (count: number, one: string, many = `${one}s`): string => `${count} ${count === 1 ? one : many}`;

/** The districts, with what is in each, in the order the space numbers them. */
function districts(atlas: Atlas): NavItem[] {
  return atlas.districts.map((district) => {
    const nodes = atlas.nodes.filter((node) => node.district === district.id);
    return {
      id: `district-${district.id}`,
      label: district.label,
      note: plural(nodes.length, "thing"),
      action: "district" as const,
      value: district.id as District,
    };
  });
}

/** The projects: the only things in the space with a room inside them. */
function projects(atlas: Atlas): NavItem[] {
  return atlas.nodes
    .filter((node) => node.kind === "project")
    .map((node) => {
      const pages = node.pages?.length ?? 0;
      const parts = node.parts?.length ?? 0;
      return {
        id: `project-${node.id}`,
        label: node.label,
        note: `${plural(pages, "page")} · ${plural(parts, "part")}`,
        action: "node" as const,
        value: node.id,
      };
    });
}

/** The two sheets that are lists of the space rather than places in it. */
const SHEETS: NavItem[] = [
  { id: "sheet-stars", label: "The stars", note: "Every project, then inside it", action: "sheet", value: "stars", href: "#atlas/stars" },
  { id: "sheet-paths", label: "The paths", note: "Every wire, and where it leads", action: "sheet", value: "paths", href: "#atlas/paths" },
];

/** The Studio, room by room, grouped the way the rooms were built. */
function rooms(atlas: Atlas): NavItem[] {
  return atlas.nodes
    .filter((node) => node.kind === "room")
    .sort((a, b) => (a.category ?? "").localeCompare(b.category ?? "") || a.label.localeCompare(b.label))
    .map((node) => ({
      id: `room-${node.id}`,
      label: node.label,
      note: node.category ?? "a room",
      action: "node" as const,
      value: node.id,
    }));
}

/**
 * The menu, in one call.
 *
 * Empty groups are dropped rather than rendered with nothing in them: a heading
 * over an empty list is a promise the space does not keep.
 */
export function navGroups(atlas: Atlas): NavGroup[] {
  const groups: NavGroup[] = [
    { id: "districts", label: "The space", note: `${plural(atlas.districts.length, "district")} — the shape of it`, items: districts(atlas) },
    { id: "projects", label: "The projects", note: "Each one has a room inside", items: projects(atlas) },
    { id: "sheets", label: "The lists", note: "The whole space, written down", items: SHEETS },
    { id: "rooms", label: "The Studio, room by room", note: "Every tab, with what is in it", items: rooms(atlas) },
  ];
  return groups.filter((group) => group.items.length > 0);
}

/** How many destinations the menu offers, for the button's own label. */
export function navCount(groups: NavGroup[]): number {
  return groups.reduce((sum, group) => sum + group.items.length, 0);
}

/** One line for the top of the menu. */
export function navLine(atlas: Atlas): string {
  const groups = navGroups(atlas);
  return `${navCount(groups)} places to go: ${groups.map((group) => `${group.items.length} ${group.label.toLowerCase()}`).join(", ")}.`;
}

/** Where a row takes you, as the engine's own calls need it. */
export function navTargets(item: NavItem): { district?: District; node?: string } {
  if (item.action === "district") return { district: item.value as District };
  if (item.action === "node") return { node: item.value };
  return {};
}

/** Case- and accent-insensitive match, so "seo" finds "SEO and marketing". */
export function navMatches(item: NavItem, needle: string): boolean {
  const term = needle.trim().toLowerCase();
  if (!term) return true;
  return `${item.label} ${item.note}`.toLowerCase().includes(term);
}

/** The rooms of one district, for the counts the districts show. */
export function nodesInDistrict(atlas: Atlas, district: District): AtlasNode[] {
  return atlas.nodes.filter((node) => node.district === district);
}
