import { useCallback, useEffect, useState } from "react";
import { loadAnythingList, loadAnythingProject, sendBrief, type AnythingApp } from "../anythingClient";
import { APEX_AUDIT_BRIEF } from "../anythingAudit";
import { briefForProject } from "../briefFor";
import { scan, scanLine } from "../anythingScan";
import { accountCategories, categoryOrder } from "../anythingCategories";
import { describeHidden, hiddenLabel, triageProjects } from "../anythingProjects";
import { CATEGORIES, categoryInfo } from "../features";
import type { AnythingMe, AnythingProject } from "../anything";

/**
 * What the account is made of, on the library's own shelves.
 *
 * The build reads every module name in every project; this groups them by the
 * seven shelves the feature library already uses. It is a reading of names, not
 * of code — the Anything API gives an inventory, not a repository — and the
 * block says so rather than dressing the guess up as a measurement.
 */
function ShelfReading() {
  if (!scan.ok || !scan.apps.length) return null;
  const reading = accountCategories(scan.apps);
  const ranked = categoryOrder
    .map((id) => ({ id, count: reading.counts[id] }))
    .sort((a, b) => b.count - a.count);
  const busiest = ranked[0];
  if (!busiest || busiest.count === 0) return null;
  return (
    <div className="anything-shelves">
      <p className="eyebrow">What can go in the categories</p>
      <p className="muted small">
        {reading.total.toLocaleString("en-GB")} parts across {scan.apps.length} projects, read at build time and grouped by
        the shelf each would go on here. {busiest.count.toLocaleString("en-GB")} of them are{" "}
        <strong>{categoryInfo(busiest.id)?.label ?? busiest.id}</strong>. A reading of names, not of code: the Anything API
        gives an inventory, not a repository.
      </p>
      <ul className="chip-row">
        {categoryOrder.map((id) => (
          <li key={id} className="chip">
            {categoryInfo(id)?.label ?? id} · <strong>{reading.counts[id]}</strong>
          </li>
        ))}
        {reading.uncategorised > 0 && (
          <li className="chip" title="Page copy by default — nothing in the name pointed anywhere else">
            Reads as page copy · <strong>{reading.uncategorised}</strong>
          </li>
        )}
      </ul>
      <p className="muted small">
        Shelves in the library: {CATEGORIES.map((category) => category.label).join(" · ")}.
      </p>
    </div>
  );
}


/**
 * The one place this Studio changes anything on Anything.
 *
 * Read-only was the right default and stays the default: nothing is sent until
 * somebody presses a second button that says what it does. The brief is visible
 * and editable first, because a prompt that starts a build should be read before
 * it is sent — and what comes back is a revision id, so the change can be watched
 * where it happens rather than guessed at from here.
 */
