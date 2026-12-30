/**
 * A page, taken apart into the shapes that make it.
 *
 * The space has been showing a **plate**: a flat picture of a homepage, hung in
 * the room like a poster. A picture answers "what does it look like" and nothing
 * else — you cannot see that the header is 90 pixels tall and the sidebar is a
 * third of the width, because at poster size those are the same grey smudge.
 *
 * So this module reads the page instead of photographing it: the landmarks in the
 * markup (`header`, `nav`, `main`, `aside`, `footer`, `form`, `section`, and the
 * `div id="header"` that does the same job a thousand times a day), the headings
 * inside them, the repeated children that are a card grid, and the one block that
 * carries the `h1` and is therefore the hero. What comes out is a stack of boxes
 * with sizes derived from the page's own content — words, headings, links,
 * cards — not from a picture, and a 3D view can extrude it into something you can
 * walk around.
 *
 * Pure: a string in, data out. No DOM, no three.js, no fetch, so the tests can
 * hold the reading still while the drawing changes.
 */
import { pageFacts } from "./plate.js";

export type AnatomyKind = "header" | "nav" | "hero" | "section" | "cards" | "sidebar" | "form" | "footer" | "body";

/** What a block is, in the order a page is read and the order it is coloured. */
export const ANATOMY_KINDS: AnatomyKind[] = ["header", "nav", "hero", "section", "cards", "sidebar", "form", "footer", "body"];

export const ANATOMY_LABEL: Record<AnatomyKind, string> = {
  header: "Header",
  nav: "Navigation",
  hero: "Hero",
  section: "Section",
  cards: "Card grid",
  sidebar: "Sidebar",
  form: "Form",
  footer: "Footer",
  body: "Body",
};

/** One colour per kind, so the same part is the same colour in every page. */
export const ANATOMY_COLOUR: Record<AnatomyKind, string> = {
  header: "#7dd3fc",
  nav: "#a78bfa",
  hero: "#f472b6",
  section: "#34d399",
  cards: "#fbbf24",
  sidebar: "#fb923c",
  form: "#e879f9",
  footer: "#94a3b8",
  body: "#cbd5e1",
};

export interface AnatomyBlock {
  id: string;
  kind: AnatomyKind;
  /** The heading, the brand, or a short name for what this is. */
  label: string;
  /** One line of evidence: how many words, links or cards it holds. */
  detail: string;
  words: number;
  links: number;
  headings: string[];
  /** Cards, when this block is a repeated grid; 0 otherwise. */
  cards: number;
  /** The markup tag it came from, so the panel can say where the reading came from. */
  tag: string;
}

/** A block in space: a box standing in the stack, sized by what it holds. */
export interface AnatomyBox {
  block: AnatomyBlock;
  /** Centre of the box, in the page's own units (1 ≈ the page's full width). */
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
  depth: number;
}

export interface Anatomy {
  blocks: AnatomyBlock[];
  /** The page, ready to be drawn: boxes in reading order, top to bottom. */
  boxes: AnatomyBox[];
  /** Total height of the stack, so a camera can frame it without guessing. */
  height: number;
  /** What the reader recognised, for the panel: "8 blocks, 2 read from div ids". */
  note: string;
}

const stripTags = (html: string): string =>
  html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();

const wordsIn = (text: string): number => (text ? text.split(/\s+/).filter(Boolean).length : 0);

interface Region {
  tag: string;
  kind: AnatomyKind;
  start: number;
  end: number;
  inner: string;
  /** How certain the reading is: a real landmark beats an id that says header. */
  sure: boolean;
}

