import { useEffect, useMemo, useState } from "react";
import { SEED_KEY } from "../todoLane";
import {
  workItemBrief,
  workOrderIssue,
  type WorkItem,
  type WorkPage,
  type Workbench,
  type WorkbenchProject,
} from "../workbench";
import { todoMarkdown, TODOS } from "../resources";

/**
 * The workbench: pick a project, see what is wrong with it, and open the file.
 *
 * Every other tab answers a question about *pages*. This one answers a question
 * about *a project*: of everything measured, what is mine to fix next, and where is
 * it written? It is deliberately the only tab whose first control is the project.
 *
 * The reading is a file — `public/workbench.json`, written by `npm run answers` —
 * so the tab shows one build's numbers, cannot disagree with the sweep, and works
 * with no network at all. The actions are the part that makes it a workbench rather
 * than a report: the work order copies as markdown, and the queue opens a prefilled
 * GitHub issue, because that is where the work is tracked.
 */

const REPO = "https://github.com/connorbdigital/DJKC";

const blob = (file: string) => `${REPO}/blob/main/${file}`;
const edit = (file: string) => `${REPO}/edit/main/${file}`;

const scoreTone = (score: number | null): string =>
  score === null ? "unk" : score >= 85 ? "good" : score >= 60 ? "ok" : "bad";

function Score({ label, value }: { label: string; value: number | null }) {
  return (
    <span className={`bench-score bench-${scoreTone(value)}`} title={`${label}: ${value ?? "not measured"}`}>
      <b>{value ?? "—"}</b>
      <i>{label}</i>
    </span>
  );
}

