/**
 * The two menus.
 *
 * Both answers to "where is everything" are built from the same entries: the Atlas
 * menu lists everything in the space, the Studio menu lists everything in the
 * Studio, and neither keeps its own copy of the list. An entry is a thing you can
 * open — a tab, a room, a project, a node in the sky, a document the build writes —
 * with the words that describe it and where it goes.
 *
 * Everything here comes from the modules that own the facts: `tabs.ts` for the tabs,
 * `studioAtlas.ts` for the rooms and places, `atlas.ts` for the projects and nodes,
 * and one list of the documents the build actually writes. So a menu cannot drift
 * from the thing it is a menu of, and the tests hold that: every tab is in the
 * Studio menu, every place is in both, every node is in the Atlas menu.
 */

import type { Atlas, AtlasNode, District } from "./atlas";
import { PLACES, STUDIO_DISTRICTS, type Place } from "./studioAtlas";
import { TABS, type Tab } from "./tabs";
import { studioParts } from "./studioParts";

export type EntryKind = "tab" | "place" | "project" | "node" | "document" | "control";

export interface Entry {
  id: string;
  kind: EntryKind;
  /** The group it is filed under, which is also the heading it is listed under. */
  group: string;
  label: string;
  /** One line: what it is, or why you would open it. */
  hint: string;
  /** Where it goes, when it goes anywhere. `#…` hashes, tab ids, or a file path. */
  href?: string;
}

/**
 * The documents the build writes. Listed here rather than discovered, because a
 * bundle cannot read the directory it was built from — and a test checks each one
 * exists in `docs/`, so the list is a claim the repository can hold.
 */
export const STUDIO_DOCUMENTS: { file: string; label: string; hint: string }[] = [
  { file: "CHALKBOARD-3D.md", label: "The chalkboard", hint: "Every lane on the board, and what was held back" },
  { file: "BLUEPRINT.md", label: "The blueprint", hint: "The projects as a schedule: pages, contents, sheet number" },
  { file: "STUDIO-ATLAS.md", label: "The building", hint: "A place for every tab, in six districts, and what is in each" },
  { file: "STUDIO-PARTS.md", label: "The parts", hint: "Every part of every room, filed by category" },
  { file: "LINKS.md", label: "Every link, checked", hint: "Every address the Studio and the Atlas emit, and whether it resolves" },
  { file: "LINKS-LIVE.md", label: "Every outside link, live", hint: "The same addresses on other people's servers, fetched weekly with the network on" },
  { file: "WHERE-EACH-IS.md", label: "Where each is", hint: "The three sites, their stage and their next action" },
  { file: "ANSWERS.md", label: "The answers sweep", hint: "The AEO and GEO scores, with the checks behind them" },
  { file: "SEO-SWEEP.md", label: "The SEO sweep", hint: "The same sweep for search: titles, descriptions, schema" },
  { file: "AUDIT-TODOS.md", label: "The audit todos", hint: "What the audits found, fed into the lane" },
  { file: "SUPPLIER-AOSOM.md", label: "The supplier letter", hint: "The questions for Aosom and the reply to send" },
  { file: "PAYMENTS-SITEBUILDUP.md", label: "Payment options", hint: "What a client can pay with, and what each costs" },
  { file: "CAR.md", label: "The car", hint: "What the model is, who made it, and its licence" },
  { file: "RULES.md", label: "The rules", hint: "The decisions this repository keeps, and why" },
  { file: "TODO.md", label: "The todo", hint: "The list as text, for anything that cannot read the Studio" },
];

/** The controls in the space that are worth naming in a menu. */
export const ATLAS_CONTROLS: Entry[] = [
  { id: "control-chalkboard", kind: "control", group: "In the space", label: "Chalkboard", hint: "Stand the todo board in front of you" },
  { id: "control-car", kind: "control", group: "In the space", label: "Park the car", hint: "The Kenney saloon, on the ground to your right" },
  { id: "control-blueprint", kind: "control", group: "In the space", label: "Blueprint", hint: "The projects as a drawing: frames, schedule, title block" },
  { id: "control-legibility", kind: "control", group: "In the space", label: "Calm sky", hint: "Fewer names and holograms; click again for balanced, then dense" },
  { id: "control-tour", kind: "control", group: "In the space", label: "The tour", hint: "One stop per district, one sentence each" },
];

const tabEntries = (drop: Tab[] = []): Entry[] =>
  TABS.filter((tab) => !drop.includes(tab.id)).map((tab) => ({
    id: `tab-${tab.id}`,
    kind: "tab" as const,
    group: "Tabs",
    label: tab.label,
    hint: tab.blurb,
    href: `#tab=${tab.id}`,
  }));

const placeEntries = (): Entry[] =>
  PLACES.map((place: Place) => ({
    id: `place-${place.id}`,
    kind: "place" as const,
    group: "Rooms",
    label: place.label,
    hint: `${place.room} — ${place.blurb}`,
    href: place.href,
  }));

const documentEntries = (): Entry[] =>
  STUDIO_DOCUMENTS.map((doc) => ({
    id: `doc-${doc.file}`,
    kind: "document" as const,
    group: "Written down",
    label: doc.label,
    hint: `${doc.file} — ${doc.hint}`,
    /* A browser cannot open `docs/X.md` on the Studio's own origin: it is not
       served from there. GitHub can, and the audit checks the file exists. */
    href: `https://github.com/connorbdigital/DJKC/blob/main/docs/${doc.file}`,
  }));

