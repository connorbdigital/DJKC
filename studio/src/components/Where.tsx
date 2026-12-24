import { useMemo, useState } from "react";
import { PROJECTS } from "../atlas";
import { STAGES, nowLane, projectStates, whereLine } from "../buildState";
import { gallery, type Holo } from "../projectHologram";
import { tabHashFor } from "../answerPlatform";

/**
 * Where each project is, and what it needs next.
 *
 * Two things side by side, because they answer the same question from two
 * directions. The ladder says **how far the build has got** and what proves each
 * stage, with "not checked" left as its own answer. The hologram wall shows
 * **what is actually inside** each one — its real pages and parts, with what each
 * is for — so a project is a thing with contents rather than a name and a score.
 */
const MARK: Record<string, string> = { yes: "✓", no: "✗", unknown: "?" };

export function Where() {
  const states = useMemo(() => projectStates(), []);
  const lane = useMemo(() => nowLane(), []);
  const walls = useMemo(() => gallery(PROJECTS, 7), []);
  const [open, setOpen] = useState<string | null>(states[0]?.siteId ?? null);

  return (
    <section className="stack">
      <div>
        <p className="eyebrow">Where each one is</p>
        <h2>Six stages, and the one thing that moves each</h2>
        <p className="muted">
          {whereLine()} A stage is only ticked when something proves it — the repository, or the live site. A stage nobody
          has checked says so, because "we have not looked" and "it is done" are different answers and a dashboard that
          confuses them is a dashboard that lies politely.
        </p>
        <p className="muted small">
          {lane.length} things are marked <strong>now</strong> across the three. They are listed at the bottom in the order
          they block each other.
        </p>
      </div>

      <div className="where-stack">
        {states.map((state) => {
          const on = open === state.siteId;
          const reached = STAGES.findIndex((stage) => stage.id === state.stage);
          return (
            <article key={state.siteId} className={`where-card ${on ? "is-on" : ""}`}>
              <button className="where-head" type="button" onClick={() => setOpen(on ? null : state.siteId)}>
                <span>
                  <strong>{state.name}</strong>
                  <span className="muted small"> · {state.url.replace(/^https?:\/\//, "")}</span>
                </span>
                <span className="where-stage">
                  stage {reached + 1}/{STAGES.length} — {STAGES[reached]!.label}
                </span>
              </button>

              <ol className="where-ladder">
                {state.ladder.map((entry) => (
                  <li key={entry.stage.id} className={`is-${entry.signal}`}>
                    <span className="mark">{MARK[entry.signal]}</span>
                    <div>
                      <strong>{entry.stage.label}</strong>
                      <p className="muted small">{entry.note}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="where-next">
                <p className="eyebrow">Next</p>
                <p>{state.next}</p>
                <div className="row-actions">
                  <a className="btn ghost small-btn" href={tabHashFor(state.siteId)}>
                    Open its AEO &amp; GEO workspace
                  </a>
                  {state.siteId === "ecommerce" && (
                    <a className="btn ghost small-btn" href="#tab=supplier">
                      Supplier checklist
                    </a>
                  )}
                  {state.siteId === "sitebuildup" && (
                    <a className="btn ghost small-btn" href="#tab=payments">
                      Payment options
                    </a>
                  )}
                  <a className="btn ghost small-btn" href={state.url} target="_blank" rel="noopener noreferrer">
                    Open the site ↗
                  </a>
                </div>
              </div>

              {on && (
                <div className="where-needs">
                  {state.needs.map((need) => (
                    <div key={need.label} className={`where-need is-${need.when}`}>
                      <span className="pill">{need.when}</span>
                      <div>
                        <strong>{need.label}</strong>
                        <p className="muted small">{need.why}</p>
                        <p className="small">Where: {need.where}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div>
        <h3>The holograms — what is actually in each one</h3>
        <p className="muted small">
          Every sheet below is built from the project's own pages and parts, in that order, with the note that says what
          each is for. Nothing on the glass was written for the glass: it is the project, described by its contents. The
          same reading is what hangs in the 3D room, so the room and the list cannot disagree.
        </p>
        <ul className="holo-wall">
          {walls.map((holo) => (
            <li key={holo.id}>
              <HoloSheet holo={holo} />
            </li>
          ))}
        </ul>
      </div>

      <div className="panel">
        <h3>The queue</h3>
        <p className="muted small">Everything marked now, across the three, in the order it unblocks the rest.</p>
        <ol className="where-queue">
          {lane.map((entry) => (
            <li key={`${entry.project}-${entry.need.label}`}>
              <strong>{entry.project.split(" — ")[0]}</strong> — {entry.need.label}
              <p className="muted small">
                {entry.need.why} <span className="pill">{entry.need.where}</span>
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function HoloSheet({ holo }: { holo: Holo }) {
  return (
    <div className="holo-sheet" style={{ ["--tint" as string]: holo.tint }}>
      <div className="holo-glow" />
      <p className="holo-kicker">
        {holo.kicker}
        {holo.counts.pages ? ` · ${holo.counts.pages} pages` : ""}
        {holo.counts.parts ? ` · ${holo.counts.parts} parts` : ""}
      </p>
      <strong className="holo-title">{holo.title}</strong>
      <ul className="holo-lines">
        {holo.lines.map((line, index) => (
          <li key={`${line.label}-${index}`}>
            <span className="holo-n">{String(index + 1).padStart(2, "0")}</span>
            <span className="holo-label">{line.label}</span>
            {line.note && <span className="holo-note">{line.note}</span>}
          </li>
        ))}
      </ul>
      <p className="holo-foot">
        {holo.counts.shown < holo.counts.pages + holo.counts.parts ? `${holo.line} · ` : ""}
        {holo.url ? holo.url.replace(/^https?:\/\//, "") : "no address yet"}
      </p>
    </div>
  );
}

export default Where;
