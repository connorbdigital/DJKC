/**
 * Which of the Anything projects are actually projects.
 *
 * Anything names a project "New project" the moment it is made, and a project
 * nobody came back to keeps that name and nothing else in it. Three or four of
 * those at the top of a list make the list look like an account that has more in
 * it than it does, and every one of them is a row somebody has to read before
 * finding a real app.
 *
 * They cannot be deleted from here: the bridge refuses delete by design, because
 * deleting an app is not a change a person asked for by opening a tab. So they are
 * *hidden* — and hidden is said out loud, with a count and a way back, rather than
 * silently dropped. A hidden row that cannot be found again is a lie about what is
 * in the account.
 *
 * The rule, precisely:
 *
 *  - a placeholder **name** is a default: "New project", "Untitled", "Project 3",
 *    "copy of …";
 *  - a placeholder is hidden when we do not *know* it has contents, or we know it
 *    has none;
 *  - a project with any other name is never hidden, however empty — a person who
 *    typed a name meant it, and an empty named project is unfinished work, not
 *    clutter.
 */

/**
 * The default names, including the ones Anything appends a number to: "New
 * project", "Untitled (2)", "Project 3", "Empty app".
 *
 * Deliberately narrow. A bare word — "project", "app", "new" — is what somebody
 * naming their own thing might type, and hiding a project because its name is one
 * word is a worse error than showing an empty one. Only the shapes Anything itself
 * generates are matched.
 */
const PLACEHOLDER =
  /^\s*(?:new\s+(?:project|app)|untitled(?:\s+(?:project|app))?|empty\s+(?:project|app)|project|my\s+project)(?:\s*\(\d+\)|\s+\d+)?\s*$/i;
const COPY = /^\s*copy of\s+/i;

export function isPlaceholderName(name: string): boolean {
  const trimmed = name.trim();
  if (!trimmed) return true;
  /* "Untitled", "New project", "Project 3", "Untitled (2)" — and "New app". */
  if (PLACEHOLDER.test(trimmed)) return true;
  /* "copy of Untitled": a duplicate of something that was itself a placeholder. */
  if (COPY.test(trimmed)) return isPlaceholderName(trimmed.replace(COPY, ""));
  return false;
}

export interface HasContent<T> {
  /**
   * `true` — it has modules. `false` — it has none. `undefined` — nobody has
   * looked, which is the honest answer for a list that has not been expanded.
   */
  (project: T): boolean | undefined;
}

export interface Triaged<T> {
  /** What the list should show, in the order it arrived. */
  shown: T[];
  /** What it should say it is not showing, with a way back. */
  hidden: T[];
}

/**
 * Split a list into the real projects and the placeholders. Order is preserved in
 * both halves, so "show them again" puts every row back where it was.
 */
export function triageProjects<T extends { name: string }>(
  projects: readonly T[],
  hasContent: HasContent<T> = () => undefined
): Triaged<T> {
  const shown: T[] = [];
  const hidden: T[] = [];
  for (const project of projects) {
    const placeholder = isPlaceholderName(project.name);
    /* A placeholder someone has actually put something in is a real project. */
    if (placeholder && hasContent(project) !== true) hidden.push(project);
    else shown.push(project);
  }
  return { shown, hidden };
}

/** What the list says under the count. Empty when there is nothing to say. */
export function describeHidden(count: number): string {
  if (count <= 0) return "";
  if (count === 1) return "1 untitled project is hidden: it has nothing in it yet. Anything made a project and nobody came back to it.";
  return `${count} untitled projects are hidden: they have nothing in them yet. Anything made them and nobody came back to them.`;
}

/** The button that brings them back. */
export function hiddenLabel(count: number, showing: boolean): string {
  if (showing) return "Hide the empty ones again";
  return count === 1 ? "Show the empty one" : `Show all ${count}`;
}