const districtOf = (atlas: Atlas, id: District): string =>
  atlas.districts?.find?.((entry) => entry.id === id)?.label ?? id;

/**
 * The Studio's parts, filed by category.
 *
 * A part is a thing in a room, so it is grouped by the category the room stands in
 * rather than by the district of the sky — "The Observatory" is how somebody finds
 * the audit's checks, and "The Studio itself" is not.
 */
export const partEntries = (): Entry[] =>
  studioParts().map((part) => ({
    id: `part-${part.id}`,
    kind: "node" as const,
    group: `The Studio — ${part.categoryLabel}`,
    label: part.label,
    hint: `${part.room} — ${part.what}`,
    href: part.opens,
  }));

const nodeEntries = (atlas: Atlas): Entry[] =>
  atlas.nodes.map((node: AtlasNode) => ({
    id: `node-${node.id}`,
    kind: node.kind === "project" ? ("project" as const) : ("node" as const),
    group:
      node.kind === "project"
        ? "Projects"
        : node.kind === "room" || node.kind === "part"
          ? `In the sky — ${node.category ?? districtOf(atlas, node.district)}`
          : `In the sky — ${districtOf(atlas, node.district)}`,
    label: node.label,
    hint: node.line,
    href: `#atlas/${node.id}`,
  }));

/** Everything that is in the Atlas: the sky, the rooms, and the controls. */
export function atlasMenu(atlas: Atlas): Entry[] {
  return [
    ...atlas.nodes
      .filter((node) => node.kind === "project")
      .map((node) => ({
        id: `project-${node.id}`,
        kind: "project" as const,
        group: "Projects",
        label: node.label,
        hint: node.line,
        href: `#atlas/${node.id}`,
      })),
    ...ATLAS_CONTROLS,
    ...PLACES.map((place: Place) => ({
      id: `place-${place.id}`,
      kind: "place" as const,
      group: `Rooms — ${STUDIO_DISTRICTS.find((district) => district.id === place.district)?.label ?? place.room}`,
      label: place.label,
      hint: `${place.room} — ${place.blurb}`,
      href: place.href,
    })),
    /* Every node that is not a project, filed by the district it hangs in. */
    ...nodeEntries(atlas).filter((entry) => entry.kind === "node"),
    /* Every part of the Studio, by category: they are in the sky, so they are in
       the menu of the sky. */
    ...partEntries(),
    /* The Studio's own doors are in the Atlas menu too: the space is one way into
       the same building, and a menu that pretends otherwise is a dead end. */
    ...tabEntries(),
  ];
}

/** Everything that is in the Studio: every tab, every room, every project, every document. */
export function studioEverything(atlas: Atlas): Entry[] {
  return [
    ...tabEntries(),
    ...placeEntries(),
    ...atlas.nodes
      .filter((node) => node.kind === "project")
      .map((node) => ({
        id: `project-${node.id}`,
        kind: "project" as const,
        group: "Projects",
        label: node.label,
        hint: `${node.line} Open in the Atlas: #atlas/${node.id}`,
        href: `#atlas/${node.id}`,
      })),
    ...partEntries(),
    ...documentEntries(),
  ];
}

/** Case-insensitive, all-words-must-match, label before hint before group. */
export function searchEntries(entries: Entry[], query: string): Entry[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return entries;
  const score = (entry: Entry) => {
    const label = entry.label.toLowerCase();
    const hint = entry.hint.toLowerCase();
    const group = entry.group.toLowerCase();
    let total = 0;
    for (const word of words) {
      if (label.includes(word)) total += 3;
      else if (hint.includes(word)) total += 2;
      else if (group.includes(word)) total += 1;
      else return 0;
    }
    return total;
  };
  return entries
    .map((entry) => ({ entry, score: score(entry) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.label.localeCompare(b.entry.label))
    .map((row) => row.entry);
}

/** Grouped for display, in the order the entries were built. */
export function groupEntries(entries: Entry[]): { group: string; entries: Entry[] }[] {
  const groups: { group: string; entries: Entry[] }[] = [];
  for (const entry of entries) {
    const found = groups.find((candidate) => candidate.group === entry.group);
    if (found) found.entries.push(entry);
    else groups.push({ group: entry.group, entries: [entry] });
  }
  return groups;
}

/** The count line under a menu's title. */
export function menuLine(entries: Entry[]): string {
  const counts = (["tab", "place", "project", "node", "document", "control"] as EntryKind[])
    .map((kind) => [kind, entries.filter((entry) => entry.kind === kind).length] as const)
    .filter(([, count]) => count > 0)
    .map(([kind, count]) => `${count} ${kind}${count === 1 ? "" : "s"}`);
  return `${entries.length} things: ${counts.join(", ")}.`;
}

/** The menu as markdown, for the docs and for anybody who cannot open the overlay. */
export function menuAsMarkdown(entries: Entry[], title: string): string {
  const lines = [`# ${title}`, "", menuLine(entries), ""];
  for (const group of groupEntries(entries)) {
    lines.push(`## ${group.group}`, "");
    for (const entry of group.entries) {
      lines.push(`- **${entry.label}** — ${entry.hint}${entry.href ? ` (\`${entry.href}\`)` : ""}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}
