/**
 * The Atlas of the Studio: every tab as a place you can go.
 *
 * The Studio grew a tab for each thing it learned to do, and a row of twenty tabs
 * is not a way around a building — it is a queue. The Atlas already models the
 * projects as a place with districts; this does the same for the Studio itself,
 * so the Chalkboard is a room with a board in it rather than a word in a menu.
 *
 * Nothing is renamed and nothing is invented: a place carries its tab's own label
 * and blurb, links with the hash the tab already understands, and says what is
 * inside it in the tab's own terms. The plan coordinates are 0–100 on both axes,
 * so one table draws the flat map and can hang the same places in 3D.
 */
import { TABS, type Group, type Tab } from "./tabs.js";

export type StudioDistrictId = "entrance" | "workshop" | "observatory" | "counting" | "library" | "gallery" | "showroom";

export interface StudioDistrict {
  id: StudioDistrictId;
  label: string;
  blurb: string;
  colour: string;
  /** Centre on the 0–100 plan. */
  at: [number, number];
}

export const STUDIO_DISTRICTS: StudioDistrict[] = [
  {
    id: "entrance",
    label: "The Entrance",
    blurb: "What is on, what is next, and the way into everything else.",
    colour: "#f472b6",
    at: [16, 12],
  },
  {
    id: "workshop",
    label: "The Workshop",
    blurb: "Where pages and setups are made: the builder, the packs, the pieces that already ship.",
    colour: "#8b7bff",
    at: [16, 46],
  },
  {
    id: "observatory",
    label: "The Observatory",
    blurb: "Where the sites are measured: three readers, one verdict each, worst first.",
    colour: "#4fd1c5",
    at: [50, 40],
  },
  {
    id: "counting",
    label: "The Counting House",
    blurb: "Money and suppliers: what can be paid, what a distributor needs, what the shop owes the law.",
    colour: "#f6ad55",
    at: [50, 76],
  },
  {
    id: "library",
    label: "The Library",
    blurb: "What has been learned and written down: standards, processes, the shelf of links and keys.",
    colour: "#a3e635",
    at: [82, 42],
  },
  {
    id: "gallery",
    label: "The Gallery",
    blurb: "The building itself: the Atlas, the City, the spaces a project stands in, and the board.",
    colour: "#7dd3fc",
    at: [84, 12],
  },
  {
    id: "showroom",
    label: "The Showroom",
    blurb:
      "What a site can start as and what it looks like when it lands: the seven business templates, and every property with its picture on the wall.",
    colour: "#f9a8d4",
    at: [50, 8],
  },
];

const DISTRICT_OF: Record<Tab, StudioDistrictId> = {
  data: "library",
  history: "library",
  templates: "showroom",
  showcase: "showroom",
  index: "gallery",
  bench: "observatory",
  projects: "entrance",
  where: "entrance",
  places: "entrance",
  packs: "workshop",
  features: "workshop",
  builder: "workshop",
  anatomy: "workshop",
  search: "observatory",
  standards: "observatory",
  audit: "observatory",
  seo: "observatory",
  answers: "observatory",
  universal: "observatory",
  pitch: "counting",
  payments: "counting",
  supplier: "counting",
  resources: "library",
  webmail: "library",
  anything: "library",
  draft: "library",
  deploys: "library",
  atlas: "gallery",
  city: "gallery",
  board: "gallery",
};

/** Every place needs a room name and what is inside it, in the tab's own terms. */
export const ROOMS: Record<Tab, { room: string; holds: string[] }> = {
  index: {
    room: "The catalogue",
    holds: ["Every tab as a link", "Every document", "What the Atlas and the Studio are"],
  },
  bench: {
    room: "The workbench",
    holds: ["One project at a time", "What is failing, worst first", "The file that writes each page"],
  },
  projects: { room: "The registry", holds: ["Every repository on the account", "Its history, newest first", "What is actually in the tree"] },
  places: { room: "The map table", holds: ["Every tab as a place", "Every district, rooms around them", "What is inside each room"] },
  where: { room: "The map room", holds: ["Six stages per property", "What proves each one", "The queue of next actions"] },
  packs: { room: "The setup bench", holds: ["Whole setups, one pull request each", "Dependencies included", "What a pack installs"] },
  features: { room: "The parts drawers", holds: ["What already ships", "What each saves you", "Copy it into another project"] },
  builder: { room: "The assembly floor", holds: ["A page from blocks", "The whole page, live", "HTML or a brief to take away"] },
  anatomy: { room: "The cutting room", holds: ["A page as its parts", "Header, sidebar, hero, content", "Read from the HTML, not a photo"] },
  search: { room: "The index desk", holds: ["Every project, searchable", "One public page, read live", "Where a word is used"] },
  standards: { room: "The standards wall", holds: ["Everything a site should have", "Scored against shop and band", "The gaps, named"] },
  audit: { room: "The inspection bench", holds: ["One address in", "Three readers' verdicts", "The evidence and the fix"] },
  seo: { room: "The three readers", holds: ["Published projects ranked", "SEO, AEO, GEO side by side", "What a page cannot tell you"] },
  answers: { room: "The answering room", holds: ["The AEO and GEO bench", "The ranking of every built page", "The SEO lane beside it, same run"] },
  universal: { room: "The common form", holds: ["What every site has, learned from sites read", "An audit against it", "The page that proves each line"] },
  pitch: { room: "The prospect desk", holds: ["A URL in, a one-page audit out", "Five faults and what they cost", "The email to send"] },
  payments: { room: "The counting room", holds: ["Eight ways to be paid", "What each one needs", "What is already in the code"] },
  supplier: { room: "The trade desk", holds: ["A distributor's three questions", "Four commitments, in plain words", "The checklist the shop must pass"] },
  resources: { room: "The shelf", holds: ["The todo lane", "Sourcing links", "Every key the deployments read"] },
  webmail: { room: "The post room", holds: ["The records mail needs", "The order to add them", "What the domain actually publishes"] },
  anything: { room: "The borrowed workshop", holds: ["Apps built on anything.com", "The modules inside them", "Read only, never changed"] },
  draft: { room: "The writing desk", holds: ["Describe a change", "The agent drafts files", "You review and open the pull request"] },
  deploys: { room: "The signal tower", holds: ["What is serving, and from which commit", "A build in flight", "A failed build, said separately"] },
  atlas: { room: "The sky", holds: ["Every project, process and page at once", "Districts on measured arms", "Fly it with the keyboard"] },
  city: { room: "The corridor", holds: ["A room per district", "A project's own room behind it", "Everything at the scale of a person"] },
  templates: {
    room: "The pattern room",
    holds: ["Seven business templates", "The pages, schema and integrations of each", "The demo the build writes"],
  },
  showcase: {
    room: "The wall of work",
    holds: ["Every property, with our picture", "What each one is for", "The sites we learn from, kept apart"],
  },
  history: { room: "The corridor of dates", holds: ["Every commit in the window", "The incidents, pinned", "Which folder changed when"] },
  data: { room: "The strong room", holds: ["What is public and what is not", "The four guards, by file", "The incidents behind them"] },
  board: { room: "The chalkboard room", holds: ["Now, Next and Later", "Notes you can drag", "The registry untouched"] },
};

