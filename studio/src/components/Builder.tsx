import { useMemo, useState } from "react";
import { loadAnythingApps, type AnythingApp } from "../anythingClient";
import {
  ACCENTS,
  addBlock,
  BLOCKS,
  BLOCK_GROUP_LABEL,
  blockInfo,
  DEFAULT_PAGE,
  describePage,
  moveBlock,
  PAGE_MAX,
  pageBrief,
  pageFromProject,
  readPage,
  removeBlock,
  renderPage,
  setAccent,
  setName,
  writePage,
  type BlockGroup,
  type Page,
} from "../builder";

const GROUPS: BlockGroup[] = ["story", "sell", "book", "proof", "house"];

/**
 * The builder: parts on the left, the order in the middle, the page on the right.
 *
 * Three columns because that is the shape of the job — choose, arrange, look — and
 * the look is a **real page in a frame with its caption above it**, not a card
 * floating over the thing you are trying to judge. The frame is sandboxed and its
 * content is a single string from `renderPage`, so the preview cannot reach this
 * app's state, its storage or its network.
 *
 * Nothing here writes to a repository, and nothing is sent anywhere: the page is
 * a string you copy or download, and the brief is a string you paste into an agent
 * or into Anything. The one thing this tab will not do is publish.
 */
export function Builder() {
  const [page, setPage] = useState<Page>(() => readPage(typeof window === "undefined" ? null : window.localStorage));
  const [said, setSaid] = useState("");
  const [preview, setPreview] = useState(true);
  const [projects, setProjects] = useState<AnythingApp[] | null>(null);
  const [reading, setReading] = useState(false);

  const keep = (next: Page) => {
    setPage(next);
    writePage(window.localStorage, next);
  };

  /* Rendering is cheap but not free, and it only needs doing when the page does. */
  const html = useMemo(() => renderPage(page), [page]);
  const brief = useMemo(() => pageBrief(page), [page]);

  /* The account, read only when it is asked for: the builder works with no key,
     no network and no Anything account, and that has to stay true. */
  const readProjects = () => {
    setReading(true);
    setSaid("Asking Anything for your projects…");
    void loadAnythingApps({ limit: 12 }).then((result) => {
      setReading(false);
      if (!result.ok) {
        setSaid(`Anything could not be read: ${result.reason}`);
        return;
      }
      setProjects(result.apps);
      setSaid(`${result.apps.length} project${result.apps.length === 1 ? "" : "s"} read. Pick one and the page starts from its own parts.`);
    });
  };

  const copy = (what: "html" | "brief") => {
    const text = what === "html" ? html : brief;
    void navigator.clipboard?.writeText(text).then(
      () => setSaid(what === "html" ? `Copied ${html.length.toLocaleString("en-GB")} characters of HTML.` : "Copied the brief."),
      () => setSaid("The browser refused the clipboard — select the box and copy it yourself.")
    );
  };

  const download = () => {
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(page.name || "page").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "page"}.html`;
    link.click();
    URL.revokeObjectURL(url);
    setSaid("Downloaded. Open it from disk — it needs nothing from a server, including this one.");
  };

  return (
    <div className="builder">
      <div className="builder-parts">
        <div className="builder-projects">
          <div className="shelf-head">
            <span className="eyebrow">Start from a project</span>
            <button className="btn ghost small-btn" type="button" onClick={readProjects} disabled={reading}>
              {reading ? "Reading…" : projects ? "Read again" : "Read my projects"}
            </button>
          </div>
          {projects && projects.length === 0 && <p className="muted small">That account has no projects yet.</p>}
          {projects && projects.length > 0 && (
            <ul>
              {projects.map((project) => (
                <li key={project.id}>
                  <button
                    type="button"
                    className="builder-add"
                    title={`${project.modules.length} parts`}
                    onClick={() => {
                      const seeded = pageFromProject({ name: project.name, modules: project.modules });
                      keep(seeded.page);
                      setSaid(
                        `${project.name}: ${seeded.mapped} section${seeded.mapped === 1 ? "" : "s"} from ${project.modules.length} parts` +
                          (seeded.unmapped.length ? `; ${seeded.unmapped.length} part${seeded.unmapped.length === 1 ? "" : "s"} had no section (${seeded.unmapped.slice(0, 3).join(", " )}${seeded.unmapped.length > 3 ? "…" : ""}).` : ".")
                      );
                    }}
                  >
                    <strong>{project.name}</strong>
                    <span className="muted small">
                      {project.modules.length} part{project.modules.length === 1 ? "" : "s"}
                      {project.url ? " · published" : " · not published"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="muted small">
            A part becomes a section when its name is the section's name — Booking is the booking form, Prices is the price
            list — in the project's own order, opening first and small print last. Anything that names no section is counted
            and named, not dropped.
          </p>
        </div>

        <label className="builder-name">
          <span className="eyebrow">The page is called</span>
          <input value={page.name} onChange={(event) => keep(setName(page, event.target.value))} maxLength={70} />
        </label>

        <div className="builder-accents" role="group" aria-label="The accent colour">
          {ACCENTS.map((accent) => (
            <button
              key={accent.id}
              type="button"
              className={`builder-swatch${page.accent === accent.id ? " is-on" : ""}`}
              aria-pressed={page.accent === accent.id}
              title={accent.note}
              onClick={() => keep(setAccent(page, accent.id))}
            >
              <span className="builder-dot" style={{ background: accent.hex }} aria-hidden="true" />
              {accent.label}
            </button>
          ))}
        </div>

        <p className="muted small">{ACCENTS.find((accent) => accent.id === page.accent)?.note}</p>

        {GROUPS.map((group) => (
          <section className="builder-group" key={group}>
            <h3>{BLOCK_GROUP_LABEL[group]}</h3>
            <ul>
              {BLOCKS.filter((block) => block.group === group).map((block) => (
                <li key={block.id}>
                  <button
                    type="button"
                    className="builder-add"
                    title={block.blurb}
                    disabled={page.blocks.length >= PAGE_MAX}
                    onClick={() => {
                      const next = addBlock(page, block.id);
                      keep(next.page);
                      setSaid(next.added ? `Added: ${block.label.toLowerCase()}.` : `A page stops at ${PAGE_MAX} sections.`);
                    }}
                  >
                    <strong>+ {block.label}</strong>
                    <span className="muted small">{block.blurb}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="builder-order">
        <div className="shelf-head">
          <h2>
            {page.blocks.length} of {PAGE_MAX} sections
          </h2>
          <button className="btn ghost small-btn" type="button" onClick={() => keep({ ...DEFAULT_PAGE })}>
            Start again
          </button>
        </div>
        <p className="muted small">{describePage(page)}</p>

        {page.blocks.length === 0 ? (
          <p className="muted">Nothing in the page yet. Add a section from the left — the opening is the usual first one.</p>
        ) : (
          <ol className="builder-list">
            {page.blocks.map((id, index) => (
              <li key={`${id}-${index}`} className="builder-row">
                <span className="builder-index">{index + 1}</span>
                <div>
                  <strong>{blockInfo(id).label}</strong>
                  <p className="muted small">{blockInfo(id).blurb}</p>
                </div>
                <div className="builder-row-actions">
                  <button type="button" onClick={() => keep(moveBlock(page, index, -1))} disabled={index === 0} aria-label={`Move ${blockInfo(id).label} up`}>
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => keep(moveBlock(page, index, 1))}
                    disabled={index === page.blocks.length - 1}
                    aria-label={`Move ${blockInfo(id).label} down`}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => keep(removeBlock(page, index))}
                    aria-label={`Remove ${blockInfo(id).label}`}
                    className="builder-remove"
                  >
                    ×
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}

        <div className="row-actions">
          <button className="btn ghost small-btn" type="button" onClick={() => copy("html")}>
            Copy the HTML
          </button>
          <button className="btn ghost small-btn" type="button" onClick={() => copy("brief")}>
            Copy the brief
          </button>
          <button className="btn small-btn" type="button" onClick={download}>
            Download the page
          </button>
          {said && <span className="muted small">{said}</span>}
        </div>

        <details className="builder-brief">
          <summary className="muted small">The brief · {brief.length.toLocaleString("en-GB")} characters</summary>
          <p className="muted small">
            This is what to send to an agent, or paste into Anything's own builder: the same page, asked for as work, with the
            order and the two rules that a scaffold gets wrong first — nothing invented, and no fact written twice.
          </p>
          <textarea className="anything-brief-text" value={brief} readOnly rows={12} aria-label="The brief for this page" />
        </details>
      </div>

      <div className="builder-preview">
        {/* The caption is above the frame, not inside it and not over it: the
            picture is the thing being judged, and it should be whole. */}
        <div className="builder-preview-head">
          <div>
            <p className="eyebrow">The page as a document</p>
            <p className="muted small">
              {html.length.toLocaleString("en-GB")} characters, no scripts and no requests — the frame is sandboxed and this is
              exactly the file the buttons below give you.
            </p>
          </div>
          <button className="btn ghost small-btn" type="button" onClick={() => setPreview((on) => !on)}>
            {preview ? "Hide the page" : "Show the page"}
          </button>
        </div>
        {preview && (
          <iframe
            className="builder-frame"
            title={`A preview of the page "${page.name}"`}
            srcDoc={html}
            sandbox=""
            referrerPolicy="no-referrer"
          />
        )}
        <p className="muted small">
          A dashed box is a photograph that has not been taken yet, a bracket is a fact that has not been written down, and a
          dash in the numbers is a figure nobody has measured. All three are deliberate: a page that fills them in with
          something plausible is a page that lies.
        </p>
      </div>
    </div>
  );
}
