import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  addNote,
  applyBoard,
  boardAsMarkdown,
  boardCounts,
  LANE_LABEL,
  LANE_NOTE,
  LANES,
  laneNotes,
  moveNote,
  notesFromTodos,
  parseBoard,
  placeNote,
  removeNote,
  simplifyStroke,
  strokePath,
  toBoardState,
  type BoardNote,
  type BoardState,
  type Lane,
} from "../board";
import { TODOS } from "../resources";

/**
 * The chalkboard: the todo lane as a board you can move things about on.
 *
 * The rule the whole shelf rests on is that `resources.ts` is the truth and
 * `docs/TODO.md` is generated from it. A board that quietly reordered that would
 * break both. So this is a **view**: every note is a todo, dragged notes move
 * between Now, Next and Later on *this board*, and the board says so in one line
 * at the top rather than pretending the registry changed.
 *
 * Chalk: a pen that draws on the board, kept per lane, saved with everything
 * else. It is there because half of a plan is a circle round two things and an
 * arrow between them, and a text box cannot do it.
 */
const SAVE_KEY = "studio.board";

const COLOURS = ["#e7e9f5", "#fbbf24", "#7dd3fc", "#f472b6", "#34d399"];

export function Chalkboard() {
  const [notes, setNotes] = useState<BoardNote[]>(() => notesFromTodos(TODOS));
  const [strokes, setStrokes] = useState<BoardState["strokes"]>([]);
  const [colour, setColour] = useState(COLOURS[1]!);
  const [pen, setPen] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [where, setWhere] = useState<Lane>("now");
  const [said, setSaid] = useState("");
  const [dragging, setDragging] = useState<{ id: string; dx: number; dy: number } | null>(null);
  const board = useRef<HTMLDivElement | null>(null);
  const live = useRef<{ lane: Lane; points: [number, number][] } | null>(null);

  /* Read the board once, at boot: a saved layout, applied over the registry. */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const saved = parseBoard(raw);
      if (!saved) return;
      setNotes((current) => applyBoard(current, saved));
      setStrokes(saved.strokes);
    } catch {
      /* A browser that will not read is a browser that forgets; the registry still stands. */
    }
  }, []);

  const save = useCallback(
    (next: BoardNote[], chalk: BoardState["strokes"]) => {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(toBoardState(next, chalk)));
      } catch {
        setSaid("This browser would not keep the board. It will be here until you close the tab.");
      }
    },
    []
  );

  const change = useCallback(
    (next: BoardNote[]) => {
      setNotes(next);
      save(next, strokes);
    },
    [save, strokes]
  );

  const counts = boardCounts(notes);

  /* ---------------------------------------------------------------- dragging */
  const pointerDown = (event: React.PointerEvent, note: BoardNote) => {
    if (pen) return;
    event.stopPropagation();
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    setDragging({ id: note.id, dx: event.clientX - rect.left, dy: event.clientY - rect.top });
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  };

  const pointerMove = (event: React.PointerEvent) => {
    if (!dragging || !board.current) return;
    const area = board.current.getBoundingClientRect();
    const column = Math.min(2, Math.max(0, Math.floor(((event.clientX - area.left) / area.width) * 3)));
    const lane = LANES[column]!;
    const laneWidth = area.width / 3;
    const x = Math.max(0, Math.min(0.86, (event.clientX - area.left - column * laneWidth) / laneWidth - dragging.dx / laneWidth));
    const y = Math.max(0.06, (event.clientY - area.top - dragging.dy) / area.height);
    setNotes((current) => placeNote(current, dragging.id, lane, x, y));
  };

  const pointerUp = () => {
    if (!dragging) return;
    setDragging(null);
    save(notes, strokes);
  };

  /* ---------------------------------------------------------------- chalk */
  const penDown = (event: React.PointerEvent) => {
    if (!pen || !board.current) return;
    const rect = board.current.getBoundingClientRect();
    const column = Math.min(2, Math.max(0, Math.floor(((event.clientX - rect.left) / rect.width) * 3)));
    live.current = { lane: LANES[column]!, points: [[(event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height]] };
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  };

  const penMove = (event: React.PointerEvent) => {
    if (!pen || !live.current || !board.current) return;
    const rect = board.current.getBoundingClientRect();
    live.current.points.push([(event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height]);
    setStrokes((current) => [...current.filter((stroke) => stroke.colour !== "live"), { lane: live.current!.lane, colour: "live", points: live.current!.points }]);
  };

  const penUp = () => {
    if (!live.current) return;
    const finished = { lane: live.current.lane, colour, points: simplifyStroke(live.current.points) };
    live.current = null;
    const next = [...strokes.filter((stroke) => stroke.colour !== "live"), finished];
    setStrokes(next);
    save(notes, next);
  };

  const add = () => {
    const next = addNote(notes, draft, where);
    if (next.length === notes.length) {
      setSaid("That is already on the board.");
      return;
    }
    setDraft("");
    change(next);
    setSaid("Added.");
  };

  const copy = () => {
    void navigator.clipboard?.writeText(boardAsMarkdown(notes)).then(
      () => setSaid("Copied the board as Markdown."),
      () => setSaid("The browser refused the clipboard.")
    );
  };

  const sorted = useMemo(() => LANES.map((lane) => ({ lane, notes: laneNotes(notes, lane) })), [notes]);

  return (
    <section className="stack">
      <div>
        <p className="eyebrow">The board</p>
        <h2>Everything to do, on a wall</h2>
        <p className="muted">
          The todo lane, as something you can move about with your hands. Drag a note between <strong>Now</strong>,{" "}
          <strong>Next</strong> and <strong>Later</strong>; pick up the chalk and draw round two of them. The board is a{" "}
          <em>view</em>: moving a note changes this board, not the registry — <code>resources.ts</code> is still the truth,
          and <code>docs/TODO.md</code> still says what it said. When a change is real it is made there, in a commit.
        </p>
        <div className="row-actions">
          <input
            className="board-draft"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") add();
            }}
            placeholder="Chalk something on: ring the plumber, check the price…"
            maxLength={200}
          />
          <select value={where} onChange={(event) => setWhere(event.target.value as Lane)} aria-label="Which lane">
            {LANES.map((lane) => (
              <option key={lane} value={lane}>
                {LANE_LABEL[lane]}
              </option>
            ))}
          </select>
          <button className="btn" type="button" onClick={add} disabled={!draft.trim()}>
            Chalk it on
          </button>
          <button className={`btn ghost small-btn ${pen ? "is-on" : ""}`} type="button" onClick={() => setPen(!pen)}>
            {pen ? "Put the chalk down" : "Pick up the chalk"}
          </button>
          <button className="btn ghost small-btn" type="button" onClick={() => { setStrokes([]); save(notes, []); setSaid("Board wiped clean."); }}>
            Wipe the chalk
          </button>
          <button className="btn ghost small-btn" type="button" onClick={copy}>
            Copy as Markdown
          </button>
          <span className="muted small">{said}</span>
        </div>
      </div>

      {pen && (
        <div className="row-actions board-pen">
          {COLOURS.map((swatch) => (
            <button
              key={swatch}
              type="button"
              className={`board-swatch ${colour === swatch ? "is-on" : ""}`}
              style={{ background: swatch }}
              aria-label={`Chalk ${swatch}`}
              onClick={() => setColour(swatch)}
            />
          ))}
          <span className="muted small">Draw on the board. Chalk is kept with the layout, on this device.</span>
        </div>
      )}

      <div
        className={`board ${pen ? "is-pen" : ""}`}
        ref={board}
        onPointerMove={(event) => {
          if (pen) {
            penMove(event);
            return;
          }
          pointerMove(event);
        }}
        onPointerUp={() => {
          if (pen) {
            penUp();
            return;
          }
          pointerUp();
        }}
        onPointerDown={penDown}
        onPointerLeave={penUp}
      >
        <svg className="board-chalk" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
          {strokes.map((stroke, index) => (
            <path
              key={`${stroke.lane}-${index}`}
              d={strokePath(stroke.points)}
              fill="none"
              stroke={stroke.colour === "live" ? colour : stroke.colour}
              strokeWidth={0.0025}
              strokeLinecap="round"
              opacity={stroke.colour === "live" ? 0.7 : 0.9}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>

        {sorted.map(({ lane, notes: mine }, column) => (
          <div key={lane} className="board-lane">
            <div className="board-lane-head">
              <strong>{LANE_LABEL[lane]}</strong>
              <span className="pill">{counts[lane]}</span>
            </div>
            <p className="muted small">{LANE_NOTE[lane]}</p>
            <div className="board-notes">
              {mine.map((note) => (
                <article
                  key={note.id}
                  className={`board-note ${note.from === "chalk" ? "is-chalk" : ""} ${open === note.id ? "is-open" : ""}`}
                  style={{ left: `${note.x * 94}%`, top: `${(note.y - 0.12) * 520}px` }}
                  onPointerDown={(event) => pointerDown(event, note)}
                  onDoubleClick={() => setOpen(open === note.id ? null : note.id)}
                  title="Drag to move it. Double click for the whole thing."
                >
                  <strong>{note.title}</strong>
                  <span className="muted small">
                    {note.effort} · {note.where}
                  </span>
                  {open === note.id && <p className="muted small">{note.body}</p>}
                  <div className="board-note-actions">
                    {LANES.filter((other) => other !== lane).map((other) => (
                      <button
                        key={other}
                        type="button"
                        className="btn ghost small-btn"
                        onClick={(event) => {
                          event.stopPropagation();
                          change(moveNote(notes, note.id, other));
                        }}
                      >
                        → {LANE_LABEL[other]}
                      </button>
                    ))}
                    {note.from === "chalk" && (
                      <button
                        type="button"
                        className="btn ghost small-btn"
                        onClick={(event) => {
                          event.stopPropagation();
                          change(removeNote(notes, note.id));
                        }}
                      >
                        Rub out
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
            <span className="board-column-index">{column + 1}</span>
          </div>
        ))}
      </div>

      <p className="muted small">
        {notes.filter((note) => note.from === "chalk").length} chalk note
        {notes.filter((note) => note.from === "chalk").length === 1 ? "" : "s"} · {notes.filter((note) => note.from === "registry").length}{" "}
        from the registry · saved on this device only.
      </p>
    </section>
  );
}

export default Chalkboard;
