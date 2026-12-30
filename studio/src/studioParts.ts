/**
 * Every part of the Studio, with the category it belongs to.
 *
 * `studioAtlas.ts` says where the *rooms* are: one per tab, in six districts. That
 * answers "where do I go", not "what is in here". This module is the second half:
 * each room's parts, in its own words, each with the category it belongs to and the
 * place it opens. The Atlas draws a room as a sun and its parts as its small suns,
 * so a part is a thing you can find, fly to and click rather than a bullet in a
 * panel that only exists once you already found the room.
 *
 * Two rules, both the user's:
 *
 *   - **Nothing is invented.** A part is derived from the room's own `holds` list
 *     (`studioAtlas.ts`), plus a small table of the surfaces that are genuinely
 *     separate things — the queue, the aim pad, a project's space — named here
 *     rather than invented in the renderer.
 *   - **Every part is categorised.** A part carries its district (the category) and
 *     its group (build / ask / look), so the same part sorts the same way whether it
 *     is drawn in the sky, listed in the menu, or printed in a document.
 *
 * The tests hold the rest: every tab has parts, every part opens something that
 * exists, and every part in the atlas has a place in the sky.
 */

import { PLACES, ROOMS, STUDIO_DISTRICTS, type StudioDistrictId } from "./studioAtlas.js";
import type { Group, Tab } from "./tabs.js";

export interface StudioPart {
  id: string;
  /** The room it is inside. */
  room: Tab;
  label: string;
  /** One line: what it is. */
  what: string;
  /** The category: the Studio district the room stands in. */
  category: StudioDistrictId;
  categoryLabel: string;
  group: Group;
  /** Where clicking it goes. Always something that exists. */
  opens: string;
}

/**
 * The surfaces that are genuinely separate things, named once.
 *
 * Everything else is derived from the room's `holds`. These are the parts a person
 * would name if asked "what is in there" and the holds list only describes in
 * general terms — and they are the ones that had been reachable only by knowing the
 * tab already.
 */
const NAMED: Partial<Record<Tab, { key: string; label: string; what: string; opens?: string }[]>> = {
  atlas: [
    {
      key: "project-space",
      label: "A project's space",
      what: "Go in to any project and its pages stand on a ring around it, each one read live as the room opens — the project space, inside the sky rather than beside it.",
      opens: "#atlas/stars",
    },
    {
      key: "aim-pad",
      label: "The aim pad",
      what: "▲ and ▼ tip your aim up to 76° and forward follows it; X switches between aim-flight and level flight, and the choice is remembered.",
    },
    {
      key: "tour",
      label: "The tour",
      what: "One stop per district, one sentence each, flown for you — the way to see the shape of the space before steering it.",
    },
  ],
  city: [
    {
      key: "project-room",
      label: "A project's own room",
      what: "Behind every plinth: the project's room, holding every page and the links read off them.",
    },
  ],
  bench: [
    {
      key: "queue",
      label: "The queue",
      what: "Every failing check on the chosen project, worst first, each one naming the file that writes the page.",
    },
    {
      key: "hand-off",
      label: "The hand-off to the Agent",
      what: "One button puts the fault, the fix, the pages and the file in front of the Agent tab — measured, then written, without retyping.",
    },
  ],
  board: [
    {
      key: "notes",
      label: "The notes",
      what: "Draggable notes between Now, Next and Later; the registry itself is never touched.",
    },
  ],
  places: [
    {
      key: "plan",
      label: "The plan",
      what: "Six districts on a 0–100 plan, every room placed, every room a link — the Studio as a building you can read.",
    },
  ],
  index: [
    {
      key: "categories",
      label: "The categories",
      what: "Every tab, every document and every live site, filed under Build, Ask and read, and Look around, with plain explanations of the Atlas and the Studio.",
    },
  ],
  answers: [
    {
      key: "shell-reading",
      label: "The shell reading",
      what: "A page that renders in the browser is measured on the words its payload carries, and the no-JavaScript count is printed beside the score.",
    },
  ],
  draft: [
    {
      key: "review",
      label: "The review",
      what: "The agent's files are shown before anything is written; the pull request is yours to open.",
    },
  ],
};

const slug = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const districtOf = (id: StudioDistrictId) => STUDIO_DISTRICTS.find((district) => district.id === id)!;

/** Every part of the Studio: the room's own holds, then the named surfaces. */
export function studioParts(): StudioPart[] {
  const parts: StudioPart[] = [];
  for (const place of PLACES) {
    const district = districtOf(place.district);
    const push = (key: string, label: string, what: string, opens: string) => {
      parts.push({
        id: `part-${place.id}-${key}`,
        room: place.id,
        label,
        what,
        category: place.district,
        categoryLabel: district.label,
        group: place.group,
        opens,
      });
    };
    /* A hold is already a phrase describing one thing the room contains — "Six
       districts, rooms around them" — so it is used as it stands rather than
       wrapped in a sentence that repeats the room three times down a list. */
    const holds = ROOMS[place.id]?.holds ?? [];
    for (const hold of holds) push(slug(hold), hold, hold, place.href);
    for (const named of NAMED[place.id] ?? []) push(named.key, named.label, named.what, named.opens ?? place.href);
  }
  return parts;
}

export function partsOf(room: Tab): StudioPart[] {
  return studioParts().filter((part) => part.room === room);
}

export function partsByCategory(): { id: StudioDistrictId; label: string; parts: StudioPart[] }[] {
  const all = studioParts();
  return STUDIO_DISTRICTS.map((district) => ({
    id: district.id,
    label: district.label,
    parts: all.filter((part) => part.category === district.id),
  }));
}

/** One line for the top of a list, and for the documents. */
export function studioPartsLine(): string {
  const parts = studioParts();
  const rooms = new Set(parts.map((part) => part.room)).size;
  return `${rooms} rooms · ${parts.length} parts in ${STUDIO_DISTRICTS.length} categories — every part of the Studio, each one a thing you can open.`;
}

export function studioPartsAsMarkdown(): string {
  const lines = ["# Every part of the Studio", "", studioPartsLine(), ""];
  for (const category of partsByCategory()) {
    lines.push(`## ${category.label}`, "");
    for (const room of PLACES.filter((place) => place.district === category.id)) {
      lines.push(`### ${room.room} — ${room.label}`, "", `[Open it](${room.href})`, "");
      for (const part of category.parts.filter((entry) => entry.room === room.id)) {
        const note = part.what === part.label ? `in ${room.room}, ${category.label}` : part.what;
        lines.push(`- **${part.label}** — ${note} (\`${part.opens}\`)`);
      }
      lines.push("");
    }
  }
  return lines.join("\n");
}
