import { useEffect, useMemo, useState } from "react";
import {
  datedCount,
  filterTodos,
  nodesSince,
  routeBetween,
  type Atlas,
  type AtlasNode,
  type TodoFilter,
} from "../atlas";
import { TODOS, type Effort, type TodoState, type TodoWhere } from "../resources";
import { DONE_KEY, SEED_KEY, laneOf, landedLine, laneText, parseDone, toggleDone } from "../todoLane";

/**
 * The three things the space could not do: work the queue, ask for a route, and
 * say what changed.
 *
 * All three are the same shape — a filter, a list, and a way to put what is in the
 * list into the space — so they are one panel rather than three buttons in a row
 * that already wraps. Every list item flies to its node; nothing here writes,
 * because a browser cannot commit, and a panel pretending it had would be worse
 * than one that says where the button is.
 */
export interface AtlasWorkProps {
  open: boolean;
  onClose: () => void;
  atlas: Atlas;
  selectedId: string | null;
  onFly: (id: string) => void;
  onHighlight: (ids: string[]) => void;
}

const STATES: (TodoState | "all")[] = ["all", "now", "next", "later"];
const WHERES: (TodoWhere | "all")[] = ["all", "commerce", "site", "studio", "repo", "ops"];
const EFFORTS: (Effort | "all")[] = ["all", "S", "M", "L"];
const STATE_WORD: Record<TodoState, string> = { now: "now", next: "next", later: "later" };
const EFFORT_WORD: Record<Effort, string> = { S: "a day", M: "about a week", L: "a month or more" };

const LAST_VISIT = "atlas-last-visit";

/** The brief for the Agent tab: what to do, why, and where it belongs. */
export function todoBrief(todo: { title: string; why: string; where: string; effort: Effort }): string {
  return `${todo.title}\n\n${todo.why}\n\nArea: ${todo.where}. Effort: ${EFFORT_WORD[todo.effort]}.`;
}

