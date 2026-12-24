/**
 * How busy the Atlas is allowed to be.
 *
 * The Atlas is a room with everything in it at once, which is the point — and
 * also the problem. Fifty-seven nodes, each with a label, each with a glow, and
 * a handful of holograms on top, is a sky you cannot read: every name the same
 * size, every name shouting, so no name is found. Turning the labels off would
 * fix the noise and lose the meaning.
 *
 * So this decides what each node *is* at a given moment, from three things:
 *
 *   - **What it holds.** A node with contents worth reading (pages, parts, a
 *     project's own material) earns a hologram; a node that is a single fact
 *     stays a star. That is the whole reason some are glass and some are light.
 *   - **How close you are to it.** The thing you selected, its district, and the
 *     biggest things in the space are the ones that keep a name. Everything else
 *     keeps its star and loses its text, and the star is still clickable.
 *   - **How much room there is.** A budget, in numbers, so "calm" is a promise
 *     rather than a hope: nine names, three holograms, the rest quiet.
 *
 * Nothing here touches the scene: it returns a plan, and the engine obeys it.
 * That is what makes it testable, and it is why the same plan can drive a flat
 * list when there is no WebGL.
 */
import type { AtlasNode } from "./atlas";

export type Representation = "holo" | "star";
export type Density = "calm" | "balanced" | "dense";

export interface DensityBudget {
  /** How many nodes may carry a name. */
  labels: number;
  /** How many nodes may hang a hologram of their contents. */
  holos: number;
  /** Whether a node that is not labelled still keeps its glow. */
  glow: boolean;
}

export const BUDGETS: Record<Density, DensityBudget> = {
  calm: { labels: 9, holos: 3, glow: false },
  balanced: { labels: 24, holos: 6, glow: true },
  dense: { labels: Number.POSITIVE_INFINITY, holos: 12, glow: true },
};

export const DENSITY_LABEL: Record<Density, string> = {
  calm: "Calm — names for the few, stars for the rest",
  balanced: "Balanced — a name for everything worth reading",
  dense: "Dense — everything named, as it was",
};

export interface NodeReading {
  id: string;
  label: string;
  repr: Representation;
  /** Whether the node keeps its name in the room. */
  named: boolean;
  /** Whether it keeps its glow. */
  glow: boolean;
  /** How many contents lines its hologram carries (0 when it is a star). */
  lines: number;
  /** Why it is what it is, in one clause. */
  because: string;
}

export interface LegibilityPlan {
  density: Density;
  readings: NodeReading[];
  /** The ids that keep a name, for a renderer that only wants the set. */
  named: string[];
  /** The ids that hang a hologram. */
  holos: string[];
  counts: { total: number; named: number; holos: number; quiet: number };
  line: string;
}

/** What a node holds, in the terms the hologram would show. */
export function contentsCount(node: Pick<AtlasNode, "pages" | "parts" | "sections" | "facts" | "modules">): number {
  return (
    (node.pages?.length ?? 0) +
    (node.parts?.length ?? 0) +
    (node.sections?.length ?? 0) +
    (node.facts?.length ?? 0) +
    (node.modules?.length ?? 0)
  );
}

/**
 * How much a node deserves the room's attention.
 *
 * Deliberately not a score of importance in the abstract: a project with twenty
 * pages and a live address is worth more of the sky than a blog post, and a node
 * you selected is worth more than either, because you asked for it.
 */
export function weightOf(node: AtlasNode): number {
  const kindWeight: Record<string, number> = {
    project: 40,
    pack: 22,
    site: 26,
    app: 26,
    process: 12,
    capability: 10,
    page: 8,
    pathway: 8,
    todo: 2,
    link: 2,
    built: 4,
  };
  const contents = contentsCount(node);
  return (kindWeight[node.kind] ?? 4) + Math.min(30, contents * 1.5) + (node.href ? 4 : 0);
}

export function legibilityPlan(
  nodes: AtlasNode[],
  options: { density?: Density; focus?: string | null; district?: string | null } = {}
): LegibilityPlan {
  const density = options.density ?? "calm";
  const budget = BUDGETS[density];
  const ranked = [...nodes].sort((left, right) => weightOf(right) - weightOf(left));

  /* A hologram is for a node with contents to show. A node that holds two things
     gets a name, not a sheet: glass with one line on it is a worse label. */
  const holoCandidates = ranked.filter((node) => contentsCount(node) >= 3);
  const holos = new Set(holoCandidates.slice(0, budget.holos).map((node) => node.id));
  if (options.focus && holoCandidates.some((node) => node.id === options.focus)) holos.add(options.focus);

  /* Names: the focused node first, then its district, then the heaviest. */
  const named: string[] = [];
  const push = (node: AtlasNode) => {
    if (named.length >= budget.labels || named.includes(node.id)) return;
    named.push(node.id);
  };
  const focused = options.focus ? nodes.find((node) => node.id === options.focus) : undefined;
  if (focused) push(focused);
  for (const node of ranked) if (node.id === options.focus || node.district === options.district) push(node);
  for (const node of ranked) push(node);

  const readings = nodes.map((node): NodeReading => {
    const isHolo = holos.has(node.id);
    const isNamed = named.includes(node.id);
    const contents = contentsCount(node);
    const because =
      node.id === options.focus
        ? "the one you selected"
        : isHolo
          ? `${contents} things inside, and one of the few worth glass`
          : isNamed
            ? node.district === options.district && options.district
              ? "in the district you are standing in"
              : "big enough to keep its name at this density"
            : contents > 0
              ? "a star, with its contents one click away"
              : "a star: one fact, and it does not need a sheet";
    return {
      id: node.id,
      label: node.label,
      repr: isHolo ? "holo" : "star",
      named: isNamed,
      glow: isNamed || budget.glow,
      lines: isHolo ? Math.min(5, contents) : 0,
      because,
    };
  });

  const quiet = readings.filter((reading) => !reading.named && reading.repr === "star").length;
  return {
    density,
    readings,
    named: readings.filter((reading) => reading.named).map((reading) => reading.id),
    holos: readings.filter((reading) => reading.repr === "holo").map((reading) => reading.id),
    counts: { total: readings.length, named: named.length, holos: holos.size, quiet },
    line: `${readings.length} things: ${holos.size} holograms, ${named.length} names, ${quiet} quiet stars — ${DENSITY_LABEL[
      density
    ].split(" — ")[0]!.toLowerCase()}.`,
  };
}
