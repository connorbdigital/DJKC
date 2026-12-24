import { useEffect, useMemo, useRef, useState } from "react";
import { groupEntries, menuLine, searchEntries, type Entry } from "../everything";

/**
 * Everything, in a list.
 *
 * One overlay, used twice: the Atlas opens it as "everything in the Atlas" and the
 * Studio as "everything in the Studio". Both pass the entries from
 * `everything.ts`, so the two menus cannot disagree about what exists — and both
 * get the same filter, the same keyboard handling and the same grouping.
 *
 * The point of a menu that lists everything is that nothing is hidden behind a
 * place you have to know: type three letters, press Enter, and you are there.
 */

interface Props {
  title: string;
  entries: Entry[];
  onClose: () => void;
  /** Called when an entry is chosen; `href` is where it points. */
  onChoose?: (entry: Entry) => void;
  /** A line under the title, e.g. what the menu covers. */
  note?: string;
  /** Shown where the menu cannot navigate, e.g. controls that need the engine. */
  onControl?: (entry: Entry) => void;
}

export function Everything({ title, entries, onClose, onChoose, note, onControl }: Props) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(0);
  const field = useRef<HTMLInputElement | null>(null);
  const results = useMemo(() => searchEntries(entries, query), [entries, query]);
  const groups = useMemo(() => groupEntries(results), [results]);
  const flat = useMemo(() => groups.flatMap((group) => group.entries), [groups]);

  useEffect(() => {
    field.current?.focus();
  }, []);

  useEffect(() => {
    setPicked(0);
  }, [query]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setPicked((current) => Math.min(current + 1, flat.length - 1));
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setPicked((current) => Math.max(current - 1, 0));
        return;
      }
      if (event.key === "Enter") {
        const entry = flat[picked];
        if (!entry) return;
        event.preventDefault();
        if (entry.kind === "control") onControl?.(entry);
        else onChoose?.(entry);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flat, picked, onClose, onChoose, onControl]);

  return (
    <div className="everything-scrim" role="presentation" onClick={onClose}>
      <div
        className="everything"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="everything-head">
          <div>
            <p className="eyebrow">{title}</p>
            <p className="everything-line">
              {menuLine(entries)}
              {note ? ` ${note}` : ""}
            </p>
          </div>
          <button className="btn ghost" type="button" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>
        <label className="everything-search">
          <span className="sr-only">Filter</span>
          <input
            ref={field}
            type="search"
            value={query}
            placeholder="Type to filter — a room, a project, a document…"
            onChange={(event) => setQuery(event.target.value)}
          />
          <kbd>↑ ↓</kbd>
          <kbd>↵</kbd>
          <kbd>esc</kbd>
        </label>
        {results.length === 0 ? (
          <p className="everything-empty">
            Nothing matches “{query}”. The list is everything that exists — a menu that invents entries is a worse
            map than no map.
          </p>
        ) : (
          <div className="everything-groups">
            {groups.map((group) => (
              <section key={group.group} className="everything-group">
                <h3>{group.group}</h3>
                <ul>
                  {group.entries.map((entry) => {
                    const index = flat.indexOf(entry);
                    return (
                      <li key={entry.id}>
                        <button
                          type="button"
                          className={`everything-item${index === picked ? " is-picked" : ""}`}
                          onMouseEnter={() => setPicked(index)}
                          onClick={() => {
                            if (entry.kind === "control") onControl?.(entry);
                            else onChoose?.(entry);
                          }}
                        >
                          <span className="everything-kind" aria-hidden="true">
                            {entry.kind === "tab"
                              ? "tab"
                              : entry.kind === "place"
                                ? "room"
                                : entry.kind === "project"
                                  ? "project"
                                  : entry.kind === "document"
                                    ? "doc"
                                    : entry.kind === "control"
                                      ? "control"
                                      : "star"}
                          </span>
                          <span className="everything-text">
                            <strong>{entry.label}</strong>
                            <span>{entry.hint}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
