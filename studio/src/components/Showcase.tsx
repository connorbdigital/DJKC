import { REFERENCES, SHOWCASE, showcaseLine } from "../showcase";
import { Shot } from "./Shot";

/**
 * The work, as a wall.
 *
 * Four cards for the four properties, each with the picture we took of it, one line
 * about what it is for, its facts, and the two links worth having: the thing itself,
 * and its star in the Atlas. Under them, the sites that are not ours but are worth
 * looking at — kept separate, because "what we made" and "what we learned from" are
 * different shelves.
 */
export function Showcase() {
  return (
    <section className="stack">
      <div>
        <p className="eyebrow">What we have made</p>
        <h2>Every property, with its picture</h2>
        <p className="muted">
          {showcaseLine()} The pictures are ours — taken in a real browser by a scheduled job and committed with the
          build, so a card never shows a render when we have the real thing. Where there is no picture, the card says
          so: this Studio is the thing you are looking at, and the CRM is behind its own login.
        </p>
      </div>

      <div className="showcase-grid">
        {SHOWCASE.map((card) => (
          <article key={card.id} className="showcase-card">
            <a className="showcase-shot" href={card.href} aria-label={`Open ${card.label}`}>
              <Shot src={card.shot} alt={`The ${card.label}`} address={card.href} own={card.own} />
            </a>
            <div className="showcase-body">
              <h3>
                <a href={card.href}>{card.label}</a>
              </h3>
              <p className="muted small">{card.line}</p>
              <dl className="showcase-facts">
                {card.facts.slice(0, 3).map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
                <div>
                  <dt>Inside</dt>
                  <dd>
                    {card.pages} pages · {card.parts} parts
                  </dd>
                </div>
              </dl>
              <p className="small showcase-links">
                <a href={card.href}>The thing itself</a> · <a href={card.atlas}>Its star in the Atlas</a>
              </p>
            </div>
          </article>
        ))}
      </div>

      <div>
        <p className="eyebrow">Kept on the same wall</p>
        <h2>{REFERENCES.length} sites we look at, and why</h2>
        <p className="muted small">
          Not ours, and not pretending to be: each one is in the Atlas because there is something to learn from it — a
          taxonomy, a price filter, a checkout that asks for less than ours.
        </p>
      </div>

      <div className="showcase-references">
        {REFERENCES.map((site) => (
          <a key={site.id} className="showcase-reference" href={site.href}>
            <Shot src={site.shot} alt={`The ${site.label} home page`} address={site.href} own={site.own} />
            <div>
              <h3>{site.label}</h3>
              <p className="muted small">{site.line}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
