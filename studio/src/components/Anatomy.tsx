import { useCallback, useMemo, useState } from "react";
import { PageAnatomy3D } from "./PageAnatomy3D";
import { anatomyLines, anatomyOf, ANATOMY_COLOUR, ANATOMY_LABEL, type AnatomyBlock } from "../pageAnatomy";
import { DEFAULT_PAGE, renderPage } from "../builder";

/**
 * The Anatomy tab: a page standing in the room as the parts it is made of.
 *
 * The space used to hang a **plate** — a flat screenshot — and a screenshot can
 * only answer "what does it look like". You could not see that the header was a
 * thin band, that the sidebar was a third of the width, or that the hero was four
 * times the height of everything under it, because at poster size those are the
 * same grey smudge.
 *
 * So this reads the page instead: landmarks out of the markup, headings out of
 * them, cards out of the repeated children, and draws the result as boxes with
 * the page's own proportions. Three sources of a page, none of which needs the
 * network: the builder's own page (assembled here from the parts registry), a
 * file you drop in, and HTML you paste. The last two are how a real site gets
 * looked at from a machine that cannot reach it.
 */
const DEMO = renderPage(DEFAULT_PAGE);

export function Anatomy() {
  const [html, setHtml] = useState(DEMO);
  const [url, setUrl] = useState("https://studio.example/builder/demo");
  const [source, setSource] = useState("the builder's own page");
  const [picked, setPicked] = useState<AnatomyBlock | null>(null);
  const [paste, setPaste] = useState("");
  const [said, setSaid] = useState("");

  const anatomy = useMemo(() => anatomyOf(html, url), [html, url]);

  const load = useCallback(async (file: File) => {
    const text = await file.text();
    if (text.length > 4_000_000) {
      setSaid("That file is over 4 MB; the reading is meant for one page, not a whole site.");
      return;
    }
    setHtml(text);
    setUrl(`file:///${file.name}`);
    setSource(file.name);
    setPicked(null);
    setSaid(`Read ${file.name}.`);
  }, []);

  return (
    <section className="stack anatomy">
      <div>
        <p className="eyebrow">The parts, in three dimensions</p>
        <h2>A page you can walk around</h2>
        <p className="muted">
          Not a picture of a page — the page itself, read: the header as the thin band it is, the navigation as a strip,
          the hero as the slab under it, the sidebar standing beside the content, the form and the footer at the bottom.
          Drag to turn it, wheel to come closer, hover a block to name it. Nothing is fetched, so this works with no key
          and no network.
        </p>
        <div className="row-actions">
          <button
            className="btn ghost small-btn"
            type="button"
            onClick={() => {
              setHtml(DEMO);
              setUrl("https://studio.example/builder/demo");
              setSource("the builder's own page");
              setPicked(null);
              setSaid("Loaded the builder's page.");
            }}
          >
            The builder's page
          </button>
          <button
            className="btn ghost small-btn"
            type="button"
            onClick={() => {
              setHtml(`<!doctype html><html lang="en-GB"><head><title>Kaysie — a wedding DJ in Leeds</title>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"LocalBusiness","name":"Kaysie"}</script></head>
<body><header><a href="/">Kaysie</a><nav><a href="/prices">Prices</a><a href="/about">About</a><a href="/contact">Contact</a></nav></header>
<main><h1>A wedding DJ in Leeds</h1><p>Kaysie plays weddings across Yorkshire, from a short afternoon set to a full evening of up to eight hours, travel within 30 miles included, and a planning call two weeks before the day. Prices come from the site's own template, never from this component.</p>
<section class="grid"><h2>What is included</h2><ul><li class="card">Sound system</li><li class="card">Lighting</li><li class="card">Planning call</li><li class="card">Backup kit</li></ul></section>
<form><input name="date"><textarea name="notes"></textarea><button>Check the date</button></form></main>
<aside class="sidebar"><h2>Availability</h2><p>Open for Saturday 14 March 2026 and most of the summer. Call 0113 496 0123.</p></aside>
<footer><p>Kaysie — 14 Mill Lane, Leeds LS1 4AB</p></footer></body></html>`);
              setUrl("https://kaysie.example/");
              setSource("a local business homepage");
              setPicked(null);
              setSaid("Loaded a one-page site with every part on it.");
            }}
          >
            A page with every part
          </button>
          <label className="btn ghost small-btn">
            Open a saved page
            <input
              type="file"
              accept=".html,.htm,text/html"
              style={{ display: "none" }}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void load(file);
              }}
            />
          </label>
          <span className="muted small">{said}</span>
        </div>
      </div>

      <div className="anatomy-split">
        <div className="anatomy-stage-wrap">
          <PageAnatomy3D html={html} url={url} onPick={setPicked} />
          <p className="muted small">
            {source} · {anatomy.note}
          </p>
        </div>

        <div className="panel anatomy-panel">
          <h3>What is on the page</h3>
          <ol className="anatomy-list">
            {anatomy.blocks.map((block) => (
              <li key={block.id} className={picked?.id === block.id ? "is-picked" : undefined}>
                <span className="anatomy-dot" style={{ background: ANATOMY_COLOUR[block.kind] }} />
                <div>
                  <strong>{ANATOMY_LABEL[block.kind]}</strong>
                  <span className="muted small"> · {block.label}</span>
                  <p className="muted small">{block.detail}</p>
                  <p className="muted small">read from {block.tag}</p>
                </div>
              </li>
            ))}
          </ol>
          {picked && (
            <div className="anatomy-picked">
              <h4>
                {ANATOMY_LABEL[picked.kind]} — {picked.label}
              </h4>
              <p className="muted small">{picked.detail}</p>
              {picked.headings.length > 0 && (
                <p className="muted small">
                  Headings: {picked.headings.slice(0, 4).join(" · ")}
                  {picked.headings.length > 4 ? ` …and ${picked.headings.length - 4} more` : ""}
                </p>
              )}
              <p className="muted small">Read from {picked.tag}</p>
            </div>
          )}

          <h3>Or paste one</h3>
          <p className="muted small">
            View source in a browser, copy the whole document, paste it here. It is read in this tab and never sent
            anywhere.
          </p>
          <textarea
            className="anatomy-paste"
            value={paste}
            onChange={(event) => setPaste(event.target.value)}
            placeholder="<!doctype html> …"
            spellCheck={false}
          />
          <div className="row-actions">
            <button
              className="btn"
              type="button"
              disabled={paste.trim().length < 30}
              onClick={() => {
                setHtml(paste);
                setUrl("https://pasted.example/");
                setSource("a page you pasted");
                setPicked(null);
                setSaid(`Read ${anatomyLines(anatomyOf(paste)).length} blocks from it.`);
              }}
            >
              Read this page
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Anatomy;
