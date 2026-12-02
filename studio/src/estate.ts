/**
 * The estate, published as data.
 *
 * The space already knows every project, process, pack, template, page and todo.
 * That knowledge was only readable by a person looking at a canvas — which is the
 * one audience that does not need it. This file turns the same registry into three
 * things a machine can read: `atlas.json`, `llms.txt` and `llms-full.txt`.
 *
 * Nothing is written here that is not already true in the atlas: the counts are
 * counted, the pages are the pages the build writes, and a test asserts the two
 * cannot disagree.
 */
import type { Atlas } from "./atlas";
import { STUDIO_PAGES } from "./studioPages";
import { SITE_PACKS } from "./sitePacks";

/** Where this Studio is deployed: taken from the audit record, not typed twice. */
export const STUDIO_ORIGIN = SITE_PACKS.find((pack) => pack.id === "studio")!.url.replace(/\/$/, "");
import { SITE_TEMPLATES } from "./siteTemplates";
import { LANDED, TODOS } from "./resources";

export interface Facts {
  nodes: number;
  edges: number;
  districts: number;
  byKind: Record<string, number>;
  pages: number;
  templates: number;
  packs: number;
  todos: number;
  shipped: number;
}

/** Numbers measured from the registry, never typed. */
export function factsOf(atlas: Atlas): Facts {
  const byKind: Record<string, number> = {};
  for (const node of atlas.nodes) byKind[node.kind] = (byKind[node.kind] ?? 0) + 1;
  return {
    nodes: atlas.nodes.length,
    edges: atlas.edges.length,
    districts: atlas.districts.length,
    byKind,
    pages: STUDIO_PAGES.length,
    templates: SITE_TEMPLATES.length,
    packs: atlas.nodes.filter((node) => node.kind === "pack").length,
    todos: TODOS.length,
    shipped: LANDED.length,
  };
}

/** The machine-readable space: enough for an agent to answer "can it do X?" */
export function atlasJson(atlas: Atlas) {
  const facts = factsOf(atlas);
  return {
    name: "DJKC Studio",
    what: "A studio of sites and the processes they are made of, a shop, an artist site, and a space that draws all of it.",
    measured: facts,
    districts: atlas.districts.map((district) => ({
      id: district.id,
      label: district.label,
      blurb: district.blurb,
      holds: atlas.nodes.filter((node) => node.district === district.id).length,
    })),
    pages: STUDIO_PAGES.map((page) => ({ label: page.label, url: page.url, group: page.group, line: page.line })),
    templates: SITE_TEMPLATES.map((template) => ({
      id: template.id,
      name: template.name,
      trade: template.trade,
      line: template.line,
      pages: template.pages.map((page) => page.path),
      needs: template.needs,
      build: template.build,
      demo: `/templates/${template.id}/`,
    })),
    sites: SITE_PACKS.map((pack) => ({
      id: pack.id,
      label: pack.label,
      url: pack.url,
      line: pack.line,
      findings: pack.needs.map((need) => ({ severity: need.severity, title: need.title })),
    })),
    processes: atlas.nodes
      .filter((node) => node.kind === "capability" || node.kind === "pack" || node.kind === "step")
      .map((node) => ({ id: node.id, kind: node.kind, label: node.label, line: node.line })),
    shipped: LANDED.map((entry) => ({ ref: entry.ref, title: entry.title, date: entry.date })),
  };
}

/**
 * `llms.txt`: the short version, in the shape the convention asks for — a name, a
 * sentence, then links. Written for a reader that will not run JavaScript and has
 * one page to decide what this is.
 */
export function llmsText(atlas: Atlas): string {
  const facts = factsOf(atlas);
  const realPages = STUDIO_PAGES.filter((page) => !page.url.endsWith(".txt"));
  return `# DJKC Studio

> ${facts.nodes} things in one space: ${facts.templates} business templates, ${facts.packs} packs of processes, ${facts.pages} pages the build writes, ${facts.todos} todos and ${facts.shipped} shipped changes. The same data drives the 3D Atlas and this file.

## What it is

A studio that builds sites from processes: a booking form with a deposit, a token-gated desk, a calendar feed, a storefront, a page checker. Each process has a page. Each pack installs a set of them. Each business template starts from a pack.

## Pages

${realPages.map((page) => `- [${page.label}](${page.url}): ${page.line}`).join("\n")}

## Templates

${SITE_TEMPLATES.map((template) => `- ${template.name} (\`${template.trade}\`, ${template.build}): ${template.line} Demo at /templates/${template.id}/`).join("\n")}

## Sites

${SITE_PACKS.map((pack) => `- ${pack.label}: ${pack.line}`).join("\n")}

## Machine-readable

- [atlas.json](/atlas.json): the whole space as data — districts, nodes, pages, templates, sites, what has shipped.
- [llms-full.txt](/llms-full.txt): every page's text, for a reader that wants the content rather than the index.
- [rooms.txt](/process/rooms.txt): every district and everything in it, as plain text.
- [sitemap.xml](/sitemap.xml): the pages, with dates.

## Honesty

Dates come from git, not from a person. A screenshot is a file this repository took, or it says it is waiting. An audit finding carries what was seen. Where something is missing, the text says so.
`;
}

/** `llms-full.txt`: the same, expanded with the pages' own descriptions. */
export function llmsFullText(atlas: Atlas): string {
  const facts = factsOf(atlas);
  const lines = [llmsText(atlas), "\n---\n\n# Everything, page by page\n"];
  for (const page of STUDIO_PAGES) {
    lines.push(`## ${page.label}`);
    lines.push(`Address: ${page.url}`);
    lines.push(page.line);
    lines.push("");
  }
  lines.push("# The library, as a tree\n");
  lines.push("```");
  for (const node of atlas.nodes.filter((entry) => entry.kind === "capability")) {
    lines.push(`${node.label} — /process/${node.id.replace(/^cap-/, "")}.html`);
  }
  lines.push("```");
  lines.push("");
  lines.push(`Measured: ${facts.nodes} nodes, ${facts.edges} edges, ${facts.districts} districts.`);
  return `${lines.join("\n")}\n`;
}
