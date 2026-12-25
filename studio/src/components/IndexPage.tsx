import { useMemo, useState } from "react";
import { ATLAS_EXPLAINER, STUDIO_EXPLAINER, indexLine, indexSections, type IndexEntry } from "../siteIndex";

/**
 * The index: one page that links to every part of the Studio and explains the two
 * shapes — the Atlas and the Studio itself — in words a newcomer can use.
 *
 * It is a reader, not a control panel: the links are the point, so they are real
 * anchors, they say where they go, and the ones that open a document say so. The
 * filter is there because twenty-six entries is a list and a hundred is a haystack.
 */

const KIND_WORD: Record<IndexEntry["kind"], string> = {
  tab: "in the Studio",
  room: "in the Atlas",
  doc: "a document",
  site: "live site",
};

function Entry({ entry }: { entry: IndexEntry }) {
  const external = entry.href.startsWith("http");
  return (
    <li className={`index-entry is-${entry.kind}`}>
      <a href={entry.href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
        <b>{entry.label}</b>
        <span className="index-kind">{KIND_WORD[entry.kind]}</span>
      </a>
      <p>{entry.what}</p>
      <code>{entry.href.replace(/^https:\/\/github\.com\/[^/]+\/[^/]+\/blob\/main\//, "")}</code>
    </li>
  );
}

export function IndexPage() {
  const [filter, setFilter] = useState("");
  const [only, setOnly] = useState<"all" | IndexEntry["kind"]>("all");
  const [showWords, setShowWords] = useState(false);

  const sections = useMemo(() => {
    const needle = filter.trim().toLowerCase();
    return indexSections()
      .map((section) => ({
        ...section,
        entries: section.entries.filter(
          (entry) =>
            (only === "all" || entry.kind === only) &&
            (!needle || `${entry.label} ${entry.what} ${entry.href}`.toLowerCase().includes(needle)),
        ),
      }))
      .filter((section) => section.entries.length > 0);
  }, [filter, only]);

  const total = indexSections().flatMap((section) => section.entries).length;

  return (
    <div className="index-page">
      <header className="index-head">
        <h2>Everything in the Studio</h2>
        <p className="index-line">{indexLine()}</p>
        <p className="index-said">
          Every link here is tested by the build: a tab that stops existing, or a document that stops being written, fails
          the suite rather than quietly 404s.
        </p>
      </header>

      <div className="index-controls">
        <input
          type="search"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Filter by name, word or address…"
          aria-label="Filter the index"
        />
        <div className="index-kinds">
          {(["all", "tab", "room", "doc", "site"] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              className={`index-kind-btn${only === kind ? " is-on" : ""}`}
              onClick={() => setOnly(kind)}
            >
              {kind === "all" ? `everything (${total})` : KIND_WORD[kind]}
            </button>
          ))}
        </div>
      </div>

      <section className="index-explain">
        <article>
          <h3>The Atlas</h3>
          <ul>
            {ATLAS_EXPLAINER.map((line) => (
              <li key={line.slice(0, 40)}>{line}</li>
            ))}
          </ul>
        </article>
        <article>
          <h3>The Studio</h3>
          <ul>
            {STUDIO_EXPLAINER.map((line) => (
              <li key={line.slice(0, 40)}>{line}</li>
            ))}
          </ul>
        </article>
      </section>

      {sections.map((section) => (
        <section key={section.id} className="index-section">
          <h3>
            {section.title} <span>{section.entries.length}</span>
          </h3>
          <p className="index-intro">{section.intro}</p>
          <ul className="index-list">
            {section.entries.map((entry) => (
              <Entry key={`${entry.href}-${entry.label}`} entry={entry} />
            ))}
          </ul>
        </section>
      ))}

      {sections.length === 0 && <p className="index-empty">Nothing matches “{filter}”.</p>}

      <section className="index-words">
        <button type="button" className="index-words-toggle" onClick={() => setShowWords(!showWords)}>
          {showWords ? "Hide the same page as text" : "Show the same page as text (to copy or send)"}
        </button>
        {showWords && (
          <textarea
            readOnly
            className="index-words-text"
            value={[
              `Everything in the Studio — ${indexLine()}`,
              "",
              ...indexSections().flatMap((section) => [
                `## ${section.title}`,
                section.intro,
                ...section.entries.map((entry) => `- ${entry.label} — ${entry.href} — ${entry.what}`),
                "",
              ]),
              "## The Atlas",
              ...ATLAS_EXPLAINER.map((line) => `- ${line}`),
              "",
              "## The Studio",
              ...STUDIO_EXPLAINER.map((line) => `- ${line}`),
            ].join("\n")}
            rows={14}
          />
        )}
      </section>
    </div>
  );
}
