import { useMemo, useState } from "react";
import {
  COMMITS,
  TIMELINE,
  activity,
  anchors,
  commitHref,
  dayLabel,
  folderCounts,
  folderSpan,
  months,
  pinnedShas,
  searchCommits,
  timelineLine,
  type Commit,
} from "../timeline";

/**
 * The repository's history, with the mistakes left in it.
 *
 * The whole page is one idea: a commit and an incident are the same event seen
 * twice, and nobody keeps them next to each other. So the rail is the page, the
 * incidents are marks on it, and everything else — the search, the folder chips,
 * the bars — is a way of getting to a particular line rather than a dashboard.
 *
 * The snapshot is read from `git log` at build time and records the day it was read.
 * This page says that day out loud, because a history that pretended to be live
 * would be the one page you could not use to check whether something was current.
 */

const LINK = (sha: string) => commitHref(sha);

function Row({ commit, marked }: { commit: Commit; marked: string[] }) {
  return (
    <li className={marked.length ? "history-row is-marked" : "history-row"}>
      <div className="history-when">
        <span>{commit.date.slice(8)}</span>
        <a href={LINK(commit.sha)} title={`${commit.sha} on GitHub`}>
          <code>{commit.sha}</code>
        </a>
      </div>
      <div className="history-what">
        <p>{commit.subject}</p>
        <p className="small muted">
          {commit.files === 0 ? "no files" : `${commit.files} file${commit.files === 1 ? "" : "s"}`}
          {commit.folders.length ? ` · ${commit.folders.join(" · ")}` : ""}
          {marked.length ? ` · incident: ${marked.join(", ")}` : ""}
        </p>
      </div>
    </li>
  );
}

function Bars({ folded }: { folded: boolean }) {
  const weeks = useMemo(() => activity(), []);
  const most = Math.max(...weeks.map((entry) => entry.commits), 1);
  if (folded) return null;
  return (
    <div className="history-bars" role="img" aria-label="Commits per month">
      {weeks.map((entry) => (
        <div key={entry.month} className="history-bar" title={`${entry.label}: ${entry.commits} commits, ${entry.files} files`}>
          <div
            className="history-bar-fill"
            style={{ height: `${Math.max(4, Math.round((entry.commits / most) * 100))}%` }}
          />
          <span className="history-bar-label">{entry.label.slice(0, 3)}</span>
        </div>
      ))}
    </div>
  );
}

