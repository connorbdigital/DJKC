/**
 * Every page the Studio has written.
 *
 * The space is a place you can fly through, which is a poor way to read. So the
 * pages the build emits — one per process, one per template demo — are also
 * listed here as data: a district of their own, one star each, and clicking one
 * hands you the page at a size you can actually read rather than a label you can
 * only look at.
 *
 * This list is the truth about what exists: if a page is not written by the build
 * it is not here, and if it is here, the build writes it.
 */
import { CAPABILITIES } from "./features.js";
import { SITE_TEMPLATES } from "./siteTemplates.js";

export interface StudioPage {
  id: string;
  label: string;
  /** Where the page lives on the built site. */
  url: string;
  /** What it is, in one line, for the star and the panel. */
  line: string;
  group: string;
}

const PROCESS_PAGES: StudioPage[] = CAPABILITIES.map((capability) => ({
  id: `page-${capability.id}`,
  label: capability.name,
  url: `/process/${capability.id}.html`,
  line: capability.summary,
  group: "A page per process",
}));

const ESTATE_PAGES: StudioPage[] = [
  {
    id: "page-atlas-json",
    label: "The space as data",
    url: "/atlas.json",
    line: "Every district, node, page, template, site and shipped change as JSON — so an agent asking what this repo can do does not have to read a canvas.",
    group: "For a machine",
  },
  {
    id: "page-llms",
    label: "llms.txt",
    url: "/llms.txt",
    line: "The short version, in the shape an answer engine expects: what this is, the pages, the templates, and where the data lives.",
    group: "For a machine",
  },
  {
    id: "page-llms-full",
    label: "llms-full.txt",
    url: "/llms-full.txt",
    line: "The same, page by page, for a reader that wants the content rather than the index.",
    group: "For a machine",
  },
];

const DOC_PAGES: StudioPage[] = [
  {
    id: "page-start-again",
    label: "If it were started again",
    url: "/process/start-again.html",
    line: "The three properties and the Atlas, rebuilt on paper: what a price source, a page registry and one renderer would change, with an order of work for each.",
    group: "The notes",
  },
];

const LIBRARY_PAGES: StudioPage[] = [
  {
    id: "page-library-tree",
    label: "The library as a tree",
    url: "/process/index.html",
    line: "Every shelf and every process under it, indented — the whole library in one page you can read without the 3D renderer.",
    group: "The library, written out",
  },
  {
    id: "page-rooms-text",
    label: "Every room, as text",
    url: "/process/rooms.txt",
    line: "All ten districts and everything in them, written out — the whole space readable without the 3D renderer.",
    group: "The library, written out",
  },
  {
    id: "page-library-text",
    label: "The library as plain text",
    url: "/process/index.txt",
    line: "The same tree with box-drawing characters: for a terminal, a paste, or a diff.",
    group: "The library, written out",
  },
];

const TEMPLATE_PAGES: StudioPage[] = [
  {
    id: "page-templates",
    label: "The seven templates",
    url: "/templates/",
    line: "One index for the seven business templates: what each one is, and a link into its own site.",
    group: "The template sites",
  },
  ...SITE_TEMPLATES.map((template, index) => ({
    id: `page-template-${template.id}`,
    label: `${template.name} — the demo`,
    url: `/templates/${template.id}/`,
    line: `${template.line} ${template.pages.length} pages, plus privacy and terms written from what the business needs.`,
    group: "The template sites",
    /* Kept for ordering: templates read in the order they are defined. */
    order: index,
  })),
];

export const STUDIO_PAGES: StudioPage[] = [
  ...PROCESS_PAGES,
  ...LIBRARY_PAGES,
  ...DOC_PAGES,
  ...TEMPLATE_PAGES,
  ...ESTATE_PAGES,
];

/** Grouped for the panel, in the order the groups appear in the list. */
export function pagesByGroup(): { group: string; pages: StudioPage[] }[] {
  const groups: { group: string; pages: StudioPage[] }[] = [];
  for (const page of STUDIO_PAGES) {
    const existing = groups.find((entry) => entry.group === page.group);
    if (existing) existing.pages.push(page);
    else groups.push({ group: page.group, pages: [page] });
  }
  return groups;
}

/** The address as a reader would say it: `/process/booking-desk.html`. */
export function pageAddress(url: string): string {
  return url.startsWith("/") ? url : `/${url}`;
}
