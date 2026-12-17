import { useState } from "react";
import {
  BOUNDARY,
  EXPOSURE_LABEL,
  EXPOSURE_NOTE,
  GUARDS,
  INCIDENTS,
  QUESTIONS,
  boundaryLine,
  guardHref,
  type Exposure,
} from "../dataBoundary";

/**
 * What is public, what is private, and what stops the two becoming the same thing.
 *
 * The order is deliberate. The boundary first, because it is the question somebody
 * actually arrives with ("can I put this here?"). The guards second, because a
 * boundary nobody enforces is a preference. The incidents last, because the only
 * reason to trust the first two is that they were written after the third happened.
 *
 * Nothing on this page is a claim the repository cannot back: every guard names the
 * file that implements it, and a test fails if that file is not there.
 */

const EXPOSURES: Exposure[] = ["public", "private", "secret"];

export function Data() {
  const [filter, setFilter] = useState<Exposure | "all">("all");
  const shown = filter === "all" ? BOUNDARY : BOUNDARY.filter((entry) => entry.exposure === filter);

  return (
    <section className="stack">
      <div>
        <p className="eyebrow">What is in here, and who can see it</p>
        <h2>The boundary, and the guards that hold it</h2>
        <p className="muted">
          {boundaryLine()} This repository is public, and its history is public too — which is the part people forget.
          Everything below is sorted by who can read it, not by how important it feels.
        </p>
      </div>

      <div className="data-filters" role="group" aria-label="Show by exposure">
        <button className={filter === "all" ? "chip is-on" : "chip"} onClick={() => setFilter("all")}>
          All {BOUNDARY.length}
        </button>
        {EXPOSURES.map((exposure) => (
          <button
            key={exposure}
            className={filter === exposure ? "chip is-on" : "chip"}
            onClick={() => setFilter(exposure)}
            title={EXPOSURE_NOTE[exposure]}
          >
            {EXPOSURE_LABEL[exposure]} {BOUNDARY.filter((entry) => entry.exposure === exposure).length}
          </button>
        ))}
      </div>

      <div className="data-table">
        {shown.map((entry) => (
          <article key={entry.what} className={`data-row is-${entry.exposure}`}>
            <header>
              <span className={`data-tag is-${entry.exposure}`}>{EXPOSURE_LABEL[entry.exposure]}</span>
              <h3>{entry.what}</h3>
              <code>{entry.where}</code>
            </header>
            <p>
              <strong>Holds.</strong> {entry.holds}
            </p>
            <p className="muted">
              <strong>Why there.</strong> {entry.why}
            </p>
          </article>
        ))}
      </div>

      <div>
        <p className="eyebrow">The guards</p>
        <h2>{GUARDS.length} checks, each one a file in this repository</h2>
        <p className="muted small">
          A boundary that nothing enforces is a preference. Each of these names the file that does the work, so it is
          possible to disagree with the page by opening the file.
        </p>
      </div>

      <div className="data-guards">
        {GUARDS.map((guard) => (
          <article key={guard.id} className="data-guard">
            <h3>{guard.name}</h3>
            <a href={guardHref(guard.where)} title="Open the file that does this">
              <code>{guard.where}</code>
            </a>
            <p>{guard.checks}</p>
            <p className="muted small">
              <strong>Catches.</strong> {guard.catches}
            </p>
          </article>
        ))}
      </div>

      <div>
        <p className="eyebrow">What went wrong</p>
        <h2>{INCIDENTS.length} incidents, kept rather than tidied away</h2>
        <p className="muted small">
          Every guard above exists because something happened first. Written down while it is still embarrassing, which
          is the only time the detail is accurate.
        </p>
      </div>

      <div className="data-incidents">
        {INCIDENTS.map((incident) => (
          <article key={incident.date} className="data-incident">
            <p className="eyebrow">{incident.date}</p>
            <h3>{incident.what}</h3>
            <p>
              <strong>Found.</strong> {incident.found}
            </p>
            <p>
              <strong>Did.</strong> {incident.did}
            </p>
            <p className={incident.open.startsWith("Nothing") ? "muted" : "data-open"}>
              <strong>Open.</strong> {incident.open}
            </p>
          </article>
        ))}
      </div>

      <div>
        <p className="eyebrow">The four questions</p>
        <h2>Asked in this order, every time</h2>
        <dl className="data-questions">
          {QUESTIONS.map((entry) => (
            <div key={entry.question}>
              <dt>{entry.question}</dt>
              <dd>{entry.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
