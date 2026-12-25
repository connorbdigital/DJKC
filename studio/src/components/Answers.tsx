import { useEffect, useMemo, useState } from "react";
import { proxyFetch } from "../pageAudit";
import { answerAudit, ANSWER_OPTIONS, ENGINE_LABEL, type Engine } from "../aeoGeo";
import { DEFAULT_PAGE, renderPage } from "../builder";
import { todosFromAnswer } from "../answerTodos";
import { rewriteAsMarkdown, rewriteOpening } from "../answerRewrite";
import { freshTodos, describeTodos, todosAsMarkdown } from "../auditTodos";
import { diffAsMarkdown } from "../auditDiff";
import type { AnswerSweep } from "../answerSweep";
import { SEO_BLIND, seoOf, type SeoLane } from "../seoParity";
import type { AuditDiff } from "../auditDiff";
import {
  PLATFORM_SITES,
  planAsMarkdown,
  planFor,
  platformLine,
  siteById,
  snapshotName,
  tabHashFor,
  type PlatformId,
} from "../answerPlatform";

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

/** The search-engine reading of the same page, in the same shape as the two above. */
const searchOf = (url: string, html: string) => seoOf(url, html);

export function Answers() {
  const [html, setHtml] = useState(DEMO);
  const [url, setUrl] = useState("https://studio.example/builder/demo");
  const [llms, setLlms] = useState<string | null>(null);
  const [llmsGiven, setLlmsGiven] = useState(false);
  const [paste, setPaste] = useState("");
  const [llmsPaste, setLlmsPaste] = useState("");
  const [engine, setEngine] = useState<Engine | "all">("all");
  const [said, setSaid] = useState("");
  const [siteId, setSiteId] = useState<PlatformId | null>(null);
  const [manifest, setManifest] = useState<{ taken?: string; sites?: Record<string, { pages: { url: string; file: string; bytes: number }[] }> } | null>(null);
  const [reading, setReading] = useState("");
  const [sweep, setSweep] = useState<{ sweep: AnswerSweep; diff?: AuditDiff | null } | null>(null);
  const [sweepSaid, setSweepSaid] = useState("not read yet");
  const [seo, setSeo] = useState<SeoLane | null>(null);
  const [seoSaid, setSeoSaid] = useState("not read yet");
  const [lane, setLane] = useState<string[]>([]);

  /* The saved copies of the three real sites, if the Snapshots workflow has run.
     A manifest that is not there is a platform that says so, not one that pretends
     the sites are fine. */
  useEffect(() => {
    let live = true;
    fetch("/snapshots/manifest.json")
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => {
        if (live && body && typeof body === "object") setManifest(body as typeof manifest);
      })
      .catch(() => {
        /* no saved copies: the tab offers the live read and the paste instead */
      });
    const hash = typeof window === "undefined" ? "" : window.location.hash;
    const named = /site=([a-z]+)/.exec(hash)?.[1];
    if (named && siteById(named)) setSiteId(named as PlatformId);
    return () => {
      live = false;
    };
  }, []);

  /* The ranking of the pages this repository builds. It is written by
     `npm run answers` after a build; before that, it is not there and the panel
     says so rather than showing an empty table that looks like good news. */
  useEffect(() => {
    let live = true;
    fetch("/answers.json")
      .then((response) => (response.ok ? response.json() : null))
      .then((body: { sweep?: AnswerSweep; diff?: AuditDiff | null } | null) => {
        if (!live) return;
        if (!body?.sweep || !Array.isArray(body.sweep.pages)) {
          setSweepSaid("no ranking yet — `npm run build` writes it (or `npm run answers`)");
          return;
        }
        setSweep({ sweep: body.sweep, diff: body.diff ?? null });
        setSweepSaid(body.sweep.line);
      })
      .catch(() => {
        if (live) setSweepSaid("no ranking yet — `npm run build` writes it");
      });
    return () => {
      live = false;
    };
  }, []);

  /* The search-engine lane, over exactly the pages the answer lane read. Written
     by the same `npm run answers`, so the three readers are one run and not three
     opinions of three runs. */
  useEffect(() => {
    let live = true;
    fetch("/seo.json")
      .then((response) => (response.ok ? response.json() : null))
      .then((body: SeoLane | null) => {
        if (!live) return;
        if (!body || !Array.isArray(body.pages)) {
          setSeoSaid("no search sweep yet — `npm run answers` writes it");
          return;
        }
        setSeo(body);
        setSeoSaid(body.line);
      })
      .catch(() => {
        if (live) setSeoSaid("no search sweep yet — `npm run answers` writes it");
      });
    return () => {
      live = false;
    };
  }, []);

  const copy = (text: string, done: string) => {
    void navigator.clipboard?.writeText(text).then(
      () => setSaid(done),
      () => setSaid("The browser refused the clipboard.")
    );
  };

  const report = useMemo(() => answerAudit({ url, html, llms: llmsGiven ? llms : undefined }), [html, url, llms, llmsGiven]);
  const rewritten = useMemo(() => rewriteOpening(report), [report]);
  const shown = report.checks.filter((check) => engine === "all" || check.engine === engine);
  /* The third reader. Same page, same run, the engine the shop's own audit page
     uses — so the number here and the number there cannot disagree. */
  const search = useMemo(() => searchOf(url, html), [url, html]);

  /** The saved copy, straight off this deployment: no network to the site at all. */
  const readSaved = async (url: string, file: string) => {
    setReading(`reading the saved copy of ${url}…`);
    try {
      const response = await fetch(`/snapshots/${file}`);
      if (!response.ok) throw new Error(String(response.status));
      const html = await response.text();
      setHtml(html);
      setUrl(url);
      setLlmsGiven(false);
      setSaid(`This is the saved copy of ${url} — as it was when the Snapshots workflow last ran.`);
      setReading("");
    } catch {
      setReading("");
      setSaid("That saved copy is not there. Run the Snapshots workflow, or paste the page.");
    }
  };

  /** The live page, through this deployment's proxy. Works where there is one. */
  const readLive = async (url: string) => {
    setReading(`reading ${url} live…`);
    const answer = await proxyFetch(`/api/site?raw=${encodeURIComponent(url)}`);
    setReading("");
    if (!answer.ok) {
      setSaid(`That page could not be read (${answer.status || "no answer"}). On a laptop with no deployment there is no proxy — use a saved copy, or paste the page.`);
      return;
    }
    setHtml(answer.text);
    setUrl(url);
    setLlmsGiven(false);
    setSaid(`Read ${url} live, through this deployment's proxy.`);
  };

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

      <div className="panel platform">
        <div className="shelf-head">
          <h3>The three sites this is for</h3>
          <span className="pill">{platformLine(PLATFORM_SITES.map((site) => ({ site, score: null })))}</span>
        </div>
        <p className="muted small">
          The Studio is a tool; these are the properties that have to be answered for. Pick one and the whole tab
          becomes its workspace: the pages that decide the answers, the reading for each, the rewrite, and the order to
          fix them in. A saved copy is read from this deployment; a live read needs the proxy; a paste needs nothing.
        </p>
        <ul className="platform-cards">
          {PLATFORM_SITES.map((site) => {
            const pages = manifest?.sites?.[site.id]?.pages ?? [];
            const active = siteId === site.id;
            return (
              <li key={site.id} className={active ? "is-on" : undefined}>
                <div className="shelf-head">
                  <strong>{site.label}</strong>
                  <span className="pill">{pages.length ? `${pages.length} saved` : "no saved copy"}</span>
                </div>
                <a href={site.url} target="_blank" rel="noopener noreferrer" className="muted small">
                  {site.url.replace(/^https?:\/\//, "")}
                </a>
                <p className="muted small">{site.soWhat}</p>
                <div className="row-actions">
                  <button className={`btn ghost small-btn ${active ? "is-on" : ""}`} type="button" onClick={() => setSiteId(active ? null : site.id)}>
                    {active ? "Close the workspace" : "Open the workspace"}
                  </button>
                  <a className="btn ghost small-btn" href={tabHashFor(site.id)}>
                    Link to it
                  </a>
                  {site.id === "ecommerce" && (
                    <a className="btn ghost small-btn" href="#tab=supplier">
                      Supplier terms
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="muted small">
          Saved copies: {manifest?.taken ? `taken ${manifest.taken.slice(0, 10)}` : "none yet — run the Snapshots workflow"}. The
          copies live in <code>studio/public/snapshots/</code>, one folder per site, committed, so a reading can be
          reviewed in a diff.
        </p>
      </div>

      {siteId && siteById(siteId) && (
        <div className="panel platform-work">
          <div className="shelf-head">
            <h3>{siteById(siteId)!.label}</h3>
            <span className="pill">{reading || "pick a page to read"}</span>
          </div>
          <p className="muted small">{siteById(siteId)!.line}</p>
          {siteId === "ecommerce" && (
            <p className="muted small">
              This shop's answers are constrained before they are written: Aosom is the supplier, and their terms rule out
              Amazon and rule in an independent webshop. The four commitments and the ten things the site has to have are
              on the{" "}
              <a href="#tab=supplier">Supplier tab</a>.
            </p>
          )}
          <ul className="platform-pages">
            {siteById(siteId)!.pages.map((page) => {
              const saved = manifest?.sites?.[siteId]?.pages.find((entry) => entry.url === page.url);
              const current = url === page.url;
              return (
                <li key={page.url} className={current ? "is-on" : undefined}>
                  <div>
                    <strong>{page.label}</strong>
                    <p className="muted small">
                      {page.url.replace(/^https?:\/\//, "")} — {page.why}
                    </p>
                  </div>
                  <div className="row-actions">
                    <button
                      className="btn ghost small-btn"
                      type="button"
                      onClick={() => void readSaved(page.url, saved?.file ?? `${siteById(siteId)!.snapshotDir}/${snapshotName(page.url)}`)}
                    >
                      Saved copy{saved ? "" : "?"}
                    </button>
                    <button className="btn ghost small-btn" type="button" onClick={() => void readLive(page.url)}>
                      Read live
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="muted small">
            Or read any page of this site: <code>{siteById(siteId)!.url}</code> — paste it below, and the reading is the
            same one.
          </p>
        </div>
      )}

      {siteId && siteById(siteId) && (
        <div className="panel">
          <div className="shelf-head">
            <h3>The plan for {siteById(siteId)!.label}</h3>
            <span className="pill">
              {planFor(report, siteById(siteId)!).length} step{planFor(report, siteById(siteId)!).length === 1 ? "" : "s"}
            </span>
          </div>
          <p className="muted small">
            Order, not opinion: the checks that block the others first, then the answer engine, then the facts. Copy it
            as a brief, or hand it to the todo lane below.
          </p>
          <ol className="platform-plan">
            {planFor(report, siteById(siteId)!).map((step) => (
              <li key={`${step.order}-${step.title}`}>
                <strong>{step.title}</strong>{" "}
                <span className={`pill ${step.state === "now" ? "is-warn" : ""}`}>
                  {step.effort} · {step.state === "now" ? "blocking" : step.engine.toUpperCase()}
                </span>
                <p className="muted small">{step.why}</p>
              </li>
            ))}
          </ol>
          <div className="row-actions">
            <button
              className="btn"
              type="button"
              onClick={() =>
                copy(
                  planAsMarkdown(planFor(report, siteById(siteId)!), siteById(siteId)!, report),
                  "Copied the plan as a brief, with the site's address and the pages it was read from."
                )
              }
            >
              Copy the plan as a brief
            </button>
          </div>
        </div>
      )}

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
        <div className={`panel answer-score ${search.score !== null && search.score >= 60 ? "is-good" : ""}`}>
          <span className="eyebrow">Search</span>
          <strong>{search.score ?? "—"}%</strong>
          <span className="muted small">
            {search.failed} search checks failing · same engine as the shop's audit page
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

      <div className="panel">
        <div className="shelf-head">
          <h3>The same page, for a search engine</h3>
          <span className={`pill ${search.failed ? "is-warn" : ""}`}>
            {search.failed ? `${search.failed} failing` : "nothing failing"}
          </span>
        </div>
        <p className="muted small">
          Everything the answer engines need, the search engine needs too — a title, a canonical, a heading that names the
          thing, text rather than a picture of text. What differs is what each one does with it, so the checks are the
          search engine's own, run by the engine behind the shop's <code>/audit.html</code>: one verdict, two places.
        </p>
        <ul className="answer-checks">
          {search.report.checks
            .filter((check) => check.group === "seo")
            .map((check) => (
              <li key={check.id} className={`answer-check is-${check.verdict}`}>
                <span className="mark">{MARK[check.verdict]}</span>
                <div>
                  <strong>{check.name}</strong>
                  <p className="muted small">{check.evidence}</p>
                  {check.verdict !== "pass" && <p className="small">{check.fix}</p>}
                </div>
              </li>
            ))}
        </ul>
        <details className="answer-blind">
          <summary>What a search engine cannot see from the page either</summary>
          <ul>
            {SEO_BLIND.map((entry) => (
              <li key={entry.what}>
                <strong>{entry.what}</strong> — {entry.where}.
              </li>
            ))}
          </ul>
        </details>
      </div>

      <div className="panel">
        <div className="shelf-head">
          <h3>The same pages, ranked for search</h3>
          <span className="pill">{seoSaid}</span>
        </div>
        {seo ? (
          <>
            <table className="answer-facts answer-sweep">
              <thead>
                <tr>
                  <th>Page</th>
                  <th>SEO</th>
                  <th>First thing wrong</th>
                </tr>
              </thead>
              <tbody>
                {seo.ranked.slice(0, 25).map((page) => (
                  <tr key={page.url}>
                    <td>{page.url.replace(/^https?:\/\/[^/]+/, "") || "/"}</td>
                    <td className={page.score !== null && page.score < 60 ? "is-bad" : undefined}>{page.score ?? "—"}%</td>
                    <td className="muted small">{page.worst}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="muted small">
              Worst first, the same order and the same pages as the AEO and GEO ranking above. A check that fails on every
              page is a template's habit — the fix belongs in the template, not in seventy pages:
            </p>
            <ul className="answer-common">
              {seo.common.slice(0, 6).map((entry) => (
                <li key={entry.id}>
                  <strong>{entry.name}</strong> — {entry.count} pages
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="muted small">{seoSaid}</p>
        )}
      </div>

      <div className="panel">
        <div className="shelf-head">
          <h3>Every page this repository builds</h3>
          <span className="pill">{sweepSaid}</span>
        </div>
        {sweep ? (
          <>
            <table className="answer-facts answer-sweep">
              <thead>
                <tr>
                  <th>Page</th>
                  <th>AEO</th>
                  <th>GEO</th>
                  <th>First thing wrong</th>
                </tr>
              </thead>
              <tbody>
                {sweep.sweep.ranked.slice(0, 25).map((page) => (
                  <tr key={page.url}>
                    <td>{page.url.replace(/^https?:\/\/[^/]+/, "") || "/"}</td>
                    <td className={page.aeo !== null && page.aeo < 50 ? "is-bad" : undefined}>{page.aeo ?? "—"}%</td>
                    <td className={page.geo !== null && page.geo < 50 ? "is-bad" : undefined}>{page.geo ?? "—"}%</td>
                    <td className="muted small">{page.worst}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="muted small">
              {sweep.sweep.ranked.length > 25 ? `The worst 25 of ${sweep.sweep.ranked.length}. ` : ""}
              Worst first. The ranking is written by <code>npm run answers</code> from the built pages, so it is the
              same reading as the one above, applied seventy-odd times.
            </p>
            {sweep.sweep.common.length > 0 && (
              <p className="muted small">
                Failed most often: {sweep.sweep.common.slice(0, 5).map((entry) => `${entry.name} (${entry.count})`).join(" · ")}
              </p>
            )}
            {sweep.diff && (
              <pre className="answer-diff">{diffAsMarkdown(sweep.diff, "Since the last sweep")}</pre>
            )}
          </>
        ) : (
          <p className="muted small">{sweepSaid}</p>
        )}
      </div>

      <div className="panel">
        <h3>The opening paragraph, rewritten from the page's own facts</h3>
        <p className="muted small">{rewritten.note}</p>
        <blockquote className="answer-rewrite">{rewritten.paragraph}</blockquote>
        <div className="row-actions">
          <button className="btn ghost small-btn" type="button" onClick={() => copy(rewritten.paragraph, "Copied the paragraph.")}>
            Copy the paragraph
          </button>
          <button
            className="btn ghost small-btn"
            type="button"
            onClick={() => copy(rewriteAsMarkdown(rewritten, report.title || url), "Copied it with the facts it used and what is still to write.")}
          >
            Copy it with its working
          </button>
          {rewritten.missing.length > 0 && <span className="muted small">{rewritten.missing.length} gaps marked</span>}
        </div>

        <h3>Or hand the findings to the todo lane</h3>
        <p className="muted small">
          Every failure as a registry-shaped todo, with the check's own fix as the reason and the blocking ones first —
          the same emitter the site audit uses, so the two lists cannot disagree.
        </p>
        <div className="row-actions">
          <button
            className="btn"
            type="button"
            onClick={() => {
              const todos = todosFromAnswer(report, "this-page");
              const { fresh, known } = freshTodos(lane, todos);
              setLane([...lane, ...fresh.map((todo) => todo.id)]);
              copy(todosAsMarkdown(fresh, `${report.title || url} — AEO and GEO`), `${describeTodos(fresh, known)} Copied as Markdown.`);
            }}
          >
            Copy as todos
          </button>
          <span className="muted small">{report.checks.filter((check) => check.verdict === "fail").length} failures</span>
        </div>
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
