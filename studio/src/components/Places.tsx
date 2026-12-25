import { useMemo, useState } from "react";
import { PLACES, STUDIO_DISTRICTS, placeHref, placesByDistrict, studioAtlasLine, type Place } from "../studioAtlas";
import { projectStates, whereLine } from "../buildState";
import { studioTour, tourLine } from "../studioTour";
import { partsOf } from "../studioParts";

/**
 * The Atlas of the Studio.
 *
 * Every tab as a place: a name, a room, what is inside it, and a link that goes
 * there. Two ways to read it — a plan, where the districts are where they are, and
 * a list, for when a map is a worse index than a column. The three properties sit
 * at the top because they are what the Studio is for, and the rest is the building
 * that does the work.
 */
export function Places() {
  const states = useMemo(() => projectStates(), []);
  const groups = useMemo(() => placesByDistrict(), []);
  const [mode, setMode] = useState<"plan" | "list">("plan");
  const [district, setDistrict] = useState<string | null>(null);
  /* The walk: the rooms in the order they are worth visiting, so a first visit is a
     route rather than twenty tabs. It is the same list as the menu, walked. */
  const walk = useMemo(() => studioTour(), []);
  const [step, setStep] = useState<number | null>(null);
  const stop = step === null ? null : walk[Math.min(step, walk.length - 1)];

  const shown = district ? groups.filter((group) => group.district.id === district) : groups;

  return (
    <section className="stack">
      <div>
        <p className="eyebrow">Atlas of the Studio</p>
        <h2>Every tab is a room</h2>
        <p className="muted">
          {studioAtlasLine()} The Chalkboard is a room with a board in it; the Money tab is the counting room; the Atlas
          itself is the sky. Nothing here renames a tab — each place carries the name it already has and the link it
          already answers to, so a map is a way round the building rather than a second building.
        </p>
        <div className="walk">
          <div className="row-actions">
            <button
              className={`btn ghost small-btn${step !== null ? " is-on" : ""}`}
              type="button"
              onClick={() => setStep(step === null ? 0 : null)}
            >
              {step === null ? "Walk it" : "Stop walking"}
            </button>
            {stop && (
              <>
                <button className="btn ghost small-btn" type="button" onClick={() => setStep(Math.max(0, (step ?? 0) - 1))}>
                  ← Back
                </button>
                <button
                  className="btn ghost small-btn"
                  type="button"
                  onClick={() => setStep(Math.min(walk.length - 1, (step ?? 0) + 1))}
                >
                  Next →
                </button>
                <span className="pill">{tourLine(step ?? 0, walk)}</span>
              </>
            )}
          </div>
          {stop && (
            <div className="walk-stop">
              <p className="walk-caption">{stop.caption}</p>
              <a className="btn ghost small-btn" href={stop.href}>
                Go into {stop.place.label} →
              </a>
            </div>
          )}
        </div>
        <div className="row-actions">
          <button className={`btn ghost small-btn ${mode === "plan" ? "is-on" : ""}`} type="button" onClick={() => setMode("plan")}>
            Plan
          </button>
          <button className={`btn ghost small-btn ${mode === "list" ? "is-on" : ""}`} type="button" onClick={() => setMode("list")}>
            List
          </button>
          <button className={`btn ghost small-btn ${district === null ? "is-on" : ""}`} type="button" onClick={() => setDistrict(null)}>
            All districts
          </button>
          {STUDIO_DISTRICTS.map((entry) => (
            <button
              key={entry.id}
              className={`btn ghost small-btn ${district === entry.id ? "is-on" : ""}`}
              type="button"
              style={{ borderColor: entry.colour }}
              onClick={() => setDistrict(district === entry.id ? null : entry.id)}
            >
              {entry.label.replace("The ", "")}
            </button>
          ))}
        </div>
      </div>

      <div className="panel">
        <div className="shelf-head">
          <h3>The three the Studio is for</h3>
          <span className="pill">{whereLine()}</span>
        </div>
        <ul className="places-props">
          {states.map((state) => (
            <li key={state.siteId}>
              <strong>{state.name}</strong>
              <p className="muted small">{state.next}</p>
              <div className="row-actions">
                <a className="btn ghost small-btn" href={`#tab=answers&site=${state.siteId}`}>
                  Its AEO &amp; GEO workspace
                </a>
                <a className="btn ghost small-btn" href="#tab=where">
                  Where it is
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {mode === "plan" ? (
        <div className="panel places-plan-panel">
          <div className="shelf-head">
            <h3>The plan</h3>
            <span className="pill">districts where they stand, rooms around them</span>
          </div>
          <div className="places-plan">
            {STUDIO_DISTRICTS.map((entry) => (
              <div
                key={entry.id}
                className="places-district"
                style={{ left: `${entry.at[0]}%`, top: `${entry.at[1]}%`, ["--tint" as string]: entry.colour }}
              >
                <span className="places-district-name">{entry.label}</span>
              </div>
            ))}
            {PLACES.filter((place) => !district || place.district === district).map((place) => {
              const entry = STUDIO_DISTRICTS.find((item) => item.id === place.district)!;
              return (
                <a
                  key={place.id}
                  className="places-dot"
                  href={place.href}
                  style={{ left: `${place.at[0]}%`, top: `${place.at[1]}%`, ["--tint" as string]: entry.colour }}
                  title={`${place.room} — ${place.label}: ${place.blurb}`}
                >
                  <span className="places-glyph">{place.glyph}</span>
                  <span className="places-name">{place.label}</span>
                </a>
              );
            })}
          </div>
          <p className="muted small">
            Hover a place for what is in it. Every dot is a link: the plan is navigation, not a picture of navigation.
          </p>
        </div>
      ) : null}

      <div className="places-rooms">
        {shown.map(({ district: entry, places }) => (
          <div key={entry.id} className="panel places-district-block" style={{ ["--tint" as string]: entry.colour }}>
            <div className="shelf-head">
              <h3>{entry.label}</h3>
              <span className="pill">{places.length} rooms</span>
            </div>
            <p className="muted small">{entry.blurb}</p>
            <ul className="places-list">
              {places.map((place) => (
                <PlaceRow key={place.id} place={place} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function PlaceRow({ place }: { place: Place }) {
  const parts = partsOf(place.id);
  return (
    <li>
      <a href={placeHref(place.id)} className="places-row">
        <span className="places-glyph">{place.glyph}</span>
        <span>
          <strong>{place.label}</strong>
          <span className="muted small"> · {place.room}</span>
          <span className="places-holds">
            {place.holds.map((hold) => (
              <span key={hold}>{hold}</span>
            ))}
          </span>
        </span>
      </a>
      {/* The plan and the sky are two views of one building, so they point at each
          other: the row opens the tab, and the second link opens the room as a star
          you can fly to, with its parts around it. */}
      <a className="places-atlas-link" href={`#atlas/room-${place.id}`} title={`${parts.length} parts, in the Atlas`}>
        {parts.length} parts · in the Atlas
      </a>
    </li>
  );
}

export default Places;