export function History() {
  const [folder, setFolder] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [onlyPinned, setOnlyPinned] = useState(false);
  const [bars, setBars] = useState(true);

  const folders = useMemo(() => folderCounts(), []);
  const pinned = useMemo(() => anchors(), []);
  const pins = useMemo(() => pinnedShas(), []);

  const shown = useMemo(() => {
    let list = folder === "all" ? COMMITS : COMMITS.filter((commit) => commit.folders.includes(folder));
    list = searchCommits(query, list);
    if (onlyPinned) list = list.filter((commit) => pins.has(commit.sha));
    return list;
  }, [folder, query, onlyPinned, pins]);

  const groups = months(shown);
  const span = folder === "all" ? null : folderSpan(folder);

  /* Which commit is named by which incident, so the rail can mark it rather than
     leaving the reader to match dates by eye. */
  const marks = new Map<string, string[]>();
  for (const anchor of pinned) {
    for (const commit of anchor.commits) {
      const list = marks.get(commit.sha) ?? [];
      list.push(anchor.incident.iso);
      marks.set(commit.sha, list);
    }
  }

  return (
    <section className="stack">
      <div>
        <p className="eyebrow">How this got here</p>
        <h2>The history, with the mistakes left in</h2>
        <p className="muted">
          {timelineLine()} Read from `git log` at build time, so every line on the rail is a commit that really
          happened — including the one that put a lead list in a public repository, and the one that answered it.
        </p>
        <p className="muted small">
          The window is the recent history, not all of it. Older commits stay in git and are reachable through the sha
          link on any commit here; what is missing is said rather than quietly dropped.
        </p>
      </div>

      <div className="history-activity">
        <div className="history-activity-head">
          <p className="eyebrow">When the work happened</p>
          <button type="button" className="chip" onClick={() => setBars((open) => !open)}>
            {bars ? "hide the bars" : "show the bars"}
          </button>
        </div>
        <Bars folded={!bars} />
      </div>

      <div>
        <p className="eyebrow">Pinned to a commit</p>
        <h2>{pinned.length} incidents, and the commit each one belongs to</h2>
      </div>

      <div className="history-incidents">
        {pinned.map(({ incident, commits, missing }) => (
          <article key={incident.iso} className="history-incident">
            <p className="eyebrow">{incident.date}</p>
            <h3>{incident.what}</h3>
            <p className="muted small">{incident.found}</p>
            <ul className="history-pins">
              {commits.map((commit) => (
                <li key={commit.sha}>
                  <a href={LINK(commit.sha)}>
                    <code>{commit.sha}</code>
                  </a>{" "}
                  {commit.subject}
                </li>
              ))}
              {missing.map((sha) => (
                <li key={sha} className="muted">
                  <code>{sha}</code> is not in the part of the history this page holds — either it is older than the
                  window, or it has not reached main yet.
                </li>
              ))}
            </ul>
            <p className={incident.open.startsWith("Nothing") ? "muted small" : "small data-open"}>
              {incident.open}{" "}
              {incident.commits?.length ? (
                <a href="#tab=data" className="small">
                  The boundary this produced
                </a>
              ) : null}
            </p>
          </article>
        ))}
      </div>

      <div className="history-controls">
        <label className="history-search">
          <span className="sr-only">Search the history</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a subject, a sha, or a folder"
            spellCheck={false}
          />
        </label>
        <button
          type="button"
          className={onlyPinned ? "chip is-on" : "chip"}
          aria-pressed={onlyPinned}
          onClick={() => setOnlyPinned((on) => !on)}
        >
          only the pinned ones {pins.size}
        </button>
        {(query || folder !== "all" || onlyPinned) && (
          <button
            type="button"
            className="chip"
            onClick={() => {
              setQuery("");
              setFolder("all");
              setOnlyPinned(false);
            }}
          >
            clear
          </button>
        )}
      </div>

      <div className="history-filters" role="group" aria-label="Show commits that touched">
        <button className={folder === "all" ? "chip is-on" : "chip"} onClick={() => setFolder("all")}>
          Every folder {COMMITS.length}
        </button>
        {folders.slice(0, 9).map((entry) => (
          <button
            key={entry.folder}
            className={folder === entry.folder ? "chip is-on" : "chip"}
            onClick={() => setFolder(entry.folder)}
          >
            {entry.folder === "root" ? "top level" : entry.folder} {entry.count}
          </button>
        ))}
      </div>

      {span ? (
        <p className="muted small history-span">
          <strong>{span.folder === "root" ? "top level" : span.folder}</strong> — {span.count} commit
          {span.count === 1 ? "" : "s"}, {span.files} file{span.files === 1 ? "" : "s"}. Last touched{" "}
          {span.latest ? dayLabel(span.latest.date) : "never"} in{" "}
          {span.latest ? (
            <a href={LINK(span.latest.sha)}>
              <code>{span.latest.sha}</code>
            </a>
          ) : null}
          ; the oldest in this window is{" "}
          {span.earliest ? (
            <a href={LINK(span.earliest.sha)}>
              <code>{span.earliest.sha}</code>
            </a>
          ) : null}{" "}
          ({span.earliest ? dayLabel(span.earliest.date) : "—"}).
        </p>
      ) : null}

      <p className="muted small">
        {shown.length} of {COMMITS.length} commits shown
        {query ? ` matching “${query}”` : ""}.
      </p>

      {groups.length === 0 ? (
        <p className="muted">
          Nothing in this folder in the window that was read{query ? ` matches “${query}”` : ""}.
        </p>
      ) : (
        groups.map((group) => (
          <div key={group.month} className="history-month">
            <h3>
              {group.label} <span className="muted small">{group.commits.length}</span>
            </h3>
            <ul className="history-rail">
              {group.commits.map((commit) => (
                <Row key={commit.sha} commit={commit} marked={marks.get(commit.sha) ?? []} />
              ))}
            </ul>
          </div>
        ))
      )}

      <div>
        <p className="eyebrow">The rest of it</p>
        <h2>Where to look next</h2>
        <dl className="data-questions">
          <div>
            <dt>Read the boundary itself</dt>
            <dd>
              <a href="#tab=data">The data room</a> lists what is public, what is private, and the four guards that hold
              the line — each one a file, not a promise.
            </dd>
          </div>
          <div>
            <dt>What is in each commit, on GitHub</dt>
            <dd>
              <a href={`https://github.com/connorbdigital/DJKC/commits/${TIMELINE.ref.replace(/^origin\//, "")}`}>
                The commit list for {TIMELINE.ref.replace(/^origin\//, "")}
              </a>{" "}
              — every line here links to its own commit page.
            </dd>
          </div>
          <div>
            <dt>When each file last changed</dt>
            <dd>
              The Atlas already carries a date per node, read from `git log` by `npm run dates`; this page is the same
              idea at the scale of the whole repository.
            </dd>
          </div>
          <div>
            <dt>Why it is a snapshot</dt>
            <dd>
              {TIMELINE.readAt
                ? `This build read the history on ${dayLabel(TIMELINE.readAt)}, at ${TIMELINE.head}. Regenerate with \`npm run timeline\`.`
                : "No history file was read into this build. Run `npm run timeline` and rebuild."}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
