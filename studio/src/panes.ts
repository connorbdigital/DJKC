/**
 * The windows beside the tab.
 *
 * The space used to be the only thing that could sit beside the work, and the
 * space is the one part of the Studio that needs a mouse, a wheel and a minute.
 * The other things a person wants while working — the note they are keeping, the
 * lane they are working through, what is actually on the account — are text, and
 * text beside the tab costs nothing.
 *
 * So the pane has four faces and remembers which one it was left on. The rules
 * are here rather than in the component: what the faces are called, what the
 * button says, which one is remembered, and what a person is told when storage
 * refuses to remember anything at all.
 */

export type PaneId = "space" | "notes" | "work" | "anything";

/** In the order they are offered. The space is first because it was the first. */
export const PANE_IDS: PaneId[] = ["space", "notes", "work", "anything"];

export const PANE_STORAGE_KEY = "studio-pane";

export interface PaneInfo {
  id: PaneId;
  label: string;
  glyph: string;
  /** What it is for, in the sentence that appears under the strip. */
  blurb: string;
}

export const PANES: PaneInfo[] = [
  {
    id: "space",
    label: "Space",
    glyph: "✷",
    blurb: "The Atlas, at the width of the pane: every district, and the room inside any star that has one.",
  },
  {
    id: "notes",
    label: "Notes",
    glyph: "✎",
    blurb: "A scratchpad that is saved on this device and nowhere else. Nothing in it is sent anywhere.",
  },
  {
    id: "work",
    label: "Work",
    glyph: "▤",
    blurb: "The lane, from the same registry the todo page is written from — counted, not typed.",
  },
  {
    id: "anything",
    label: "Anything",
    glyph: "◍",
    blurb: "Your anything.com projects: every part by name, and the brief for the one you open.",
  },
];

export function paneInfo(id: PaneId): PaneInfo {
  return PANES.find((pane) => pane.id === id) ?? PANES[0]!;
}

/** Anything that is not one of the four is the space: the default cannot be a blank pane. */
export function asPane(value: string | null | undefined): PaneId {
  return PANE_IDS.includes(value as PaneId) ? (value as PaneId) : "space";
}

export function readPane(storage: Pick<Storage, "getItem"> | null | undefined): PaneId {
  if (!storage) return "space";
  try {
    return asPane(storage.getItem(PANE_STORAGE_KEY));
  } catch {
    return "space";
  }
}

export function writePane(storage: Pick<Storage, "setItem"> | null | undefined, id: PaneId): void {
  if (!storage) return;
  try {
    storage.setItem(PANE_STORAGE_KEY, id);
  } catch {
    /* A browser that will not remember this opens on the space, which is what it
       did before there was a choice to remember. */
  }
}

/** What the strip says happened, after a click. Names the pane, not the click. */
export function describePane(id: PaneId, width: number): string {
  const pane = paneInfo(id);
  const narrow = width < 900;
  return narrow
    ? `${pane.label} is above the tab: this window is too narrow to put two panes side by side.`
    : `${pane.label} is beside the tab.`;
}