const LANDMARK = /<(header|nav|main|aside|footer|form|section|article)\b([^>]*)>/gi;
const ID_LANDMARK = /<div\b([^>]*(?:id|class)\s*=\s*["'][^"']*(header|nav|navigation|sidebar|aside|hero|footer|banner)[^"']*["'][^>]*)>/gi;

/** Where a region stops: the close of its own tag, or the tag that ends the page. */
function regionEnd(html: string, tag: string, from: number): number {
  const close = new RegExp(`</${tag}>`, "i");
  const rest = html.slice(from);
  const match = close.exec(rest);
  return match ? from + match.index + match[0].length : html.length;
}

function kindFor(tag: string, attributes: string): AnatomyKind {
  const named = `${tag} ${attributes}`.toLowerCase();
  if (/sidebar|aside/.test(named) && tag === "aside") return "sidebar";
  if (/sidebar/.test(named)) return "aside".includes(tag) ? "sidebar" : "sidebar";
  if (/footer/.test(named)) return "footer";
  if (/header|banner|masthead/.test(named)) return "header";
  if (/nav|menu/.test(named)) return "nav";
  if (/hero|jumbotron|masthead/.test(named)) return "hero";
  return "section";
}

/** Regions in the order they appear, with overlapping ones dropped (the outer wins). */
function regionsOf(html: string): Region[] {
  const found: Region[] = [];
  for (const match of html.matchAll(LANDMARK)) {
    const tag = (match[1] ?? "").toLowerCase();
    const start = match.index ?? 0;
    const end = regionEnd(html, tag, start);
    found.push({
      tag,
      kind: kindFor(tag, match[2] ?? ""),
      start,
      end,
      inner: html.slice(start, end),
      sure: true,
    });
  }
  for (const match of html.matchAll(ID_LANDMARK)) {
    const start = match.index ?? 0;
    /* A div that says header inside a real `header` is the same block twice. */
    if (found.some((region) => start >= region.start && start < region.end && region.tag !== "div")) continue;
    const end = regionEnd(html, "div", start);
    found.push({
      tag: "div",
      kind: kindFor("div", match[1] ?? ""),
      start,
      end,
      inner: html.slice(start, end),
      sure: false,
    });
  }
  found.sort((a, b) => a.start - b.start || b.end - a.end);

  /* `main` and `article` are wrappers, not parts: a page whose main opens with
     the headline has a hero, not a main. They are blocks only when nothing
     inside them is one — otherwise the page's furniture is buried inside its
     box and the drawing is a box around a box. */
  const wrappers = new Set(
    found
      .filter((region) => region.tag === "main" || region.tag === "article")
      .filter((region) => found.some((other) => other !== region && other.start > region.start && other.end <= region.end))
      .map((region) => region.start)
  );

  const kept: Region[] = [];
  for (const region of found) {
    if (wrappers.has(region.start)) continue;
    const ancestor = kept.find((other) => other.start <= region.start && other.end >= region.end);
    if (ancestor) {
      /* A nested landmark of the same kind is the same part written twice; a
         section inside a section is the outer section's content. */
      const same = ancestor.kind === region.kind || ancestor.tag === region.tag || ancestor.tag === "nav";
      const container = ancestor.tag === "header" || ancestor.tag === "nav" || ancestor.tag === "footer" || ancestor.tag === "aside";
      if (same || container || ancestor.tag === "section") continue;
    }
    kept.push(region);
  }
  return kept;
}

/** The heading inside a region, innermost first, as a label. */
function labelOf(inner: string): string {
  const heading = /<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/i.exec(inner) ?? /<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/i.exec(inner);
  const text = heading ? stripTags(heading[1] ?? "") : "";
  if (text) return text.length > 48 ? `${text.slice(0, 47)}…` : text;
  const text2 = stripTags(inner);
  return text2 ? (text2.length > 48 ? `${text2.slice(0, 47)}…` : text2) : "";
}

/** Repeated same-tag children directly inside a region: the shape of a card grid. */
function cardsIn(inner: string): number {
  const lists = [...inner.matchAll(/<(ul|ol)\b[^>]*>([\s\S]*?)<\/\1>/gi)];
  let best = 0;
  for (const list of lists) {
    const items = (list[2] ?? "").match(/<li\b/gi) ?? [];
    best = Math.max(best, items.length);
  }
  const cards = inner.match(/class\s*=\s*["'][^"']*(card|tile|item|panel)[^"']*["']/gi) ?? [];
  const grids = inner.match(/class\s*=\s*["'][^"']*(grid|columns|cards)[^"']*["']/gi) ?? [];
  if (cards.length >= 2) best = Math.max(best, cards.length);
  else if (grids.length >= 2) best = Math.max(best, grids.length);
  return best >= 2 ? best : 0;
}

const headingList = (inner: string): string[] =>
  [...inner.matchAll(/<h([1-4])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((match) => stripTags(match[2] ?? "")).filter(Boolean);

/**
 * The page, read.
 *
 * Order is the page's order, so a list of the blocks can be read top to bottom
 * and the sentences beside the 3D view and the boxes in it agree. A page with no
 * landmarks at all still gets one body block with its word count, because an
 * empty picture is a worse answer than a plain one.
 */
export function anatomyOf(html: string, url = "https://example.test/"): Anatomy {
  const facts = pageFacts(html, url);
  const regions = regionsOf(html);
  const blocks: AnatomyBlock[] = [];
  const body = /<body\b[^>]*>([\s\S]*)<\/body>/i.exec(html)?.[1] ?? html;
  let heroTaken = false;

  /* A headline that sits outside every landmark — the usual `main` with an `h1`
     directly inside it — is still the hero. It is added as its own block rather
     than relabelling whichever section happens to come first: a card grid is not
     a hero because it was early. */
  const h1 = /<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  const h1At = h1?.index ?? -1;
  const h1Inside = h1At >= 0 && regions.some((region) => h1At >= region.start && h1At < region.end);
  const heroWordsAfter = (from: number): number => {
    const rest = html.slice(from);
    const stop = /<(header|nav|aside|footer|section|form)\b/i.exec(rest);
    const slice = stop && (stop.index ?? 0) > 0 ? rest.slice(0, stop.index) : rest.slice(0, 1200);
    return wordsIn(stripTags(slice));
  };

  regions.forEach((region, index) => {
    if (!heroTaken && !h1Inside && h1At >= 0 && region.start > h1At) {
      const title = stripTags(h1?.[1] ?? "");
      blocks.push({
        id: "hero-open",
        kind: "hero",
        label: title.length > 48 ? `${title.slice(0, 47)}…` : title || "The headline",
        detail: `${heroWordsAfter(h1At)} words, ${(html.slice(h1At, region.start).match(/<a\b/gi) ?? []).length} links`,
        words: heroWordsAfter(h1At),
        links: (html.slice(h1At, region.start).match(/<a\b/gi) ?? []).length,
        headings: title ? [title] : [],
        cards: 0,
        tag: "<h1>",
      });
      heroTaken = true;
    }
    const words = wordsIn(stripTags(region.inner));
    const links = (region.inner.match(/<a\b/gi) ?? []).length;
    const headings = headingList(region.inner);
    const cards = cardsIn(region.inner);

    let kind = region.kind;
    /* The block with the h1 is the hero whoever wrote it: a `main` that opens
       with the headline is the hero, not a section that happens to be first. */
    if (!heroTaken && /<h1\b/i.test(region.inner) && (kind === "section" || kind === "hero")) {
      kind = "hero";
      heroTaken = true;
    }
    if (kind === "section" && cards > 0) kind = "cards";

    blocks.push({
      id: `${kind}-${index}`,
      kind,
      label: labelOf(region.inner) || ANATOMY_LABEL[kind],
      detail:
        kind === "cards"
          ? `${cards} cards, ${words} words`
          : `${words} word${words === 1 ? "" : "s"}, ${links} link${links === 1 ? "" : "s"}`,
      words,
      links,
      headings,
      cards,
      tag: region.sure ? `<${region.tag}>` : `<${region.tag}> with a landmark name`,
    });
  });

  if (blocks.length === 0) {
    blocks.push({
      id: "body-0",
      kind: "body",
      label: facts.title || "The page",
      detail: `${wordsIn(stripTags(body))} words, ${(body.match(/<a\b/gi) ?? []).length} links`,
      words: wordsIn(stripTags(body)),
      links: (body.match(/<a\b/gi) ?? []).length,
      headings: headingList(body),
      cards: cardsIn(body),
      tag: "<body>",
    });
  }

  /* A form is a block even inside a section: the thing people came to fill in is
     the thing worth seeing, and burying it inside "Contact" loses it. */
  if (!blocks.some((block) => block.kind === "form")) {
    const form = /<form\b[\s\S]*?<\/form>/i.exec(html);
    if (form) {
      const fields = (form[0].match(/<(input|textarea|select)\b/gi) ?? []).length;
      const after = blocks.findIndex((block) => block.kind === "footer");
      const block: AnatomyBlock = {
        id: "form-late",
        kind: "form",
        label: "A form",
        detail: `${fields} field${fields === 1 ? "" : "s"}`,
        words: wordsIn(stripTags(form[0])),
        links: 0,
        headings: headingList(form[0]),
        cards: 0,
        tag: "<form>",
      };
      if (after >= 0) blocks.splice(after, 0, block);
      else blocks.push(block);
    }
  }

  if (!heroTaken && h1At >= 0) {
    const title = stripTags(h1?.[1] ?? "");
    const block: AnatomyBlock = {
      id: "hero-late",
      kind: "hero",
      label: title.length > 48 ? `${title.slice(0, 47)}…` : title || "The headline",
      detail: `${heroWordsAfter(h1At)} words`,
      words: heroWordsAfter(h1At),
      links: 0,
      headings: title ? [title] : [],
      cards: 0,
      tag: "<h1>",
    };
    const before = blocks.findIndex((entry) => entry.kind === "footer");
    if (before >= 0) blocks.splice(before, 0, block);
    else blocks.push(block);
  }

  /* A header nobody wrote a landmark for is still a header if the page opens with
     the brand and the nav. Read, not guessed at: the first block's own tag. */
  const first = blocks[0];
  if (first && first.kind === "section" && /<nav\b/i.test(html.slice(0, 4000))) {
    first.kind = "nav";
    first.label = first.label || "Navigation";
  }

  const boxes = layoutOf(blocks);
  const height = boxes.reduce((top, box) => Math.min(top, box.y - box.height / 2), 0);
  const named = regions.filter((region) => !region.sure).length;
  return {
    blocks,
    boxes,
    height: Math.abs(height),
    note: `${blocks.length} block${blocks.length === 1 ? "" : "s"}${named ? `, ${named} read from a div's own name` : ""}`,
  };
}

/**
 * The stack: header at the top, footer at the bottom, a sidebar beside the
 * content it stands next to, and everything sized by what it holds.
 *
 * Sizes are in page units where the page is 1.0 wide, so the drawing code can
 * multiply by whatever scale the room wants. Heights are words ÷ a line, clamped:
 * a 2,000-word section is taller than a 40-word one and still fits in the room.
 */
export function layoutOf(blocks: AnatomyBlock[]): AnatomyBox[] {
  const boxes: AnatomyBox[] = [];
  const WIDE = 1;
  const INSET = 0.66;
  const GAP = 0.035;
  let cursor = 0;
  const sidebars: { index: number }[] = [];

  blocks.forEach((block, index) => {
    const words = Math.max(block.words, block.cards * 12, 1);
    const height =
      block.kind === "nav"
        ? 0.055
        : block.kind === "header"
          ? 0.075
          : block.kind === "footer"
            ? 0.08
            : Math.min(0.34, Math.max(0.09, 0.05 + words / 3200));
    const narrow = block.kind === "sidebar";
    const width = narrow ? 0.3 : block.kind === "header" || block.kind === "nav" || block.kind === "footer" ? WIDE : INSET;
    const x = narrow ? (WIDE - width) / 2 : 0;
    const box: AnatomyBox = {
      block,
      x,
      y: cursor - height / 2,
      z: narrow ? -0.02 : transformZ(block),
      width,
      height,
      depth: block.kind === "nav" || block.kind === "header" || block.kind === "footer" ? 0.05 : 0.09,
    };
    boxes.push(box);
    /* A sidebar stands beside, so it takes no room in the stack. */
    if (narrow) {
      sidebars.push({ index });
      return;
    }
    cursor -= height + GAP;
  });

  /* A sidebar stands beside its neighbour rather than under it: lift it back up
     to the row of the block that follows, so the stack reads like the page. */
  for (const entry of sidebars) {
    const next = boxes[entry.index + 1];
    if (!next) continue;
    const box = boxes[entry.index]!;
    box.y = next.y;
    box.z = 0.04;
  }
  return boxes;
}

/** Which layer a block sits on, so overlapping blocks never z-fight. */
function transformZ(block: AnatomyBlock): number {
  switch (block.kind) {
    case "hero":
      return 0.03;
    case "cards":
      return 0.02;
    case "form":
      return 0.05;
    default:
      return 0;
  }
}

/** The reading as the lines a panel shows, in page order. */
export function anatomyLines(anatomy: Anatomy): string[] {
  return anatomy.blocks.map((block, index) => `${String(index + 1).padStart(2, "0")} ${ANATOMY_LABEL[block.kind]} — ${block.label} · ${block.detail}`);
}

/**
 * The drawn form, small enough to send to a browser.
 *
 * The room asks the proxy for a page's plate and gets its anatomy in the same
 * breath, so the stack is drawn from the page's own markup rather than from a
 * picture of it. Blocks keep only what the drawing needs — the kind decides the
 * colour, the numbers decide the box — because nine pages of prose is a payload
 * nobody wants on a phone.
 */
export interface AnatomyBox3D {
  kind: AnatomyKind;
  label: string;
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
  depth: number;
}

export interface AnatomyStack {
  height: number;
  note: string;
  boxes: AnatomyBox3D[];
}

export function stackOf(anatomy: Anatomy): AnatomyStack {
  return {
    height: anatomy.height,
    note: anatomy.note,
    boxes: anatomy.boxes.map((box) => ({
      kind: box.block.kind,
      label: box.block.label,
      x: box.x,
      y: box.y,
      z: box.z,
      width: box.width,
      height: box.height,
      depth: box.depth,
    })),
  };
}

/** Is this a stack a room can draw? A proxy that answers with an error must not be trusted. */
export function isAnatomyStack(value: unknown): value is AnatomyStack {
  if (!value || typeof value !== "object") return false;
  const stack = value as Partial<AnatomyStack>;
  return (
    typeof stack.height === "number" &&
    stack.height > 0 &&
    Array.isArray(stack.boxes) &&
    stack.boxes.length > 0 &&
    stack.boxes.every(
      (box) =>
        Boolean(box) &&
        typeof box.kind === "string" &&
        ANATOMY_KINDS.includes(box.kind as AnatomyKind) &&
        ["x", "y", "z", "width", "height", "depth"].every((key) => typeof (box as unknown as Record<string, unknown>)[key] === "number")
    )
  );
}
