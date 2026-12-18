import { useMemo, useState } from "react";
import {
  BOUNDARY,
  GUARDS,
  INCIDENTS,
  QUESTIONS,
  SURFACES,
  VERDICT_LABEL,
  VERDICT_NOTE,
  boundaryLine,
  columnCounts,
  guardHref,
  matrixLine,
  type Surface,
  type Verdict,
} from "../dataBoundary";
import { inspectDraft, verdictLine } from "../draftCheck";
import { dayLabel } from "../timeline";

/**
 * What is public, what is private, and what stops the two becoming the same thing.
 *
 * Four blocks, in the order somebody actually needs them:
 *
 *   1. **The boundary**, surface by surface — because the question is never "is this
 *      private" but "may it go *here*", and the repository is only one of four
 *      heres.
 *   2. **The checker** — the same rules, reading the thing you were about to paste
 *      into a commit. Offline, in this tab, stored nowhere.
 *   3. **The guards**, each one a file that has to exist, plus the incidents that
 *      put them there.
 *   4. **The four questions**, which are the whole argument in order.
 */

const SAMPLES: { label: string; text: string }[] = [
  { label: "A data part", text: '<script src="crm/data3.js"></script>' },
  { label: "A number and a name", text: "{" + '"name":"Example Ltd","phone":"01234 567890"' + "}" },
  { label: "A payload", text: "H4sIAAAAAAAAA" + "A".repeat(240) },
  { label: "A stylesheet", text: ".chip { color: var(--dim); border-radius: 999px; }" },
];

const VERDICT_TONE: Record<Verdict, string> = { fine: "is-public", care: "is-private", never: "is-secret" };

function Matrix() {
  const [open, setOpen] = useState<{ what: string; surface: Surface } | null>(null);
  const chosen = open ? BOUNDARY.find((entry) => entry.what === open.what) : undefined;
  const note = chosen && open ? chosen.surfaces[open.surface] : undefined;
  const surface = open ? SURFACES.find((entry) => entry.id === open.surface) : undefined;

  return (
    <>
      <div className="data-matrix-wrap">
        <table className="data-matrix">
          <caption className="sr-only">Each kind of thing against each surface it can end up on</caption>
          <thead>
            <tr>
              <th scope="col">Kind of thing</th>
              {SURFACES.map((entry) => (
                <th key={entry.id} scope="col" title={entry.who}>
                  {entry.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {BOUNDARY.map((entry) => (
              <tr key={entry.what}>
                <th scope="row">{entry.what}</th>
                {SURFACES.map((surfaceEntry) => {
                  const cell = entry.surfaces[surfaceEntry.id];
                  const active = open?.what === entry.what && open.surface === surfaceEntry.id;
                  return (
                    <td key={surfaceEntry.id}>
                      <button
                        type="button"
                        className={`data-cell ${VERDICT_TONE[cell.verdict]}${active ? " is-open" : ""}`}
                        aria-pressed={active}
                        onClick={() => setOpen(active ? null : { what: entry.what, surface: surfaceEntry.id })}
                      >
                        {VERDICT_LABEL[cell.verdict]}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Count</th>
              {SURFACES.map((entry) => {
                const counts = columnCounts(entry.id);
                return (
                  <td key={entry.id} className="small muted">
                    {counts.never} never · {counts.care} care · {counts.fine} fine
                  </td>
                );
              })}
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="data-cell-note" aria-live="polite">
        {note && chosen && surface ? (
          <>
            <strong>
              {chosen.what} → {surface.label}.
            </strong>{" "}
            {note.note} <span className="muted small">{VERDICT_NOTE[note.verdict]}</span>
          </>
        ) : (
          <span className="muted small">Tap a cell for the reason. Every cell has one.</span>
        )}
      </p>
    </>
  );
}

function Checker() {
  const [text, setText] = useState("");
  const verdict = useMemo(() => inspectDraft(text), [text]);
  const guardById = new Map(GUARDS.map((guard) => [guard.id, guard]));
  const tone = verdict.verdict === "refuse" ? "is-secret" : verdict.verdict === "look" ? "is-private" : "is-public";

  return (
    <div className="data-check">
      <label className="data-check-label" htmlFor="draft">
        Paste a filename, a line, a blob — anything you were about to commit
      </label>
      <textarea
        id="draft"
        className="data-check-box"
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={5}
        spellCheck={false}
        placeholder={'crm/data1.js\n01234 567890\nH4sIAAAA…'}
      />
      <div className="data-check-samples">
        {SAMPLES.map((sample) => (
          <button key={sample.label} type="button" className="chip" onClick={() => setText(sample.text)}>
            try {sample.label}
          </button>
        ))}
        {text ? (
          <button type="button" className="chip" onClick={() => setText("")}>
            clear
          </button>
        ) : null}
      </div>

      <p className={`data-verdict ${tone}`} aria-live="polite">
        {verdictLine(verdict)}
      </p>

      {verdict.findings.length ? (
        <ul className="data-findings">
          {verdict.findings.map((finding) => {
            const guard = finding.guard ? guardById.get(finding.guard) : undefined;
            return (
              <li key={finding.what} className={finding.severity === "refuse" ? "is-secret" : "is-private"}>
                <p>
                  <strong>{finding.what}</strong> — {finding.because}.
                </p>
                <p className="small muted">
                  {guard ? (
                    <>
                      Caught by <a href={guardHref(guard.where)}>{guard.name}</a>.{" "}
                    </>
                  ) : null}
                  {finding.instead}
                </p>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="muted small">
          {verdict.read.characters > 0
            ? "Nothing here matches a rule. That is not the same as safe — the rules only know shapes, and a lead list copied as a paragraph has no shape."
            : "Nothing pasted yet. This runs in the browser and nothing is sent anywhere."}
        </p>
      )}

      <p className="muted small">
        Read in this tab, by the same rules the page describes, with no network call and nothing stored: {" "}
        {verdict.read.lines} line{verdict.read.lines === 1 ? "" : "s"}, {verdict.read.characters.toLocaleString("en-GB")}{" "}
        characters, longest line {verdict.read.longestLine.toLocaleString("en-GB")}.
      </p>
    </div>
  );
}

export function Data() {
  return (
    <section className="stack">
      <div>
        <p className="eyebrow">What is in here, and who can see it</p>
        <h2>The boundary, surface by surface</h2>
        <p className="muted">
          {boundaryLine()} {matrixLine()} This repository is public, and its history is public too — which is the part
          people forget.
        </p>
      </div>

      <Matrix />

      <div>
        <p className="eyebrow">Try it</p>
        <h2>The same rules, reading your draft</h2>
        <p className="muted small">
          A boundary you can only read is a boundary somebody breaks while looking at it. This is the check, running
          before the commit rather than after it — and it is deliberately allowed to be unsure: a table of names is a
          question, a dialable number is not.
        </p>
      </div>

      <Checker />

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
          <article key={incident.iso} className="data-incident">
            <p className="eyebrow">{incident.date}</p>
            <h3>{incident.what}</h3>
            {incident.commits?.length ? (
              <p className="small">
                <a href={`#tab=history`}>On the rail</a>: {incident.commits.map((sha) => sha).join(", ")} —{" "}
                {dayLabel(incident.iso)}
              </p>
            ) : null}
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
