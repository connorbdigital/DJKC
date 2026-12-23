/**
 * The work, as pictures.
 *
 * Everywhere else in the Studio a project is a paragraph and a set of facts. This is
 * the same list as a wall: a card per property, the picture we took of it, one line
 * about what it is for, and the two links that matter — the thing itself, and its
 * star in the Atlas.
 *
 * Two honesty rules, both learned from the Atlas:
 *
 *   - **Our picture first.** A shot taken by `scripts/shoot-homepages.mts` and
 *     committed to `public/shots/` is the one the build shipped with. A render from
 *     somebody else's server is a fallback, and the card says which it used.
 *   - **A wall with a gap on it.** The Studio and the CRM have no picture: one is
 *     the thing you are looking at, the other is behind a login. A card without a
 *     picture says so rather than showing a mock-up pretending to be a screenshot.
 */

import { PROJECTS, SITES, shotFor } from "./atlas";

export interface ShowcaseCard {
  id: string;
  label: string;
  /** One line about what this is for. */
  line: string;
  href: string;
  /** The picture to show: ours where a file exists, otherwise a render. */
  shot: string;
  /** Whether the picture is one we took. */
  own: boolean;
  /** What it is made of, counted. */
  parts: number;
  pages: number;
  facts: { label: string; value: string }[];
  /** Its star in the 3D Atlas, so a card can send you there. */
  atlas: string;
}

/** The shots we took ourselves, read from the same manifest the Atlas reads. */
let manifest: Record<string, { file?: string }> = {};
try {
  const files = import.meta.glob("./generated/shots.json", { eager: true, import: "default" }) as Record<
    string,
    Record<string, { file?: string }>
  >;
  manifest = files["./generated/shots.json"] ?? {};
} catch {
  manifest = {};
}

export const ownShotFile = (id: string): string | null =>
  typeof manifest[id]?.file === "string" ? manifest[id]!.file! : null;

/** The properties, with their pictures. Order is the order of `PROJECTS`. */
export const SHOWCASE: ShowcaseCard[] = PROJECTS.map((project) => {
  const own = ownShotFile(project.id);
  return {
    id: project.id,
    label: project.label,
    line: project.line,
    href: project.href,
    shot: own ?? shotFor(project.id, project.href),
    own: Boolean(own),
    parts: project.parts.length,
    pages: project.pages.length,
    facts: project.facts.map((fact) => ({ label: fact.label, value: fact.value })),
    atlas: `#atlas/${project.id}`,
  };
});

export interface ReferenceCard {
  id: string;
  label: string;
  line: string;
  href: string;
  shot: string;
  own: boolean;
}

/**
 * The sites worth looking at that are not already on the wall.
 *
 * `SITES` lists two of our own properties under their own names — the band's site
 * and the shop — so they are filtered out by address rather than by name: a shelf
 * that repeats the wall above it is not a shelf.
 */
const PROPERTY_URLS = new Set<string>(PROJECTS.map((project) => project.href));

export const REFERENCES: ReferenceCard[] = SITES.filter(
  (site) => ownShotFile(site.id) && !PROPERTY_URLS.has(site.url)
).map((site) => ({
  id: site.id,
  label: site.label,
  line: site.what,
  href: site.url,
  shot: ownShotFile(site.id)!,
  own: true,
}));

/** One line for the top of the page. */
export function showcaseLine(cards: ShowcaseCard[] = SHOWCASE): string {
  const pictured = cards.filter((card) => card.own).length;
  return `${cards.length} properties · ${pictured} with a picture we took · ${cards.reduce((total, card) => total + card.pages, 0)} pages between them · ${SITES.length} reference sites beside it.`;
}
