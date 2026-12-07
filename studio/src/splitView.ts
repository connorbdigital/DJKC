/**
 * The space beside the tabs.
 *
 * The Studio is a 2D thing with tabs, and the Atlas is a 3D thing that takes the
 * whole screen. That is right when you are flying, and wrong when you are working:
 * the question "what is in this project" is asked of a list and answered by a room,
 * and having to leave one to look at the other makes both slower.
 *
 * So the space can be docked beside whatever tab you are on — both at once, which
 * is the whole point. The rules are here, small and testable: whether there is room
 * for two panes at a given width, what the button says, what is remembered, and
 * what a person is told when the screen is too narrow to honour it.
 */

/** Where the choice is remembered. */
export const SPLIT_STORAGE_KEY = "studio-space-beside";

/** Below this, two panes are two cramped panes: the space goes under the tab. */
export const SPLIT_MIN_WIDTH = 900;

/** The narrowest the space pane is allowed to be, in pixels. */
export const SPACE_MIN_WIDTH = 320;

/** The share of the window the space takes when there is room. */
export const SPACE_SHARE = 0.44;

export interface SplitLayout {
  /** Is the space beside the tabs at all? */
  split: boolean;
  /** Side by side, or stacked (a phone, or a narrow window)? */
  direction: "row" | "column";
  /** The width the space pane gets, in pixels. */
  spaceWidth: number;
}

/**
 * The layout for a window. A docked space on a phone is a short space above a
 * short list, which is better than a space covering the list — but it is not
 * "beside", and the label says which one it got.
 */
export function splitLayout(on: boolean, width: number): SplitLayout {
  if (!on) return { split: false, direction: "row", spaceWidth: 0 };
  const side = width >= SPLIT_MIN_WIDTH;
  const spaceWidth = side
    ? Math.max(SPACE_MIN_WIDTH, Math.round(width * SPACE_SHARE))
    : Math.max(0, Math.round(width));
  return { split: true, direction: side ? "row" : "column", spaceWidth };
}

/** What the button says. It names what pressing it will do, not what is true. */
export function splitLabel(on: boolean): string {
  return on ? "Space away" : "Space beside";
}

/** What the button does. */
export function splitTitle(on: boolean): string {
  return on
    ? "Give the space its own screen again, and the tab the whole width"
    : "Keep this tab and put the space beside it — both at once";
}

/** What the person is told after pressing it. */
export function describeSplit(on: boolean, width: number): string {
  if (!on) return "The space has its own screen again.";
  const layout = splitLayout(true, width);
  return layout.direction === "row"
    ? `The space is beside the tab, ${Math.round(SPACE_SHARE * 100)}% of the window wide.`
    : "The space is above the tab: this window is too narrow for two panes side by side.";
}

/** Remembered across visits, like the pose and the feel of the room. */
export function readSplit(storage: Pick<Storage, "getItem"> | null | undefined): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(SPLIT_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function writeSplit(storage: Pick<Storage, "setItem"> | null | undefined, on: boolean): void {
  if (!storage) return;
  try {
    storage.setItem(SPLIT_STORAGE_KEY, on ? "1" : "0");
  } catch {
    /* A browser that will not remember this is a browser that opens the same way
       as before: the tab, and a door to the space. */
  }
}