function SendBrief({ project, app, credits }: { project: AnythingProject; app: AnythingApp; credits: number | null }) {
  /* The brief is written for this project out of its own inventory: the fixed
     audit is right for exactly one project and stays the fallback for a project
     whose parts could not be read. */
  const written = briefForProject({ name: project.name, modules: app.modules, ...(app.url ? { url: app.url } : {}), platform: app.platform });
  const [draft, setDraft] = useState(written.ok ? written.brief.prompt : APEX_AUDIT_BRIEF.prompt);
  const [step, setStep] = useState<"idle" | "confirm" | "sending">("idle");
  const [result, setResult] = useState<{ kind: "sent"; revisionId: string } | { kind: "failed"; reason: string } | null>(null);

  const send = () => {
    setStep("sending");
    setResult(null);
    void sendBrief(project.id, draft).then((answer) => {
      setStep("idle");
      setResult(answer.ok ? { kind: "sent", revisionId: answer.sent.revisionId } : { kind: "failed", reason: answer.reason });
    });
  };

  return (
    <div className="anything-brief">
      <details>
        <summary className="muted small">
          {written.ok ? (
            <>
              The brief, written from this project: {written.brief.headline}, {written.brief.prompt.length.toLocaleString("en-GB")}{" "}
              characters
            </>
          ) : (
            <>The fallback brief: the sitebuildup.co.uk audit, {APEX_AUDIT_BRIEF.prompt.length.toLocaleString("en-GB")} characters</>
          )}
        </summary>
        <p className="muted small">
          {written.ok ? (
            <>
              Every part named in it was read from this project a moment ago, and the shelves it has nothing on are the ones the{" "}
              <strong>Atlas</strong> and the library already use. Edit it here if you want to send something else — only what is in this
              box is sent.
            </>
          ) : (
            <>
              {written.reason} The fixed audit comes from {APEX_AUDIT_BRIEF.source}; edit it here if you want to send something else —
              only what is in this box is sent.
            </>
          )}
        </p>
        <textarea
          className="anything-brief-text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          rows={10}
          aria-label="The brief that will be sent to Anything"
        />
      </details>

      {step === "idle" && (
        <button className="btn ghost small-btn" type="button" onClick={() => setStep("confirm")}>
          Send this brief to {project.name}
        </button>
      )}
      {step === "confirm" && (
        <span className="anything-brief-confirm">
          <span className="muted small">
            This starts a revision in the project and spends credits — {credits === null ? "your balance could not be read" : `${credits.toLocaleString("en-GB")} left`}.
            Anything builds it from there; you can stop it in the builder.
          </span>
          <button className="btn ghost small-btn" type="button" onClick={send}>
            Send it
          </button>
          <button className="btn ghost small-btn" type="button" onClick={() => setStep("idle")}>
            Cancel
          </button>
        </span>
      )}
      {step === "sending" && <span className="muted small">Sending the brief…</span>}
      {result?.kind === "sent" && (
        <p className="muted small">
          Sent. Revision <code>{result.revisionId}</code> is building on anything.com — the project page shows the files as they change.
        </p>
      )}
      {result?.kind === "failed" && <p className="muted small">Not sent: {result.reason}</p>}
    </div>
  );
}

type State =
  | { kind: "loading" }
  | { kind: "off"; reason: string }
  | { kind: "ready"; me: AnythingMe | null; projects: AnythingProject[] };

/**
 * The build-time inventory, on the clipboard.
 *
 * This is the one way to get the real inventory out of a deployment whose key
 * cannot be read back: the build read it, so the browser already has it, and a
 * paste is a smaller favour than a secret.
 */
function ScanButton({ extra }: { extra: () => unknown }) {
  const [said, setSaid] = useState("");
  return (
    <>
      <button
        className="btn ghost small-btn"
        type="button"
        title={scanLine()}
        onClick={() => {
          const json = JSON.stringify({ scan, ...(extra() as Record<string, unknown>) }, null, 2);
          void navigator.clipboard?.writeText(json).then(
            () => setSaid("Inventory copied — paste it anywhere."),
            () => setSaid("The browser refused the clipboard.")
          );
        }}
      >
        Copy the scan
      </button>
      {said && <span className="muted small">{said}</span>}
    </>
  );
}

const when = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

/**
 * Anything's projects, read through this deployment.
 *
 * The key lives on the server and never reaches this component: a rejected key
 * and a missing key look different here on purpose, because the fix is different.
 *
 * The list is every project the API will hand over (it is asked for 100). What is
 * *inside* a project is a second request per project, so it is made when you open
 * one — a list that waits for a hundred detail calls is a list that never appears.
 */