export function AtlasWork({ open, onClose, atlas, selectedId, onFly, onHighlight }: AtlasWorkProps) {
  const [filter, setFilter] = useState<TodoFilter>({ state: "all", where: "all", effort: "all" });
  const [target, setTarget] = useState("");
  const [since, setSince] = useState("2026-01-01");
  const [copied, setCopied] = useState("");
  const [done, setDone] = useState<string[]>(() => parseDone(window.localStorage.getItem(DONE_KEY)));

  const lane = useMemo(
    () => filterTodos(filter).filter((todo) => !done.includes(todo.id)),
    [filter, done]
  );
  const whole = useMemo(() => laneOf(TODOS, done), [done]);
  const selected = useMemo(() => atlas.nodes.find((node) => node.id === selectedId) ?? null, [atlas, selectedId]);

  /* The clock starts at the day you were last here, which is the only date that
     makes "what changed" a question with an answer. */
  useEffect(() => {
    if (!open) return;
    const stored = window.localStorage.getItem(LAST_VISIT);
    if (stored) setSince(stored);
  }, [open]);

  const changed = useMemo(() => nodesSince(atlas, since), [atlas, since]);
  const dated = datedCount(atlas);

  const route = useMemo(() => {
    if (!selectedId || !target) return null;
    return routeBetween(atlas, selectedId, target);
  }, [atlas, selectedId, target]);

  if (!open) return null;

  const copy = (text: string, id: string) => {
    void navigator.clipboard?.writeText(text).then(
      () => {
        setCopied(id);
        window.setTimeout(() => setCopied(""), 1600);
      },
      () => setCopied("")
    );
  };

  const targets = [...atlas.nodes].filter((node) => node.id !== selectedId).sort((a, b) => a.label.localeCompare(b.label));

  return (
    <section className="atlas-hud atlas-panel-sheet atlas-work" aria-label="Lane, routes and time">
      <div className="atlas-sheet-head">
        <h2>Work</h2>
        <span className="muted small">
          {lane.length} in the lane · {whole.byState.now} now · {whole.done.length} ticked here
        </span>
        <button className="btn ghost" type="button" onClick={onClose} aria-label="Close">
          ×
        </button>
      </div>

      <div className="atlas-work-lane">
        <h3>The lane</h3>
        <div className="atlas-work-filters">
          <label>
            When
            <select value={filter.state ?? "all"} onChange={(event) => setFilter((f) => ({ ...f, state: event.target.value as TodoState | "all" }))}>
              {STATES.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </label>
          <label>
            Area
            <select value={filter.where ?? "all"} onChange={(event) => setFilter((f) => ({ ...f, where: event.target.value as TodoWhere | "all" }))}>
              {WHERES.map((where) => (
                <option key={where} value={where}>
                  {where}
                </option>
              ))}
            </select>
          </label>
          <label>
            Size
            <select value={filter.effort ?? "all"} onChange={(event) => setFilter((f) => ({ ...f, effort: event.target.value as Effort | "all" }))}>
              {EFFORTS.map((effort) => (
                <option key={effort} value={effort}>
                  {effort === "all" ? "any" : EFFORT_WORD[effort]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <ol className="atlas-work-list">
          {lane.map((todo) => (
            <li key={todo.id}>
              <div className="atlas-work-row">
                <button type="button" className="atlas-linkish" onClick={() => onFly(`todo-${todo.id}`)}>
                  {todo.title}
                </button>
                <span className="atlas-work-tag">
                  {STATE_WORD[todo.state]} · {todo.effort} · {todo.where}
                </span>
              </div>
              <p className="muted small">{todo.why}</p>
              <div className="atlas-work-actions">
                <button type="button" className="btn ghost" onClick={() => onFly(`todo-${todo.id}`)}>
                  Fly to it
                </button>
                <button type="button" className="btn ghost" onClick={() => copy(todoBrief(todo), todo.id)}>
                  {copied === todo.id ? "Brief copied" : "Copy the brief"}
                </button>
                <button
                  type="button"
                  className="btn ghost"
                  title="Send this to the Agent tab, brief and all"
                  onClick={() => {
                    window.localStorage.setItem(SEED_KEY, todoBrief(todo));
                    window.location.hash = "draft";
                  }}
                >
                  Draft this
                </button>
                <button
                  type="button"
                  className="btn ghost"
                  title="Add the changelog line to the clipboard, then tick it out of this browser's lane"
                  onClick={() => {
                    copy(landedLine(todo), todo.id);
                    setDone((current) => {
                      const next = toggleDone(current, todo.id);
                      window.localStorage.setItem(DONE_KEY, JSON.stringify(next));
                      return next;
                    });
                  }}
                >
                  {copied === todo.id ? "Line copied · ticked" : "Tick it off"}
                </button>
              </div>
            </li>
          ))}
          {!lane.length && <li className="muted small">Nothing matches those three. Try “any”.</li>}
        </ol>
        <p className="muted small">
          A tick here is this browser remembering you dealt with it, not the todo being landed —{" "}
          <strong>Tick it off</strong> copies the changelog line and hides the row; the change still has to be a pull
          request, and <code>docs/TODO.md</code> is the record. <strong>Draft this</strong> hands the brief to the{" "}
          <a href="#tab=draft">Agent tab</a>. {TODOS.length} todos in total; the page version is{" "}
          <a href="https://github.com/connorbdigital/DJKC/blob/main/docs/TODO.md">docs/TODO.md</a>.
        </p>
        {whole.done.length > 0 && (
          <div className="atlas-work-actions">
            <button type="button" className="btn ghost" onClick={() => copy(laneText(TODOS, done), "lane")}>
              {copied === "lane" ? "Lane copied" : "Copy the lane as text"}
            </button>
            <button
              type="button"
              className="btn ghost"
              title="Put every ticked row back in the lane"
              onClick={() => {
                window.localStorage.removeItem(DONE_KEY);
                setDone([]);
              }}
            >
              Put back {whole.done.length} ticked
            </button>
          </div>
        )}
      </div>

      <div className="atlas-work-route">
        <h3>A route</h3>
        <p className="muted small">
          From <strong>{selected?.label ?? "nothing selected"}</strong> to…
        </p>
        <div className="atlas-work-route-pick">
          <select value={target} onChange={(event) => setTarget(event.target.value)} aria-label="Route to a node">
            <option value="">Choose a destination…</option>
            {targets.map((node) => (
              <option key={node.id} value={node.id}>
                {node.label} · {node.kind}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn"
            disabled={!route}
            onClick={() => route && onHighlight(route)}
            title="Breathe the whole chain in the space"
          >
            Light it up
          </button>
        </div>
        {route === null && target && <p className="muted small">No chain of edges joins those two. That is an answer, not a failure.</p>}
        {route && (
          <ol className="atlas-work-hops">
            {route.map((id, index) => {
              const node: AtlasNode | undefined = atlas.nodes.find((entry) => entry.id === id);
              return (
                <li key={id}>
                  <span className="atlas-work-hop">{index + 1}</span>
                  <button type="button" className="atlas-linkish" onClick={() => onFly(id)}>
                    {node?.label ?? id}
                  </button>
                  <span className="atlas-work-tag">{node?.kind}</span>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <div className="atlas-work-time">
        <h3>What changed</h3>
        <div className="atlas-work-filters">
          <label>
            Since
            <input type="date" value={since} onChange={(event) => setSince(event.target.value)} />
          </label>
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              window.localStorage.setItem(LAST_VISIT, new Date().toISOString().slice(0, 10));
              onHighlight(changed.map((node) => node.id));
            }}
            title="Remember today, and breathe everything that moved before it"
          >
            Mark this visit
          </button>
          <button type="button" className="btn ghost" onClick={() => onHighlight(changed.map((node) => node.id))}>
            Light up {changed.length}
          </button>
        </div>
        <ol className="atlas-work-list">
          {changed.slice(0, 24).map((node) => (
            <li key={node.id}>
              <div className="atlas-work-row">
                <button type="button" className="atlas-linkish" onClick={() => onFly(node.id)}>
                  {node.label}
                </button>
                <span className="atlas-work-tag">
                  {node.date} · {node.kind}
                </span>
              </div>
            </li>
          ))}
          {!changed.length && <li className="muted small">Nothing dated after that day.</li>}
        </ol>
        <p className="muted small">
          {dated} of {atlas.nodes.length} nodes carry a date, taken from git rather than typed. Dates cover processes, briefs
          and projects; todos and links do not have one yet.
        </p>
      </div>
    </section>
  );
}

export default AtlasWork;
