import { useMemo, useState } from "react";
import { answerAudit, ANSWER_OPTIONS, ENGINE_LABEL, type Engine } from "../aeoGeo";
import { DEFAULT_PAGE, renderPage } from "../builder";

/**
 * The AEO and GEO bench: the two engines that quote, and what they can see.
 *
 * The SEO tab asks whether a page is well formed for a search engine. This asks
 * the harder question — **if somebody asked a model this page's question, what
 * would it be able to quote, and would it be right?** — and it does it with
 * nothing but the HTML, which is why it works here: no key, no egress, no Vercel
 * deployment, no scraping somebody's search results.
 *
 * It also says, in the tab, what it could become. The options below are the
 * proposals, written as data (`ANSWER_OPTIONS`) so the page and this conversation
 * cannot drift apart.
 */
const DEMO = renderPage(DEFAULT_PAGE);

const MARK: Record<string, string> = { pass: "✓", fail: "✗", unknown: "?" };

export function Answers() {
  const [html, setHtml] = useState(DEMO);
  const [url, setUrl] = useState("https://studio.example/builder/demo");
  const [llms, setLlms] = useState<string | null>(null);
  const [llmsGiven, setLlmsGiven] = useState(false);
  const [paste, setPaste] = useState("");
  const [llmsPaste, setLlmsPaste] = useState("");
  const [engine, setEngine] = useState<Engine | "all">("all");
  const [said, setSaid] = useState("");

  const report = useMemo(() => answerAudit({ url, html, llms: llmsGiven ? llms : undefined }), [html, url, llms, llmsGiven]);
  const shown = report.checks.filter((check) => engine === "all" || check.engine === engine);

  const load = async (file: File) => {
    const text = await file.text();
    setHtml(text);
    setUrl(`file:///${file.name}`);
    setSaid(`Read ${file.name}.`);
  };

  return (
    <section className="stack">
      <div>
        <p className="eyebrow">Answer engines and generative engines</p>
        <h2>What a model could quote, and would it be right</h2>
        <p className="muted">
          Two readers, scored apart. <strong>AEO</strong> wants a question, an answer, and the answer before the pitch —
          question-shaped headings, a definition, passages short enough to lift. <strong>GEO</strong> wants checkable
          facts: a price with a currency, a date, an address, a unit, somebody accountable, and a source for every claim
          that is not yours. Every finding carries the sentence it came from, so this is a page to argue with rather than
          a number to believe.
        </p>
        <div className="row-actions">
          <button
            className="btn ghost small-btn"
            type="button"
            onClick={() => {
              setHtml(DEMO);
              setUrl("https://studio.example/builder/demo");
              setLlmsGiven(false);
              setSaid("Loaded the builder's page.");
            }}
          >
            The builder's page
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

      <div className="answer-scores">
        <div className={`panel answer-score ${report.answers.aeo.score !== null && report.answers.aeo.score >= 60 ? "is-good" : ""}`}>
          <span className="eyebrow">{ENGINE_LABEL.aeo}</span>
          <strong>{report.answers.aeo.score ?? "—"}%</strong>
          <span className="muted small">
            {report.answers.aeo.pass} pass · {report.answers.aeo.fail} fail · {report.answers.aeo.unknown} unknown
          </span>
        </div>
        <div className={`panel answer-score ${report.answers.geo.score !== null && report.answers.geo.score >= 60 ? "is-good" : ""}`}>
          <span className="eyebrow">{ENGINE_LABEL.geo}</span>
          <strong>{report.answers.geo.score ?? "—"}%</strong>
          <span className="muted small">
            {report.answers.geo.pass} pass · {report.answers.geo.fail} fail · {report.answers.geo.unknown} unknown
          </span>
        </div>
        <div className="panel answer-score">
          <span className="eyebrow">What it found</span>
          <strong>
            {report.facts.length} fact{report.facts.length === 1 ? "" : "s"}
          </strong>
          <span className="muted small">
            {report.questions.length} question{report.questions.length === 1 ? "" : "s"} · {report.best.length} quotable
            passages
          </span>
        </div>
      </div>

      <div className="panel">
        <h3>{report.title || "The page"}</h3>
        <p className="muted">{report.verdict}</p>
      </div>

      <div className="panel">
        <div className="shelf-head">
          <h3>{report.checks.length} checks</h3>
          <div className="row-actions">
            <button className={`btn ghost small-btn ${engine === "all" ? "is-on" : ""}`} type="button" onClick={() => setEngine("all")}>
              Both
            </button>
            <button className={`btn ghost small-btn ${engine === "aeo" ? "is-on" : ""}`} type="button" onClick={() => setEngine("aeo")}>
              AEO
            </button>
            <button className={`btn ghost small-btn ${engine === "geo" ? "is-on" : ""}`} type="button" onClick={() => setEngine("geo")}>
              GEO
            </button>
          </div>
        </div>
        <ul className="answer-checks">
          {shown.map((check) => (
            <li key={check.id} className={`answer-check is-${check.verdict}`}>
              <span className="mark">{MARK[check.verdict]}</span>
              <div>
                <strong>{check.name}</strong> <span className="muted small">· {ENGINE_LABEL[check.engine]}</span>
                <p className="muted small">{check.evidence}</p>
                {check.verdict !== "pass" && <p className="small">{check.fix}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="answer-split">
        <div className="panel">
          <h3>The passages worth quoting</h3>
          {report.best.length === 0 ? (
            <p className="muted small">Nothing on this page can be lifted whole: every paragraph is too short, too long, or starts with “it”.</p>
          ) : (
            <ul className="answer-passages">
              {report.best.map((passage) => (
                <li key={passage.text.slice(0, 40)}>
                  <p>{passage.text}</p>
                  <span className="muted small">{passage.words} words</span>
                </li>
              ))}
            </ul>
          )}
          <h3>Passages that cannot be lifted</h3>
          <ul className="muted small">
            {report.passages
              .filter((passage) => !passage.quotable)
              .slice(0, 6)
              .map((passage) => (
                <li key={passage.text.slice(0, 40)}>
                  “{passage.text.slice(0, 70)}…” — {passage.because}
                </li>
              ))}
          </ul>
        </div>

        <div className="panel">
          <h3>The facts it can check</h3>
          {report.facts.length === 0 ? (
            <p className="muted small">No price, date, phone number, address or measured quantity anywhere in the text.</p>
          ) : (
            <table className="answer-facts">
              <thead>
                <tr>
                  <th>Kind</th>
                  <th>Value</th>
                  <th>Where</th>
                </tr>
              </thead>
              <tbody>
                {report.facts.slice(0, 30).map((fact) => (
                  <tr key={`${fact.kind}-${fact.value}`}>
                    <td>{fact.kind}</td>
                    <td>{fact.value}</td>
                    <td className="muted small">{fact.where}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <h3>Questions the page answers</h3>
          {report.questions.length === 0 ? (
            <p className="muted small">No heading is phrased as a question, so there is nothing for an answer engine to match.</p>
          ) : (
            <ul>
              {report.questions.map((question) => (
                <li key={question.text}>
                  <strong>{question.text}</strong>
                  <span className={`pill ${question.tight ? "" : "is-warn"}`}>{question.words} words</span>
                  <p className="muted small">{question.answer.slice(0, 140)}…</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="panel">
        <h3>The page, or something you paste</h3>
        <p className="muted small">
          Everything here is read in this tab. Nothing is sent anywhere, which is why it works on a laptop with no key.
        </p>
        <textarea className="anatomy-paste" value={paste} onChange={(event) => setPaste(event.target.value)} placeholder="<!doctype html> …" spellCheck={false} />
        <div className="row-actions">
          <button
            className="btn"
            type="button"
            disabled={paste.trim().length < 30}
            onClick={() => {
              setHtml(paste);
              setUrl("https://pasted.example/");
              setLlmsGiven(false);
              setSaid("Read the page you pasted.");
            }}
          >
            Read this page
          </button>
        </div>

        <h3>Its llms.txt</h3>
        <p className="muted small">
          The file a generative engine reads first, if the site publishes one. Paste it and the check stops saying
          “unknown”.
        </p>
        <textarea className="anatomy-paste anatomy-paste-short" value={llmsPaste} onChange={(event) => setLlmsPaste(event.target.value)} placeholder="# Your business …" spellCheck={false} />
        <div className="row-actions">
          <button
            className="btn ghost small-btn"
            type="button"
            disabled={llmsPaste.trim().length < 10}
            onClick={() => {
              setLlms(llmsPaste);
              setLlmsGiven(true);
              setSaid("Read llms.txt.");
            }}
          >
            Use this llms.txt
          </button>
          <button
            className="btn ghost small-btn"
            type="button"
            onClick={() => {
              setLlms(null);
              setLlmsGiven(true);
              setSaid("Marked as not published.");
            }}
          >
            There is none
          </button>
        </div>
      </div>

      <div className="panel">
        <h3>What we could do with this next</h3>
        <p className="muted small">
          Written as data in <code>src/aeoGeo.ts</code>, so this list and the plan cannot drift apart. “Here” means it
          can be built in this container, with no key and no egress.
        </p>
        <ul className="answer-options">
          {ANSWER_OPTIONS.map((option) => (
            <li key={option.id}>
              <strong>{option.title}</strong>{" "}
              <span className={`pill ${option.here ? "" : "is-warn"}`}>
                {option.effort} · {option.here ? "can be built here" : "needs a key"}
              </span>
              <p className="muted small">{option.what}</p>
              <p className="muted small">Needs: {option.needs}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default Answers;
