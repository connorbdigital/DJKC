import { useMemo, useState } from "react";
import { STUDIO_PAGES, pageAddress } from "../studioPages";
import {
  TEMPLATE_CARDS,
  TEMPLATE_COMMON,
  allTemplatePages,
  templateGalleryLine,
  templateTotals,
  tradesWithTemplates,
  type TemplateCard,
} from "../templateGallery";
import { Shot } from "./Shot";

/**
 * The seven business templates, as things to start from.
 *
 * Three questions, in the order somebody asks them: **what is there** (the cards,
 * with the picture of the actual demo), **what would I get** (the pages, the schema,
 * the integrations and what the business still needs), and **what can I open right
 * now** (the demo, generated at build time from these same records, so the card and
 * the site cannot drift apart).
 *
 * Under it, the pages the Studio has written — the same record the Atlas files as
 * stars, so "what have we made" has one answer rather than two.
 */

function Detail({ card }: { card: TemplateCard }) {
  const { template } = card;
  return (
    <article className="template-detail">
      <header>
        <div>
          <p className="eyebrow">{card.tradeLabel}</p>
          <h3>{template.name}</h3>
          <p className="muted">{template.forWho}.</p>
        </div>
        <a className="template-demo" href={card.demo}>
          Open the demo →
        </a>
      </header>

      <div className="template-detail-grid">
        <section>
          <h4>The pages it ships</h4>
          <ul className="template-pages">
            {template.pages.map((page) => (
              <li key={page.path}>
                <code>{page.path}</code> <strong>{page.title}</strong>
                <span className="muted small"> — {page.job}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h4>The schema on those pages</h4>
          <ul className="template-schema">
            {template.schema.map((entry) => (
              <li key={entry.path}>
                <code>{entry.path}</code>{" "}
                {entry.types.length ? entry.types.join(", ") : <span className="muted">no schema — deliberately</span>}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h4>What makes it real</h4>
          <ul>
            {template.integrations.length ? (
              template.integrations.map((item) => <li key={item}>{item}</li>)
            ) : (
              <li className="muted">Nothing plugged in — a brochure until it is.</li>
            )}
          </ul>
        </section>

        <section>
          <h4>What the business still needs</h4>
          <ul className="template-needs">
            {template.needs.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <footer className="template-detail-foot">
        <span>
          Starts from the <code>{template.pack}</code> pack.
        </span>
        <span>Build: {template.build}</span>
        <span className="muted small">
          Written for: {template.keywords.slice(0, 4).join(" · ")}
          {template.keywords.length > 4 ? " …" : ""}
        </span>
        <a href={`#atlas/${card.id}`}>See it in the Atlas</a>
      </footer>
    </article>
  );
}

export function Templates() {
  const [trade, setTrade] = useState<string>("all");
  const [open, setOpen] = useState<string>(TEMPLATE_CARDS[0]?.id ?? "");

  const trades = useMemo(() => tradesWithTemplates(), []);
  const totals = useMemo(() => templateTotals(), []);
  const pages = useMemo(() => allTemplatePages(), []);

  const shown = trade === "all" ? TEMPLATE_CARDS : TEMPLATE_CARDS.filter((card) => card.template.trade === trade);
  const chosen = TEMPLATE_CARDS.find((card) => card.id === open) ?? shown[0];

  const groups = useMemo(() => {
    const order: { group: string; pages: typeof STUDIO_PAGES }[] = [];
    for (const page of STUDIO_PAGES) {
      const found = order.find((entry) => entry.group === page.group);
      if (found) found.pages.push(page);
      else order.push({ group: page.group, pages: [page] });
    }
    return order;
  }, []);

  return (
    <section className="stack">
      <div>
        <p className="eyebrow">Seven businesses, one shape each</p>
        <h2>Templates to start from</h2>
        <p className="muted">
          {templateGalleryLine()} A template is not a theme: it is a business's whole site — the pages, the schema those
          pages carry, the integrations that make it work, and the list of things the business still has to supply. Every
          card below opens a demo the build writes from the same record, so what you see here is what would be installed.
        </p>
      </div>

      <div className="history-filters" role="group" aria-label="Filter by trade">
        <button className={trade === "all" ? "chip is-on" : "chip"} onClick={() => setTrade("all")}>
          Every trade {TEMPLATE_CARDS.length}
        </button>
        {trades.map((entry) => (
          <button
            key={entry.trade}
            className={trade === entry.trade ? "chip is-on" : "chip"}
            onClick={() => setTrade(entry.trade)}
          >
            {entry.label} {entry.count}
          </button>
        ))}
      </div>

      <div className="template-grid">
        {shown.map((card) => (
          <article
            key={card.id}
            className={card.id === chosen?.id ? "template-card is-open" : "template-card"}
          >
            <button
              type="button"
              className="template-card-open"
              aria-pressed={card.id === chosen?.id}
              onClick={() => setOpen(card.id)}
            >
              <div className="template-shot">
                {card.shot ? (
                  <Shot
                    src={card.shot.file}
                    alt={`The ${card.template.name} demo`}
                    address={card.demo}
                    own
                  />
                ) : (
                  <div className="shot-plate">
                    <span className="shot-plate-address">{card.demo}</span>
                    <span className="shot-plate-note">no picture taken yet</span>
                  </div>
                )}
              </div>
              <div className="template-card-body">
                <p className="eyebrow">{card.tradeLabel}</p>
                <h3>{card.template.name}</h3>
                <p className="muted small">{card.template.line}</p>
                <p className="small">
                  {card.pageCount} pages · {card.schemaPages} with schema · build {card.template.build}
                </p>
              </div>
            </button>
          </article>
        ))}
      </div>

      {chosen ? <Detail card={chosen} /> : null}

      <div>
        <p className="eyebrow">What they have in common</p>
        <h2>The part a theme never gives you</h2>
        <ul className="template-common">
          {TEMPLATE_COMMON.map((line) => (
            <li key={line}>{line}</li>
          ))}
          <li>
            {totals.needs} named gaps across the seven: the number, the insurance, the deposit, the licence. A template
            that pretended to have those would be selling a site that cannot trade.
          </li>
        </ul>
      </div>

      <div>
        <p className="eyebrow">The pages we have</p>
        <h2>
          {STUDIO_PAGES.length} pages, written by the build
        </h2>
        <p className="muted small">
          The same list the Atlas hangs as stars: one page per process, the seven template demos and their index, the
          library written out as text, and the estate for a machine. Nothing here is a promise — if a page is on this
          list, the build writes it, and the link opens it.
        </p>
        <div className="template-page-groups">
          {groups.map((group) => (
            <section key={group.group}>
              <h3>
                {group.group} <span className="muted small">{group.pages.length}</span>
              </h3>
              <ul>
                {group.pages.map((page) => (
                  <li key={page.id}>
                    <a href={page.url}>{page.label}</a>{" "}
                    <span className="muted small">{pageAddress(page.url)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <p className="muted small">
          {pages.length} of those are the templates' own pages across the seven demos — {templateTotals().schemaPages} of
          them carry schema.
        </p>
      </div>
    </section>
  );
}
