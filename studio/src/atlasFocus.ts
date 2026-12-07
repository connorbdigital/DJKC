/**
 * Focus mode: the space alone, with the menu taken away.
 *
 * Full screen made the browser give the page the whole display and then the HUD
 * covered a third of it — a full-screen window with a menu bar on top. This is
 * the second half of that: every HUD block sits inside `.atlas-hud`, so one class
 * on the shell takes all of them away at once, and the way back is a float that
 * is deliberately *not* a HUD block.
 *
 * The rules are here rather than in the component so they can be tested without a
 * browser: which key toggles, when a key belongs to a field instead, what is
 * remembered across a reload, and the exact sentence a person is told. `H`, not
 * `F`: `F` already means "fly to the selected node", and a shortcut that does two
 * things is a shortcut nobody trusts.
 */

/** The letter that hides and shows the menu. */
export const FOCUS_SHORTCUT = "h";

/** Where the choice is remembered. One key, one letter: on or off. */
export const FOCUS_STORAGE_KEY = "atlas-focus";

const ON = "1";

/** What a key press asks for, because the answer is not always "toggle". */
export type FocusIntent = "toggle" | "leave" | null;

/** An event, narrowed to the parts these rules read: a keyboard event fits. */
export interface FocusKeyEvent {
  key: string;
  repeat?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  target?: EventTarget | null;
}

/**
 * True when a key belongs to a field rather than to the space. `isContentEditable`
 * is checked as well as the tag, because the Studio's notes are a `div` in some
 * browsers' eyes and a typo in a note must not hide the menu.
 */
export function isTypingTarget(target: EventTarget | null | undefined): boolean {
  if (!target) return false;
  const element = target as HTMLElement;
  if (typeof element.tagName !== "string") return false;
  if (element.isContentEditable) return true;
  return /^(input|textarea|select)$/i.test(element.tagName);
}

/**
 * Escape always means "bring the menu back": in focus mode there is nothing else
 * on screen for it to close, and a person who cannot find the way out of a
 * full-screen space is a person who reloads the page.
 *
 * `H` toggles, once, with no modifier and not into a field. Auto-repeat is
 * ignored, or a held key flickers the menu.
 */
export function focusIntent(event: FocusKeyEvent): FocusIntent {
  if (event.repeat) return null;
  if (event.key === "Escape") return "leave";
  if (event.ctrlKey || event.metaKey || event.altKey) return null;
  if (isTypingTarget(event.target)) return null;
  if (event.key.toLowerCase() === FOCUS_SHORTCUT) return "toggle";
  return null;
}

/** The remembered choice. Anything that is not an explicit `1` is "menu shown". */
export function readFocus(storage: Pick<Storage, "getItem"> | null | undefined): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(FOCUS_STORAGE_KEY) === ON;
  } catch {
    /* A browser with storage switched off is a browser where this cannot be
       remembered, not a reason to fail to draw the space. */
    return false;
  }
}

/** Remember the choice, if the browser will let us. */
export function writeFocus(storage: Pick<Storage, "setItem"> | null | undefined, on: boolean): void {
  if (!storage) return;
  try {
    storage.setItem(FOCUS_STORAGE_KEY, on ? ON : "0");
  } catch {
    /* Same reason as reading: storage is a convenience here, never a dependency. */
  }
}

/** What the person is told when they change it. */
export function describeFocus(on: boolean): string {
  return on
    ? "The menu is away — the space alone. Press H, Esc or “Show menu” to bring it back."
    : "Menu back. Press H for the space alone.";
}

/** The label on the button that does it. */
export function focusLabel(on: boolean): string {
  return on ? "Show menu" : "Hide menu";
}

/** The title under the cursor: what the button does, and the key that does it too. */
export function focusTitle(on: boolean): string {
  return on
    ? "Bring the menu back (H or Esc)"
    : "Take the menu away and leave the space alone (H) — in full screen this is a full full screen";
}
