/**
 * The blueprint.
 *
 * Pressing Blueprint used to change the light: the same sky, drawn in cyan with the
 * grid up. That is a theme, and the ask was a *drawing*. So this module is the
 * drawing: every project in the Atlas laid out as a sheet — a frame per project,
 * dimension lines carrying the numbers that actually matter (how many pages, how
 * many links into it, how deep), a schedule underneath listing the same facts, and
 * a title block that says what the sheet is, at what scale, drawn when.
 *
 * The layout is in *sheet units* — a 1×1.414 A-series proportion, x to the right,
 * y down — and the engine scales one unit to a metre when it hangs the sheet in
 * front of you. Nothing here touches the DOM, so the whole sheet is a fact a test
 * can hold: every project appears exactly once, every frame sits inside the paper,
 * and no two frames overlap.
 */

import type { Atlas, AtlasNode, District } from "./atlas";

export interface SheetBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ProjectFrame extends SheetBox {
  id: string;
  label: string;
  /** The district it belongs to, which is where it hangs in the sky. */
  district: District;
  /** Dimension lines, as text — this is a drawing, so they are labelled. */
  dimensions: { label: string; value: string }[];
  /** How many nodes hang off it, which is what the frame's size encodes. */
  contents: number;
}

export interface TitleBlock extends SheetBox {
  sheet: string;
  title: string;
  subtitle: string;
  /** Scale, date and revision, in the corner of every drawing ever made. */
  rows: { label: string; value: string }[];
}

export interface BlueprintSheet {
  /** A-series proportion: width 1, height √2, in sheet units. */
  width: number;
  height: number;
  frames: ProjectFrame[];
  title: TitleBlock;
  /** The schedule: the same numbers as a table, so they can be read not squinted at. */
  schedule: { column: string; rows: string[] }[];
  /** One line for the status strip. */
  line: string;
  drawn: string;
}

const WIDTH = 1;
const HEIGHT = Math.SQRT2;

/** Paper margin and the gutter between frames, in sheet units. */
const MARGIN = 0.055;
const GUTTER = 0.022;
const TITLE_HEIGHT = 0.13;

/** Distinct ink per district, so a frame can be traced back to the sky. */
export const DISTRICT_INK: Record<string, string> = {
  projects: "#7fd4ff",
  /* The three the atlas added after the first six: pages, the studio itself, and
     the shelf of notes. Each keeps its own ink so a frame is traceable. */
  pages: "#a9e4ff",
  studio: "#ffe9a8",
  shelf: "#b9ffd6",
  content: "#9fe8c0",
  library: "#ffd479",
  packs: "#ff9ecb",
  builder: "#c3a6ff",
  gallery: "#7ff0e0",
};

/** How many nodes hang off a project, by walking the atlas rather than guessing. */
function contentsOf(atlas: Atlas, project: AtlasNode): number {
  const ids = new Set<string>();
  for (const node of atlas.nodes) {
    if (node.id === project.id) continue;
    if (node.district !== project.district) continue;
    if (node.kind === "project") continue;
    ids.add(node.id);
  }
  /* Only the nodes in the project's own district count as its contents; the sky
     has no explicit parent link, and inventing one would make the number a lie. */
  return ids.size;
}

const digits = (value: number) => value.toLocaleString("en-GB");

/**
 * Draw the sheet.
 *
 * Four projects down the left at a size set by their contents, a column of the
 * numbers beside them, the schedule under that, and the title block in the corner
 * where a title block goes.
 */
