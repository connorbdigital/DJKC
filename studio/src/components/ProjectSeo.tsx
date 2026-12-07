import { useCallback, useEffect, useMemo, useState } from "react";
import { loadAnythingApps, mapWithLimit, type AnythingApp } from "../anythingClient";
import { auditUrl, proxyFetch } from "../pageAudit";
import {
  auditBrief,
  auditable,
  AUDIT_GROUPS,
  groupScore,
  NOT_VISIBLE,
  rankAudits,
  seoLine,
  seoSummary,
  type AuditedProject,
  type SkippedProject,
} from "../projectSeo";
import { auditSite, SITE_GROUP_LABEL, urlsFromSitemap, type SiteReport } from "../siteWide";
import { describeTodos, freshTodos, todosAsMarkdown, todosFromReport, todosFromSite, type AuditTodo } from "../auditTodos";
import type { Report } from "../../../commerce/src/siteAudit";

const MARK: Record<string, string> = { pass: "✓", fail: "✗", unknown: "?" };
const LANE_KEY = "studio.audit.lane";

/** Which findings have already been handed to the lane, so a re-run can say so. */
function readLane(): string[] {
  try {
    const raw = localStorage.getItem(LANE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((entry): entry is string => typeof entry === "string") : [];
  } catch {
    return [];
  }
}

function writeLane(ids: string[]) {
  try {
    localStorage.setItem(LANE_KEY, JSON.stringify(ids.slice(-400)));
  } catch {
    /* A browser that will not write is a browser that forgets. The todos still copy. */
  }
}
const GROUP_LABEL = Object.fromEntries(AUDIT_GROUPS.map((group) => [group.id, group.label])) as Record<string, string>;

/**
 * SEO and AEO, per project.
 *
 * Two ways in, because there are two questions. **Which of my projects is worst**
 * is answered by auditing every published one at once and sorting them; **how is
 * this page** is answered by pasting a URL. Both run the same engine — the shop's
 * `commerce/src/siteAudit.ts`, imported rather than copied — through the Studio's
 * own proxy, so the browser never fetches a third party directly.
 *
 * What this tab refuses to do is as much of the design as what it does: it will
 * not guess at rankings, traffic or backlinks, it will not turn "could not be
 * read" into a tick, and it will not score a project with nothing published. The
 * lists at the bottom say all of that in the tab itself, where a person reading a
 * number will see it.
 */
function SiteResult({
  entry,
  name,
  onCopy,
}: {
  entry: SiteReport | { failed: string };
  name: string;
  onCopy: (site: SiteReport) => void;
}) {
  if ("failed" in entry) {
    return (
      <p className="muted small">
        The crawl of {name} read nothing — {entry.failed}.
      </p>
    );
  }
  return <SiteChecks site={entry} onCopy={() => onCopy(entry)} />;
}

function SiteChecks({ site, onCopy }: { site: SiteReport; onCopy: () => void }) {
  const shown = site.checks.filter((entry) => entry.verdict !== "pass");
  return (
    <div className="panel">
      <div className="shelf-head">
        <h3>All of it, not one page</h3>
        <span className="pill">{site.score === null ? "no verdict" : `${site.score}%`}</span>
      </div>
      <p className="muted small">
        {site.pages} page{site.pages === 1 ? "" : "s"} read · {site.counts.pass} pass · {site.counts.fail} fail ·{" "}
        {site.counts.unknown} could not tell
      </p>
      <p className="muted small">{site.verdict}</p>
      {shown.length === 0 ? (
        <p className="muted small">Nothing here fails. The site holds together as a set of pages.</p>
      ) : (
        <ul className="seo-checks">
          {shown.map((entry) => (
            <li key={entry.id}>
              <span className={`mark ${entry.verdict}`}>{MARK[entry.verdict]}</span>
              <strong>{entry.name}</strong>{" "}
              <span className="muted small">{SITE_GROUP_LABEL[entry.group]}</span>
              <p className="muted small">{entry.evidence}</p>
              <p className="small">{entry.fix}</p>
            </li>
          ))}
        </ul>
      )}
      <div className="row-actions">
        <button className="btn ghost small-btn" type="button" onClick={onCopy}>
          Copy these as todos
        </button>
      </div>
    </div>
  );
}

export function ProjectSeo() {
  const [apps, setApps] = useState<AnythingApp[] | null>(null);
  const [listNote, setListNote] = useState("");
  const [audits, setAudits] = useState<Record<string, AuditedProject | { failed: string }>>({});
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [url, setUrl] = useState("https://sitebuildup.co.uk/");
  const [oneOff, setOneOff] = useState<{ report: Report; project: { id: string; name: string; url: string } } | null>(null);
  const [sites, setSites] = useState<Record<string, SiteReport | { failed: string }>>({});
  const [sweeping, setSweeping] = useState("");
  const [lane, setLane] = useState<string[]>(() => readLane());

  useEffect(() => {
    const controller = new AbortController();
    void loadAnythingApps({ limit: 12, signal: controller.signal }).then((result) => {
      if (controller.signal.aborted) return;
      if (result.ok) setApps(result.apps);
      else {
        setApps([]);
        setListNote(result.reason);
      }
    });
    return () => controller.abort();
  }, []);

  const projects = useMemo(
    () =>
      (apps ?? []).map((app) => ({
        id: app.id,
        name: app.name,
        url: app.url && /^https:\/\//i.test(app.url) ? app.url : null,
      })),
    [apps]
  );

  const { audit: todo, skipped } = useMemo(() => auditable(projects), [projects]);

  /**
   * The whole site, not one page: read the sitemap, crawl what it lists, and hand
   * every page to the site-wide checks. Capped at eight pages because this goes
   * through a proxy that a person is waiting on — and the cap is said out loud in
   * the result rather than implied.
   */
  const sweepSite = useCallback(async (project: { id: string; name: string; url: string }) => {
    setSweeping(project.id);
    setSaid(`Reading ${project.url} — its sitemap first, then up to eight of its pages…`);
    const origin = new URL(project.url).origin;
    const read = async (address: string) => {
      const answer = await proxyFetch(`/api/site?raw=${encodeURIComponent(address)}`);
      return answer.ok ? answer.text : null;
    };
    const [sitemap, robots, llms] = await Promise.all([read(`${origin}/sitemap.xml`), read(`${origin}/robots.txt`), read(`${origin}/llms.txt`)]);
    const urls = urlsFromSitemap(sitemap, origin, 8);
    const targets = urls.length ? urls : [project.url];
    const fetched = await mapWithLimit(targets, 3, async (address) => {
      const html = await read(address);
      return html ? { url: address, html } : null;
    });
    const pages = fetched
      .map((entry) => (entry.status === "fulfilled" ? entry.value : null))
      .filter((entry): entry is { url: string; html: string } => Boolean(entry));
    if (!pages.length) {
      setSites((current) => ({ ...current, [project.id]: { failed: "none of its pages could be read — a firewall, or Vercel protection on a preview URL" } }));
      setSweeping("");
      setSaid("Nothing came back.");
      return;
    }
    const report = auditSite({ origin, sitemap, robots, llms, pages }, new Date());
    setSites((current) => ({ ...current, [project.id]: report }));
    setSweeping("");
    setSaid(`${pages.length} page${pages.length === 1 ? "" : "s"} read${urls.length ? " from the sitemap" : " (no sitemap, so just the front page)"}. ${report.verdict}`);
  }, []);

  const copyTodos = (name: string, todos: AuditTodo[]) => {
    const { fresh, known } = freshTodos(lane, todos);
    const text = todosAsMarkdown(fresh, `${name} — what the audit found`);
    void navigator.clipboard?.writeText(text).then(
      () => {
        setLane([...lane, ...fresh.map((todo) => todo.id)]);
        writeLane([...lane, ...fresh.map((todo) => todo.id)]);
        setSaid(`${describeTodos(fresh, known)} Copied as Markdown, ready for docs/AUDIT.md or the registry.`);
      },
      () => setSaid("The browser refused the clipboard. Select the checks and copy them yourself.")
    );
  };

  const runOne = useCallback(async (project: { id: string; name: string; url: string }) => {
    const outcome = await auditUrl(project.url, proxyFetch);
    setAudits((current) => ({
      ...current,
      [project.id]: outcome.ok
        ? { id: project.id, name: project.name, url: project.url, report: outcome.report }
        : { failed: outcome.error },
    }));
  }, []);

  const runAll = () => {
    if (!todo.length || busy) return;
    setBusy(true);
    setSaid(`Auditing ${todo.length} published project${todo.length === 1 ? "" : "s"}…`);
    void mapWithLimit(todo, 3, (project) => runOne(project)).then(() => {
      setBusy(false);
      setSaid("Done. The worst score is first.");
    });
  };

  const auditOneOff = () => {
    const target = url.trim();
    if (!target) return;
    setBusy(true);
    setSaid("Auditing that address…");
    void auditUrl(target, proxyFetch).then((outcome) => {
      setBusy(false);
      if (!outcome.ok) {
        setOneOff(null);
        setSaid(outcome.error);
        return;
      }
      setOneOff({ report: outcome.report, project: { id: "one-off", name: target, url: target } });
      setSaid(`Audited ${target}.`);
    });
  };

  const results = Object.values(audits).filter((entry): entry is AuditedProject => "report" in entry);
  const failures = Object.values(audits).filter((entry): entry is { failed: string } => "failed" in entry);
  const ranked = rankAudits(results);
  const summary = seoSummary(results);

  return (
    <div className="seo">
      <div className="panel">
        <p className="eyebrow">SEO and AEO</p>
        <h2>Every project, against the three readers</h2>
        <p className="muted">
          A search engine needs a page it can index. An answer engine needs a page it can quote. A generative engine needs
          facts it can check. Those are three different sets of rules, and this runs all three — the same engine the shop's
          own <code>/audit.html</code> runs, through this deployment's proxy.
        </p>
        <div className="row-actions">
          <button className="btn" type="button" onClick={runAll} disabled={busy || !todo.length}>
            {busy ? "Working…" : `Audit ${todo.length} published project${todo.length === 1 ? "" : "s"}`}
          </button>
          <label className="seo-url">
            <span className="muted small">Or one address</span>
            <input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://example.co.uk/" />
          </label>
          <button className="btn ghost" type="button" onClick={auditOneOff} disabled={busy}>
            Audit it
          </button>
          {said && <span className="muted small">{said}</span>}
        </div>
        {listNote && <p className="muted small">The Anything list could not be read: {listNote}</p>}
        {apps !== null && apps.length > 0 && (
          <p className="muted small">
            {apps.length} project{apps.length === 1 ? "" : "s"} read from Anything: {todo.length} published and auditable
            {skipped.length ? `, ${skipped.length} not auditable (${skipped.map((entry) => entry.name).join(", ")})` : ""}.
          </p>
        )}
      </div>

      {results.length > 0 && (
        <div className="panel">
          <div className="shelf-head">
            <h2>
              {summary.scored} scored · {summary.failures} failures between them
            </h2>
            {summary.average !== null && <span className="pill">{summary.average}% average</span>}
          </div>
          <p className="muted small">
            {summary.best && summary.worst && summary.best.name !== summary.worst.name
              ? `Best: ${summary.best.name} at ${summary.best.score}%. Worst: ${summary.worst.name} at ${summary.worst.score}% — that is the one to open first.`
              : "One project was audited, so there is nothing to compare it with yet."}
          </p>
          <ul className="seo-groups">
            {AUDIT_GROUPS.map((group) => (
              <li key={group.id}>
                <strong>{group.label}</strong>
                <span className={scoreClass(summary.groups[group.id].score)}>
                  {summary.groups[group.id].score === null ? "no verdict" : `${summary.groups[group.id].score}%`}
                </span>
                <span className="muted small">
                  {summary.groups[group.id].pass} pass · {summary.groups[group.id].fail} fail
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {ranked.length > 0 && (
        <ul className="seo-list">
          {ranked.map((audit) => {
            const expanded = open === audit.id;
            return (
              <li key={audit.id} className={expanded ? "is-open" : undefined}>
                <div className="seo-row">
                  <div>
                    <strong>{audit.name}</strong>
                    <p className="muted small">
                      <a href={audit.url} target="_blank" rel="noopener noreferrer">
                        {audit.url.replace(/^https?:\/\//, "")}
                      </a>
                    </p>
                  </div>
                  <div className="seo-scores">
                    {AUDIT_GROUPS.map((group) => (
                      <span key={group.id} className={`seo-chip ${scoreClass(groupScore(audit.report, group.id).score)}`}>
                        {group.label} {groupScore(audit.report, group.id).score ?? "—"}
                      </span>
                    ))}
                    <button className="btn ghost small-btn" type="button" onClick={() => setOpen(expanded ? null : audit.id)}>
                      {expanded ? "Hide the checks" : "The checks"}
                    </button>
                    <button
                      className="btn ghost small-btn"
                      type="button"
                      onClick={() => void sweepSite(audit)}
                      disabled={sweeping !== ""}
                    >
                      {sweeping === audit.id ? "Crawling…" : "The whole site"}
                    </button>
                    <button
                      className="btn ghost small-btn"
                      type="button"
                      onClick={() =>
                        copyTodos(
                          audit.name,
                          [...todosFromReport(audit.id, audit.report), ...(sites[audit.id] && !("failed" in sites[audit.id]) ? todosFromSite(audit.id, sites[audit.id] as SiteReport) : [])]
                        )
                      }
                    >
                      Copy as todos
                    </button>
                    <a className="btn ghost small-btn" href={audit.url} target="_blank" rel="noopener noreferrer">
                      Open
                    </a>
                  </div>
                </div>
                <p className="muted small">{seoLine(audit.report)}</p>
                <p className="muted small">{audit.report.verdict}</p>
                {expanded && <Checks report={audit.report} projectName={audit.name} />}
                {sites[audit.id] && <SiteResult key={`site-${audit.id}`} entry={sites[audit.id]} name={audit.name} onCopy={(site) => copyTodos(`${audit.name} — the whole site`, [...todosFromReport(audit.id, audit.report), ...todosFromSite(audit.id, site)])} />}
              </li>
            );
          })}
        </ul>
      )}

      {failures.length > 0 && (
        <div className="panel">
          <h3>Could not be audited</h3>
          <ul>
            {failures.map((entry) => (
              <li key={entry.failed} className="muted small">
                {entry.failed}
              </li>
            ))}
          </ul>
          <p className="muted small">
            A page that will not answer is not a page with a bad score. The likely causes are a firewall, Vercel
            Authentication on a preview URL, or the address being the builder's URL rather than the published one.
          </p>
        </div>
      )}

      {oneOff && (
        <div className="panel">
          <div className="shelf-head">
            <h2>{oneOff.project.name}</h2>
            <span className={`pill ${scoreClass(oneOff.report.score)}`}>
              {oneOff.report.score === null ? "no verdict" : `${oneOff.report.score}%`}
            </span>
          </div>
          <p className="muted small">{seoLine(oneOff.report)}</p>
          <p className="muted">{oneOff.report.verdict}</p>
          <div className="row-actions">
            <button className="btn ghost small-btn" type="button" onClick={() => copyTodos(oneOff.project.name, todosFromReport(oneOff.project.id || "one-off", oneOff.report))}>
              Copy these as todos
            </button>
          </div>
          <Checks report={oneOff.report} projectName={oneOff.project.name} />
        </div>
      )}

      {skipped.length > 0 && (
        <details className="panel">
          <summary className="muted small">
            {skipped.length} project{skipped.length === 1 ? "" : "s"} with nothing to audit
          </summary>
          <ul>
            {skipped.map((entry: SkippedProject) => (
              <li key={entry.id} className="muted small">
                <strong>{entry.name}</strong> — {entry.reason}
              </li>
            ))}
          </ul>
        </details>
      )}

      <div className="panel">
        <h3>What is being audited for</h3>
        <dl className="seo-about">
          {AUDIT_GROUPS.map((group) => (
            <div key={group.id}>
              <dt>{group.label}</dt>
              <dd>{group.what}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="panel">
        <h3>What none of this can see</h3>
        <p className="muted small">
          Every one of these is a question somebody will ask, and none of them is in a page's HTML. They are listed here
          rather than guessed at:
        </p>
        <dl className="seo-about">
          {NOT_VISIBLE.map((entry) => (
            <div key={entry.what}>
              <dt>{entry.what}</dt>
              <dd>{entry.where}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="panel">
        <h3>Analytics</h3>
        <p className="muted small">
          The audit counts what a page says, not who read it. For the second thing: Vercel Web Analytics is already enabled
          for this Studio's project, so the snippet in <code>index.html</code> starts collecting as soon as this build is
          live — no cookie, no consent banner, and the numbers live in the Vercel dashboard. For the DJ KC site, the shop and
          the two sitebuildup sites, the same script is one line per project. <strong>Search Console</strong> is the other
          half: it is the only place that knows which queries a page was chosen for, and it is free.
        </p>
        <p className="muted small">
          What this tab can never show is a visitor count: no key here can read an analytics service, and a number invented
          to fill the gap would be worse than the gap.
        </p>
      </div>
    </div>
  );
}

/** Green at 90, amber at 70, red below — the four-second judgement, not a grade. */
function scoreClass(score: number | null): string {
  if (score === null) return "is-unknown";
  if (score >= 90) return "is-good";
  if (score >= 70) return "is-mid";
  return "is-bad";
}

function Checks({ report, projectName }: { report: Report; projectName: string }) {
  const [said, setSaid] = useState("");
  return (
    <div className="seo-checks">
      {AUDIT_GROUPS.map((group) => {
        const checks = report.checks.filter((check) => check.group === (group.id as string));
        if (!checks.length) return null;
        return (
          <div key={group.id} className="seo-check-group">
            <h4>
              {GROUP_LABEL[group.id]} · {checks.filter((check) => check.verdict === "pass").length}/{checks.length}
            </h4>
            <ul>
              {checks.map((check) => (
                <li key={check.id} className={`is-${check.verdict}`}>
                  <span className="seo-mark" aria-hidden="true">
                    {MARK[check.verdict]}
                  </span>
                  <div>
                    <strong>{check.name}</strong>
                    <p className="muted small">{check.evidence}</p>
                    {check.verdict === "fail" && check.fix && <p className="seo-fix small">Fix: {check.fix}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      <div className="row-actions">
        <button
          className="btn ghost small-btn"
          type="button"
          onClick={() =>
            void navigator.clipboard?.writeText(auditBrief({ name: projectName }, report)).then(
              () => setSaid("Copied the brief — paste it into the Agent tab or Anything."),
              () => setSaid("The browser refused the clipboard.")
            )
          }
        >
          Copy the brief for these failures
        </button>
        <button className="btn ghost small-btn" type="button" onClick={() => setSaid(report.verdict)}>
          Say the verdict
        </button>
        {said && <span className="muted small">{said}</span>}
      </div>
    </div>
  );
}