export function Anything() {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [details, setDetails] = useState<Record<string, { kind: "busy" } | { kind: "done"; app: AnythingApp } | { kind: "failed"; reason: string }>>({});
  const [reload, setReload] = useState(0);
  /* Placeholders are put aside, not thrown away, and this is the way back. */
  const [showEmpty, setShowEmpty] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setState({ kind: "loading" });
    /* Refresh is a real request. Everything else may reuse the half-minute cache,
       because the Atlas and this list ask the same question moments apart. */
    void loadAnythingList({ signal: controller.signal, refresh: reload > 0 }).then((result) => {
      if (controller.signal.aborted) return;
      if (result.ok) setState({ kind: "ready", me: result.me, projects: result.projects });
      else setState({ kind: "off", reason: result.reason });
    });
    return () => controller.abort();
  }, [reload]);

  const inspect = useCallback(
    (project: AnythingProject) => {
      setOpen((current) => (current === project.id ? null : project.id));
      setDetails((current) => {
        const seen = current[project.id];
        if (seen && seen.kind !== "failed") return current;
        const next = { ...current, [project.id]: { kind: "busy" as const } };
        void loadAnythingProject(project).then((result) => {
          setDetails((latest) => ({
            ...latest,
            [project.id]: result.ok ? { kind: "done", app: result.app } : { kind: "failed", reason: result.reason },
          }));
        });
        return next;
      });
    },
    []
  );

  if (state.kind === "loading") return <p className="muted">Asking Anything for your projects…</p>;

  if (state.kind === "off")
    return (
      <div className="panel">
        <p className="eyebrow">Anything</p>
        <h2>Not connected</h2>
        <p className="muted">{state.reason}</p>
        <p className="muted small">
          <a href="/api/anything?probe=1" target="_blank" rel="noreferrer">
            What each stored key answers
          </a>{" "}
          — the diagnostic names the variables, their lengths and what Anything says about them, and never prints a key.
        </p>
        <p className="muted small">
          The key goes in Vercel → project <strong>studio</strong> → Settings → Environment Variables as{" "}
          <code>ANYTHING_API_KEY</code> (or <code>Anything_Key</code>), type Sensitive, then redeploy. It is read as a
          read-only credential: this tab only ever lists projects and reads what is inside one, it never creates,
          renames or deletes anything.
        </p>
        <p className="muted small">{scanLine()}</p>
        <ShelfReading />
        <div className="row-actions">
          <button className="btn ghost" type="button" onClick={() => setReload((count) => count + 1)}>
            Try again
          </button>
          <ScanButton extra={() => ({ tab: [] })} />
        </div>
      </div>
    );

  const needle = query.trim().toLowerCase();
  const projects = needle
    ? state.projects.filter(
        (project) => project.name.toLowerCase().includes(needle) || project.organizationName.toLowerCase().includes(needle)
      )
    : state.projects;

  /**
   * The ones Anything named for you and nobody came back to.
   *
   * A new project is called "New project" until it is renamed, so an account with a
   * dozen false starts reads as a dozen real projects. They are hidden here rather
   * than left out: the count below says how many, the toggle brings them back, and
   * a placeholder that turns out to have files in it is shown like anything else.
   * Nothing is deleted — the bridge refuses to delete, and that is the right call.
   */
  const triaged = triageProjects(projects, (project) => {
    const detail = details[project.id];
    return detail?.kind === "done" ? detail.app.modules.length > 0 : undefined;
  });
  const visible = showEmpty ? projects : triaged.shown;
  const hiddenCount = triaged.hidden.length;

  const credits = state.me?.organizations.reduce((total, org) => total + (org.creditsBalance ?? 0), 0) ?? null;
  const organisations = [...new Set(visible.map((project) => project.organizationName))];

  return (
    <div className="anything">
      <div className="shelf-head">
        <h2>
          {visible.length === state.projects.length
            ? `${state.projects.length} project${state.projects.length === 1 ? "" : "s"}`
            : `${visible.length} of ${state.projects.length}`}
        </h2>
        {credits !== null && <span className="pill">{credits.toLocaleString("en-GB")} credits</span>}
        {state.me?.email && <span className="muted small">{state.me.email}</span>}
        <input
          className="anything-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filter by name or organisation"
          aria-label="Filter Anything projects"
        />
        <button className="btn ghost small-btn" type="button" onClick={() => setReload((count) => count + 1)}>
          Refresh
        </button>
        <ScanButton
          extra={() => ({
            tab: state.projects.map((project) => {
              const loaded = details[project.id];
              return {
                id: project.id,
                name: project.name,
                organization: project.organizationName,
                updatedAt: project.updatedAt,
                parts: loaded?.kind === "done" ? loaded.app.modules : null,
              };
            }),
          })}
        />
      </div>

      <ShelfReading />

      {organisations.length > 1 && (
        <p className="muted small">
          Organisations: {organisations.join(" · ")}
        </p>
      )}

      {hiddenCount > 0 && (
        <div className="row-actions">
          <p className="muted small">{describeHidden(hiddenCount)}</p>
          <button className="btn ghost small-btn" type="button" onClick={() => setShowEmpty((current) => !current)}>
            {hiddenLabel(hiddenCount, showEmpty)}
          </button>
        </div>
      )}

      {visible.length === 0 ? (
        <p className="muted">
          {state.projects.length === 0
            ? "That account has no projects yet. Anything makes one from a sentence."
            : projects.length > 0
              ? "Everything that matched is an untitled project with nothing in it yet. The button above shows them."
              : `Nothing matched. Clear the filter to see all ${state.projects.length}.`}
        </p>
      ) : (
        <ul className="anything-list">
          {visible.map((project) => {
            const detail = details[project.id];
            const expanded = open === project.id;
            return (
              <li key={project.id} className={expanded ? "is-open" : undefined}>
                <div>
                  <strong>{project.name}</strong>
                  <p className="muted small">
                    {project.organizationName}
                    {project.slug ? ` · ${project.slug}` : ""}
                  </p>
                </div>
                <div className="anything-meta">
                  <span className="tag">updated {when(project.updatedAt)}</span>
                  <button
                    className="btn ghost small-btn"
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => inspect(project)}
                  >
                    {expanded ? "Hide what's in it" : "What's in it"}
                  </button>
                  {detail?.kind === "done" && detail.app.url && (
                    <a className="btn ghost small-btn" href={detail.app.url} target="_blank" rel="noopener noreferrer">
                      Open
                    </a>
                  )}
                  <button
                    className="btn ghost small-btn"
                    type="button"
                    onClick={() => void navigator.clipboard?.writeText(project.id).catch(() => undefined)}
                    title={project.id}
                  >
                    Copy ID
                  </button>
                </div>

                {expanded && (
                  <div className="anything-detail">
                    {(!detail || detail.kind === "busy") && <p className="muted small">Reading what is in it…</p>}
                    {detail?.kind === "failed" && <p className="muted small">That project could not be read: {detail.reason}</p>}
                    {detail?.kind === "done" && (
                      <>
                        <p className="muted small">
                          {detail.app.platform}
                          {detail.app.url ? " · published" : " · not published yet"}
                        </p>
                        {detail.app.modules.length ? (
                          <ul className="anything-modules">
                            {detail.app.modules.map((module) => (
                              <li key={module}>{module}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="muted small">The API lists no files for this project yet.</p>
                        )}
                        <SendBrief project={project} app={detail.app} credits={credits} />
                      </>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <p className="muted small">
        This deployment holds an Anything API key and does two things with it. It reads: the list of projects (asked for
        100 at a time, the API's own ceiling) and, when you open one, its files and published URL. And it writes once:
        a brief into a project you open, which starts a revision — one endpoint, one shape, a project id and a prompt.
        Creating, renaming, publishing and deleting still happen on anything.com, where you can see what you are doing —
        which is also why the half-finished ones are hidden here rather than removed: hiding is reversible, and a delete
        that cannot be undone from this side should not be a button on this side.
        Each project also appears in the <strong>Atlas</strong> as a sun, once it can be read.
      </p>
    </div>
  );
}