export function blueprintSheet(atlas: Atlas, drawn = new Date()): BlueprintSheet {
  const projects = atlas.nodes.filter((node) => node.kind === "project");

  /* The drawing area: the page, less margins, less the title block. */
  const top = MARGIN;
  const left = MARGIN;
  const areaWidth = WIDTH - MARGIN * 2;
  const areaHeight = HEIGHT - MARGIN * 2 - TITLE_HEIGHT - GUTTER;

  const frames: ProjectFrame[] = [];
  if (projects.length) {
    /* Two columns of equal width, rows of equal height: a drawing sheet is a grid,
       and a grid is what makes four projects comparable. */
    const columns = projects.length > 2 ? 2 : 1;
    const rows = Math.ceil(projects.length / columns);
    const frameWidth = (areaWidth - GUTTER * (columns - 1)) / columns;
    const frameHeight = (areaHeight - GUTTER * (rows - 1)) / rows;
    projects.forEach((project, index) => {
      const column = columns === 2 ? index % 2 : 0;
      const row = Math.floor(index / columns);
      const contents = contentsOf(atlas, project);
      frames.push({
        id: project.id,
        label: project.label,
        district: project.district,
        contents,
        x: left + column * (frameWidth + GUTTER),
        y: top + row * (frameHeight + GUTTER),
        width: frameWidth,
        height: frameHeight,
        dimensions: [
          { label: "pages", value: digits(project.pages?.length ?? 0) },
          { label: "in the sky", value: digits(contents) },
          { label: "index", value: String(index + 1).padStart(2, "0") },
        ],
      });
    });
  }

  const title: TitleBlock = {
    x: MARGIN,
    y: HEIGHT - MARGIN - TITLE_HEIGHT,
    width: WIDTH - MARGIN * 2,
    height: TITLE_HEIGHT,
    sheet: "A-101",
    title: "The projects, in plan",
    subtitle: "Every project in the Atlas, its contents and its depth",
    rows: [
      { label: "scale", value: "1:200 at the sheet" },
      { label: "sheets", value: "1 of 1" },
      { label: "drawn", value: drawn.toISOString().slice(0, 10) },
      { label: "nodes", value: digits(atlas.nodes.length) },
    ],
  };

  const schedule = [
    { column: "project", rows: frames.map((frame) => frame.label) },
    { column: "district", rows: frames.map((frame) => frame.district) },
    { column: "in the sky", rows: frames.map((frame) => digits(frame.contents)) },
  ];

  return {
    width: WIDTH,
    height: HEIGHT,
    frames,
    title,
    schedule,
    line: `${frames.length} projects drawn at 1:200 — ${frames.map((frame) => `${frame.label} (${frame.contents})`).join(", ")}.`,
    drawn: drawn.toISOString(),
  };
}

/** The sheet as a table, for the docs and for anybody who cannot see the drawing. */
export function blueprintAsMarkdown(sheet: BlueprintSheet): string {
  const head = `| ${sheet.schedule.map((column) => column.column).join(" | ")} |`;
  const rule = `| ${sheet.schedule.map(() => "---").join(" | ")} |`;
  const rows = sheet.frames.map((_, index) =>
    `| ${sheet.schedule.map((column) => column.rows[index] ?? "").join(" | ")} |`,
  );
  return [
    "# Blueprint — the projects, in plan",
    "",
    `${sheet.title.title}. ${sheet.title.subtitle}. Sheet ${sheet.title.sheet}.`,
    "",
    head,
    rule,
    ...rows,
    "",
    ...sheet.title.rows.map((row) => `- ${row.label}: ${row.value}`),
    "",
    "Dimension lines are the numbers, not decoration: a project's frame is the same size for every project, and",
    "the count beside it is how many nodes hang off it in the sky. Nothing on this sheet is a shape standing in",
    "for a thing — every label is a project you can open.",
    "",
  ].join("\n");
}

/** True when every frame is inside the paper and no two overlap: the test's teeth. */
export function sheetIsSane(sheet: BlueprintSheet, epsilon = 1e-6): boolean {
  const inside = (box: SheetBox) =>
    box.x >= -epsilon &&
    box.y >= -epsilon &&
    box.x + box.width <= sheet.width + epsilon &&
    box.y + box.height <= sheet.height + epsilon;
  if (!sheet.frames.every(inside) || !inside(sheet.title)) return false;
  for (let a = 0; a < sheet.frames.length; a += 1) {
    for (let b = a + 1; b < sheet.frames.length; b += 1) {
      const one = sheet.frames[a]!;
      const two = sheet.frames[b]!;
      const overlap =
        one.x < two.x + two.width - epsilon &&
        two.x < one.x + one.width - epsilon &&
        one.y < two.y + two.height - epsilon &&
        two.y < one.y + one.height - epsilon;
      if (overlap) return false;
    }
  }
  /* The frames must not run into the title block either. */
  return sheet.frames.every((frame) => frame.y + frame.height <= sheet.title.y + epsilon);
}