function PageRow({ page }: { page: WorkPage }) {
  const shell = page.shell;
  const noJs = shell ? shell.visibleWords + shell.noscriptWords : null;
  return (
    <li className="bench-page">
      <div className="bench-page-main">
        <a href={page.url} target="_blank" rel="noreferrer" className="bench-page-url">
          {page.url.replace(/^https?:\/\//, "")}
        </a>
        <div className="bench-scores">
          <Score label="AEO" value={page.aeo} />
          <Score label="GEO" value={page.geo} />
          <Score label="SEO" value={page.seo} />
        </div>
      </div>
      <div className="bench-page-meta">
        {shell ? (
          <span className={`bench-badge ${noJs !== null && noJs < 40 ? "bad" : "ok"}`} title={shell.verdict}>
            no JavaScript: {noJs} words
            {shell.payloadWords ? ` · ${shell.payloadWords} in the payload` : ""}
            {shell.framework ? ` · ${shell.framework}` : ""}
            {page.recovered ? ` · audited on the ${shell.source}` : ""}
          </span>
        ) : (
          <span className="bench-badge good">server-rendered</span>
        )}
        {page.owner.file ? (
          <a className="bench-file" href={blob(page.owner.file)} target="_blank" rel="noreferrer" title={page.owner.note}>
            {page.owner.file}
          </a>
        ) : (
          <span className="bench-file none" title={page.owner.note}>
            no file here
          </span>
        )}
        {page.private ? (
          <span className="bench-badge" title="noindex: measured, not queued">
            noindex
          </span>
        ) : (
          page.failed > 0 && <span className="bench-badge warn">{page.failed} failing</span>
        )}
      </div>
    </li>
  );
}

function QueueItem({ item, project, bench }: { item: WorkItem; project: WorkbenchProject; bench: Workbench }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyHere = async () => {
    try {
      await navigator.clipboard.writeText(workItemBrief(project, item, bench));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <li className={`bench-item${open ? " is-open" : ""}`}>
      <button type="button" className="bench-item-head" onClick={() => setOpen(!open)}>
        <span className={`bench-engine ${item.engine}`}>{item.engine}</span>
        <span className="bench-item-name">{item.name}</span>
        <span className="bench-item-count">
          {item.count} page{item.count === 1 ? "" : "s"}
        </span>
      </button>
      {open && (
        <div className="bench-item-body">
          <p className="bench-fix">{item.fix}</p>
          {item.files.length > 0 ? (
            <p className="bench-where">
              Written by{" "}
              {item.files.map((file) => (
                <a key={file.file} href={edit(file.file)} target="_blank" rel="noreferrer">
                  {file.file}
                </a>
              ))}
              . {project.pages[0]?.owner.note}
            </p>
          ) : (
            <p className="bench-where none">{project.pages[0]?.owner.note ?? "No file in this repository writes this page."}</p>
          )}
          <div className="bench-item-actions">
            <button
              type="button"
              onClick={() => {
                window.localStorage.setItem(SEED_KEY, workItemBrief(project, item, bench));
                setSent(true);
                window.location.hash = "draft";
              }}
              title="Hand this to the Agent tab, brief and all"
            >
              {sent ? "Sent to the Agent" : "Send to the Agent"}
            </button>
            <button type="button" onClick={copyHere}>
              {copied ? "Brief copied" : "Copy the brief"}
            </button>
          </div>
          <details className="bench-pages">
            <summary>{item.pages.length} page{item.pages.length === 1 ? "" : "s"}</summary>
            <ul>
              {item.pages.map((url) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noreferrer">
                    {url.replace(/^https?:\/\//, "")}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </div>
      )}
    </li>
  );
}

export function Workbench() {
  const [bench, setBench] = useState<Workbench | null>(null);
  const [said, setSaid] = useState("reading the sweep…");
  const [projectName, setProjectName] = useState<string | null>(null);
  const [copied, setCopied] = useState("");

  useEffect(() => {
    let live = true;
    fetch("/workbench.json")
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`))))
      .then((data: Workbench) => {
        if (!live) return;
        setBench(data);
        setProjectName((current) => current ?? data.projects[0]?.project ?? null);
        setSaid(data.line);
      })
      .catch((error: unknown) => {
        if (live) setSaid(`The workbench has not been built yet (${String(error)}). Run npm run answers.`);
      });
    return () => {
      live = false;
    };
  }, []);

  const project = useMemo(
    () => bench?.projects.find((entry) => entry.project === projectName) ?? bench?.projects[0] ?? null,
    [bench, projectName],
  );

  const copy = async (text: string, note: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(note);
      window.setTimeout(() => setCopied(""), 2500);
    } catch {
      setCopied("The clipboard refused; select the text instead.");
    }
  };

  if (!bench || !project) {
    return (
      <div className="bench">
        <header className="bench-head">
          <h2>The workbench</h2>
          <p className="bench-said">{said}</p>
        </header>
      </div>
    );
  }

  const issue = workOrderIssue(project, bench);
  const issueUrl = `${REPO}/issues/new?title=${encodeURIComponent(issue.title)}&body=${encodeURIComponent(issue.body)}`;
  /* The todo lane is filed by where the work lives, not by project name, so the
     count is the lane's own words rather than a guess at a match. */
  const openTodos = TODOS.length;

  return (
    <div className="bench">
      <header className="bench-head">
        <h2>The workbench</h2>
        <p className="bench-said">{said}</p>
        <p className="bench-when">
          Measured {bench.taken.slice(0, 10)} · <a className="bench-index" href="#tab=index">everything in the Studio →</a>
        </p>
      </header>

      <nav className="bench-projects" aria-label="Projects">
        {bench.projects.map((entry) => (
          <button
            key={entry.project}
            type="button"
            className={`bench-project${entry.project === project.project ? " is-on" : ""}`}
            onClick={() => setProjectName(entry.project)}
          >
            <b>{entry.project}</b>
            <span>
              {entry.pages.length} page{entry.pages.length === 1 ? "" : "s"} · {entry.queue.length} to fix
            </span>
            <em>
              {entry.average.aeo ?? "—"} / {entry.average.geo ?? "—"} / {entry.average.seo ?? "—"}
            </em>
          </button>
        ))}
      </nav>

      <section className="bench-summary">
        <p className="bench-line">{project.line}</p>
        <div className="bench-actions">
          <button type="button" onClick={() => copy(issue.body, "The work order is on your clipboard.")}>
            Copy the work order
          </button>
          <a href={issueUrl} target="_blank" rel="noreferrer">
            Open it as an issue
          </a>
          <button type="button" onClick={() => copy(todoMarkdown(), "The todo lane is on your clipboard.")}>
            Copy the todo lane ({openTodos} open)
          </button>
        </div>
        {copied && <p className="bench-copied">{copied}</p>}
      </section>

      <div className="bench-columns">
        <section className="bench-column">
          <h3>
            What to fix, worst first <span>{project.queue.length}</span>
          </h3>
          {project.queue.length ? (
            <ol className="bench-queue">
              {project.queue.map((item) => (
                <QueueItem key={item.id} item={item} project={project} bench={bench} />
              ))}
            </ol>
          ) : (
            <p className="bench-empty">Nothing is failing on this project's pages. The next move is more pages, not better ones.</p>
          )}
        </section>

        <section className="bench-column">
          <h3>
            Its pages <span>{project.pages.length}</span>
          </h3>
          <ul className="bench-pages-list">
            {project.pages.map((page) => (
              <PageRow key={page.url} page={page} />
            ))}
          </ul>
        </section>
      </div>

      <footer className="bench-foot">
        <p>
          The scores are the sweep's own, taken from the saved copies so no network is needed. A shell is measured on the text its
          payload carries, and the no-JavaScript word count is printed beside it — the difference between a page that reads badly
          and a page that cannot be read at all.
        </p>
      </footer>
    </div>
  );
}