export interface Place {
  id: Tab;
  label: string;
  glyph: string;
  blurb: string;
  group: Group;
  district: StudioDistrictId;
  room: string;
  holds: string[];
  kind: "room" | "atrium";
  /** Where it stands on the 0–100 plan. */
  at: [number, number];
  href: string;
}

/** A place's link is its tab's hash: one navigation, not two. */
export const placeHref = (id: Tab): string => `#tab=${id}`;

/**
 * Lay the places out around their district.
 *
 * Every district is a centre and its rooms sit on a ring around it, which is the
 * same rule the Atlas uses for its arms — a district is a place things belong to,
 * not a box they are filed in. The radius shrinks as a district fills up, so a
 * district with eleven rooms does not spill into the one next to it.
 */
function layout(places: { id: Tab; district: StudioDistrictId }[]): Map<Tab, [number, number]> {
  const at = new Map<Tab, [number, number]>();
  for (const district of STUDIO_DISTRICTS) {
    const members = places.filter((place) => place.district === district.id);
    const radius = Math.min(20, 9 + members.length * 1.1);
    members.forEach((member, index) => {
      const angle = (index / members.length) * Math.PI * 2 - Math.PI / 2;
      const x = district.at[0] + Math.cos(angle) * radius * 0.75;
      const y = district.at[1] + Math.sin(angle) * radius * 0.55;
      at.set(member.id, [Math.round(Math.min(98, Math.max(2, x)) * 10) / 10, Math.round(Math.min(98, Math.max(2, y)) * 10) / 10]);
    });
  }
  return at;
}

const base = TABS.map((tab) => ({
  id: tab.id,
  label: tab.label,
  glyph: tab.glyph,
  blurb: tab.blurb,
  group: tab.group,
  district: DISTRICT_OF[tab.id] ?? "entrance",
  room: ROOMS[tab.id]?.room ?? "A room",
  holds: ROOMS[tab.id]?.holds ?? [],
  kind: "room" as const,
  href: placeHref(tab.id),
}));

const positions = layout(base);

export const PLACES: Place[] = base.map((place) => ({ ...place, at: positions.get(place.id) ?? [50, 50] }));

export function placeOf(id: Tab): Place | undefined {
  return PLACES.find((place) => place.id === id);
}

export function placesIn(district: StudioDistrictId): Place[] {
  return PLACES.filter((place) => place.district === district);
}

export function placesByDistrict(): { district: StudioDistrict; places: Place[] }[] {
  return STUDIO_DISTRICTS.map((district) => ({ district, places: placesIn(district.id) }));
}

/** One line for the top of the map. */
export function studioAtlasLine(): string {
  const rooms = PLACES.length;
  const districts = STUDIO_DISTRICTS.length;
  return `${rooms} places in ${districts} districts — every tab the Studio has, with what is inside it.`;
}

export function studioAtlasAsMarkdown(): string {
  const lines = ["# The Atlas of the Studio", "", studioAtlasLine(), ""];
  for (const { district, places } of placesByDistrict()) {
    lines.push(`## ${district.label}`, "", district.blurb, "");
    for (const place of places) {
      lines.push(`### ${place.room} — ${place.label}`, "", `[Open it](${place.href})`, "", place.blurb, "");
      for (const hold of place.holds) lines.push(`- ${hold}`);
      lines.push("");
    }
  }
  return lines.join("\n");
}
