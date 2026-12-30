/**
 * Rooms as queries, and layouts as arithmetic that can be tested.
 *
 * The space used to be laid out inline: `(column - 2.5) * 13` here, `20 + row * 10`
 * there, an arm radius measured by hand. That works until there is a new kind of
 * thing, at which point the only way to know whether it overlaps a project is to
 * fly to it and look.
 *
 * These are pure functions instead — `(count, room) => positions` — so a room can
 * be checked without a browser: no two things in the same place, nothing outside
 * the room's own footprint, and the same answer every time.
 */
import type { District } from "./atlas.js";

export type LayoutName = "wall" | "ring" | "shelf";

export interface Room {
  id: District;
  label: string;
  /** What belongs in this room. The room does not know the node's kind. */
  accepts: (node: { kind: string; district: string }) => boolean;
  layout: LayoutName;
}

export interface Placement {
  position: [number, number, number];
  /** For a wall: which column and row, so a caller can label a heading. */
  column: number;
  row: number;
}

export interface LayoutOptions {
  /** The room's centre, from `DISTRICTS`. */
  origin: [number, number, number];
  /** How many fit side by side before a new row starts. */
  columns?: number;
  /** Gap between things, in world units. */
  spacing?: number;
  /** How far each row steps back, so a wall reads as depth rather than a crowd. */
  rowDepth?: number;
}

/** A flat wall of things, centred on the room: shelves of pages, notes, links. */
export function wallLayout(count: number, options: LayoutOptions): Placement[] {
  const columns = Math.max(1, options.columns ?? 6);
  const spacing = options.spacing ?? 13;
  const rowDepth = options.rowDepth ?? 4;
  const [ox, oy, oz] = options.origin;
  const rows = Math.ceil(count / columns);
  return Array.from({ length: count }, (_, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    /* Centre each row on the room rather than on the widest row, so a short last
       row sits under the middle of the wall instead of hanging off one end. */
    const inRow = Math.min(columns, count - row * columns);
    const spread = (inRow - 1) / 2;
    return {
      position: [
        round(ox + (column - spread) * spacing),
        round(oy + (rows - 1) * 4 - row * 8),
        round(oz + row * rowDepth),
      ],
      column,
      row,
    };
  });
}

/** A ring of things around the room: what a district looks like from the air. */
export function ringLayout(count: number, options: LayoutOptions & { radius?: number }): Placement[] {
  const [ox, oy, oz] = options.origin;
  const radius = options.radius ?? 17;
  return Array.from({ length: Math.max(count, 1) }, (_, index) => {
    const angle = (index / Math.max(count, 1)) * Math.PI * 2 - Math.PI / 2;
    return {
      position: [
        round(ox + Math.cos(angle) * radius),
        round(oy + Math.sin(angle * 2) * 2),
        round(oz + Math.sin(angle) * radius),
      ],
      column: index,
      row: 0,
    };
  });
}

/** Lay a room out by name, so a room's data decides its shape, not the caller. */
export function layoutRoom(layout: LayoutName, count: number, options: LayoutOptions): Placement[] {
  if (layout === "ring") return ringLayout(count, options);
  return wallLayout(count, options);
}

const round = (value: number) => Math.round(value * 100) / 100;

/** The closest two things in a room are allowed to be, so nothing is inside anything. */
export function minDistance(placements: Placement[]): number {
  let best = Infinity;
  for (let a = 0; a < placements.length; a += 1) {
    for (let b = a + 1; b < placements.length; b += 1) {
      const [ax, ay, az] = placements[a]!.position;
      const [bx, by, bz] = placements[b]!.position;
      best = Math.min(best, Math.hypot(ax - bx, ay - by, az - bz));
    }
  }
  return best;
}

/**
 * A room as text.
 *
 * Rule 6 says text comes first, and until this existed there was no way to check
 * it: the space was the only way to see what a district held. Every room now has
 * a text view — a heading and one line per thing — which is what the tree, the
 * list and a screen reader all read.
 */
export function roomsText(
  nodes: { label: string; kind: string; district: string }[],
  districts: { id: string; label: string; blurb: string }[]
): string {
  const lines: string[] = [];
  for (const district of districts) {
    const inRoom = nodes.filter((node) => node.district === district.id);
    lines.push(`${district.label} — ${inRoom.length}`);
    lines.push(`  ${district.blurb}`);
    for (const node of inRoom) lines.push(`  · ${node.label}`);
    lines.push("");
  }
  return lines.join("\n");
}
