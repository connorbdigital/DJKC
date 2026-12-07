import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { describeNotes, noteStats, readNotes, writeNotes } from "../notes";
import { describePane, paneInfo, PANES, readPane, writePane, type PaneId } from "../panes";
import { TODOS } from "../resources";
import { Anything } from "./Anything";

/* three.js is only paid for by the pane that asks for the space. */
const Atlas = lazy(() => import("./Atlas").then((module) => ({ default: module.Atlas })));

/**
 * The pane beside the tab, with four faces.
 *
 * It began as the space and only the space, which is the right first pane and a
 * narrow idea of one: the two things a person actually keeps beside their work
 * are a note and the lane, and neither of them needs a renderer. So the pane now
 * has a strip and four faces, the choice is remembered, and the space is still
 * the first of them.
 *
 * Every face is an existing thing rather than a new copy of it: the space is the
 * same `Atlas` with `docked`, the Anything face is the same tab's component, and
 * the Work face reads the same registry `docs/TODO.md` is written from — a second
 * list would be a second truth.
 */
export function StudioPane({ onClose }: { onClose: () => void }) {
  const [pane, setPane] = useState<PaneId>(() => readPane(typeof window === "undefined" ? null : window.localStorage));
  const [said, setSaid] = useState("");
  const info = paneInfo(pane);

  const choose = (id: PaneId) => {
    setPane(id);
    writePane(window.localStorage, id);
    setSaid(describePane(id, window.innerWidth));
  };

  return (
    <div className="pane-shell">
      <div className="pane-strip" role="tablist" aria-label="What is in the pane">
        {PANES.map((entry) => (
          <button
            key={entry.id}
            role="tab"
            type="button"
            aria-selected={pane === entry.id}
            className={`pane-tab${pane === entry.id ? " is-on" : ""}`}
            title={entry.blurb}
            onClick={() => choose(entry.id)}
          >
            <span aria-hidden="true">{entry.glyph}</span> {entry.label}
          </button>
        ))}
        <button className="pane-close" type="button" onClick={onClose} title="Close the pane and give the tab its width back">
          ×
        </button>
      </div>
      <p className="pane-blurb muted small">{said || info.blurb}</p>

      <div className="pane-body" role="tabpanel" aria-label={`${info.label} in the pane`}>
        {pane === "space" && (
          <Suspense fallback={<p className="atlas-boot">Loading the space…</p>}>
            <Atlas docked onClose={onClose} />
          </Suspense>
        )}
        {pane === "notes" && <NotesPane />}
        {pane === "work" && <WorkPane />}
        {pane === "anything" && <Anything />}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ notes */

/**
 * A note that is saved when it settles, not on every letter.
 *
 * Typing is a state change; writing the whole note to storage sixty times a
 * sentence is not. The save is debounced, the header says whether it landed, and
 * a browser that refuses storage is told to the person rather than swallowed.
 */
function NotesPane() {
  const [text, setText] = useState(() => readNotes(typeof window === "undefined" ? null : window.localStorage));
  const [kept, setKept] = useState<"idle" | "saved" | "failed">("idle");
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setKept(writeNotes(window.localStorage, text) ? "saved" : "failed");
    }, 500);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [text]);

  const stats = noteStats(text);

  return (
    <div className="pane-notes">
      <textarea
        className="pane-notes-box"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="A phone number, a thing to check, the sentence you are trying to write…"
        aria-label="Studio notes, kept on this device"
        spellCheck
      />
      <div className="row-actions">
        <span className="muted small">{describeNotes(text)}</span>
        <span className="muted small">
          {kept === "saved" ? "Saved" : kept === "failed" ? "This browser would not keep it" : "Saving…"}
        </span>
        <button
          className="btn ghost small-btn"
          type="button"
          onClick={() => void navigator.clipboard?.writeText(text).catch(() => undefined)}
        >
          Copy
        </button>
        <button className="btn ghost small-btn" type="button" onClick={() => setText("")} disabled={!text}>
          Clear
        </button>
      </div>
      {stats.full && <p className="muted small">The box is at its ceiling of {stats.characters.toLocaleString("en-GB")} characters.</p>}
    </div>
  );
}

/* ------------------------------------------------------------------- work */

const WORK_ORDER = ["now", "next", "later"] as const;

/**
 * The lane, in the pane.
 *
 * It reads `TODOS` — the same registry that writes `docs/TODO.md` and the estate's
 * facts — so a count here and a count on the todo page are the same count. The
 * work item that is a person's own is still marked as theirs; this pane does not
 * pretend otherwise by hiding it.
 */
function WorkPane() {
  const groups = useMemo(
    () =>
      WORK_ORDER.map((state) => ({
        state,
        items: TODOS.filter((todo) => todo.state === state),
      })).filter((group) => group.items.length > 0),
    []
  );

  return (
    <div className="pane-work">
      <p className="muted small">
        {TODOS.length} work items, {TODOS.filter((todo) => todo.state === "now").length} of them now. The same list the
        todo page is written from.
      </p>
      {groups.map((group) => (
        <section key={group.state} className="pane-work-group">
          <h3>
            {group.state === "now" ? "Now" : group.state === "next" ? "Next" : "Later"} · {group.items.length}
          </h3>
          <ul>
            {group.items.map((todo) => (
              <li key={todo.id}>
                <strong>{todo.title}</strong>
                <span className="muted small">
                  {" "}
                  — {todo.where === "studio" ? "this studio" : "operations"}, {todo.effort}
                </span>
                <p className="muted small">{todo.why}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
