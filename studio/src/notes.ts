/**
 * The scratchpad.
 *
 * A note kept while working is the cheapest useful thing in a tool like this and
 * the easiest to lose: a textarea that is only React state is gone on reload, and
 * one that is saved on every keystroke is a disk write per letter. So the text is
 * held in the component and written when it settles, through these functions,
 * which never throw and never pretend a failed save worked.
 *
 * It is one note, not many, on purpose. A list of notes is a notes app, and a
 * notes app is a different piece of software from this one.
 */

export const NOTES_KEY = "studio-notes";

/** Long enough for a working session, short enough that no browser refuses it. */
export const NOTE_MAX = 20_000;

export function readNotes(storage: Pick<Storage, "getItem"> | null | undefined): string {
  if (!storage) return "";
  try {
    const held = storage.getItem(NOTES_KEY);
    return typeof held === "string" ? held.slice(0, NOTE_MAX) : "";
  } catch {
    return "";
  }
}

/**
 * Writes the note, and says whether it stayed.
 *
 * `false` is not an error to handle somewhere else: the pane prints "this browser
 * would not keep it" beside the box, because a note that silently evaporates is
 * worse than one that was never offered.
 */
export function writeNotes(storage: Pick<Storage, "setItem"> | null | undefined, text: string): boolean {
  if (!storage) return false;
  try {
    storage.setItem(NOTES_KEY, text.slice(0, NOTE_MAX));
    return true;
  } catch {
    return false;
  }
}

/** Words and characters, counted rather than estimated. */
export function noteStats(text: string): { words: number; characters: number; full: boolean } {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  return { words, characters: text.length, full: text.length >= NOTE_MAX };
}

/** One line for the strip: what is in the box, or that it is empty. */
export function describeNotes(text: string): string {
  const { words } = noteStats(text);
  if (!text.trim()) return "Empty — nothing here is sent anywhere.";
  return `${words.toLocaleString("en-GB")} word${words === 1 ? "" : "s"}, kept on this device only.`;
}
