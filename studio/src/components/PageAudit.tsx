import { useCallback, useState } from "react";
import { auditAsText, auditUrl, GROUP_LABEL, GROUP_ORDER, type AuditFetch, type AuditOutcome } from "../pageAudit";
import type { Report } from "../../../commerce/src/siteAudit";

/**
 * One page against the three readers.
 *
 * The rules are the shop's (`commerce/src/siteAudit.ts`), not a copy, so a verdict
 * here and a verdict at `/audit.html` on the deployed shop are the same verdict —
 * which is the only way a checker is worth quoting to a customer.
 *
 * Two things this page refuses to do, and says so rather than hiding it: it will
 * not guess at traffic, rankings or backlinks (none are visible from outside), and
 * it will not turn "could not be read" into a tick.
 */

const DEFAULT_TARGET = "https://sitebuildup.co.uk/";

/** The proxy answers text/plain, so `response.json()` is not available for a refusal. */
const proxyFetch: AuditFetch = async (url) => {
  const response = await fetch(url, { headers: { accept: "text/plain" } });
  const text = await response.text();
  if (!response.ok) {
    try {
      const body = JSON.parse(text) as { error?: string };
      return { ok: false, status: response.status, text: body.error ?? text };
    } catch {
      return { ok: false, status: response.status, text };
    }
  }
  return { ok: true, status: response.status, text };
};

const MARK: Record<string, string> = { pass: "✓", fail: "✗", unknown: "?" };

function ReportView({ report, sources }: { report: Report; sources: AuditOutcome["sources"] }) {
  return (
    <div className="audit-report">
      <p className="eyebrow">
        {report.kind === "product" ? "Product page" : report.kind === "service" ? "Service page" : "Content page"} ·{" "}
        {report.counts.pass} passed · {report.counts.fail} failed · {report.counts.unknown} could not be checked
      </p>
      <h3 style={{ margin: ".2rem 0 .4rem" }}>{report.score === null ? "—" : `${report.score}%`}</h3>
      <p>{report.verdict}</p>
      <p className="muted" style={{ fontSize: ".85rem" }}>
        Read: robots.txt {sources.robots} · sitemap.xml {sources.sitemap} · llms.txt {sources.llms}
      </p>

      {GROUP_ORDER.map((group) => {
        const checks = report.checks.filter((check) => check.group === group);
        if (checks.length === 0) return null;
        return (
          <section key={group} style={{ marginTop: "1.2rem" }}>
            <h4 style={{ fontSize: ".78rem", letterSpacing: ".12em", textTransform: "uppercase" }}>
              {GROUP_LABEL[group] ?? group}
            </h4>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: ".45rem" }}>
              {checks.map((check) => (
                <li key={check.id} className={`audit-check is-${check.verdict}`}>
                  <p style={{ margin: 0 }}>
                    <strong aria-hidden="true">{MARK[check.verdict] ?? "?"}</strong> <strong>{check.name}</strong>{" "}
                    <span className="muted">{check.evidence}</span>
                  </p>
                  {check.verdict !== "pass" && check.fix ? (
                    <p className="muted" style={{ margin: ".25rem 0 0", fontSize: ".85rem" }}>
                      → {check.fix}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export default function PageAudit() {
  const [target, setTarget] = useState(DEFAULT_TARGET);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [result, setResult] = useState<AuditOutcome | null>(null);
  const [copied, setCopied] = useState(false);

  const run = useCallback(
    async (raw: string) => {
      const url = raw.trim();
      if (!url) return;
      setBusy(true);
      setProblem(null);
      setResult(null);
      setCopied(false);
      const outcome = await auditUrl(url, proxyFetch);
      if (outcome.ok) setResult(outcome);
      else setProblem(outcome.error);
      setBusy(false);
    },
    []
  );

  const copy = useCallback(async () => {
    if (!result) return;
    const text = auditAsText(result.report);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setProblem("The clipboard refused; select the report and copy it by hand.");
    }
  }, [result]);

  return (
    <div className="panel">
      <p className="eyebrow">SEO · AEO · GEO</p>
      <h2>Audit one page for the three readers</h2>
      <p className="muted" style={{ maxWidth: "48rem" }}>
        A search engine, an answer engine and a generative engine want different things from the same bytes, and they fail
        in different ways. Paste an address and this reads the page and the three files beside it — <code>robots.txt</code>,{" "}
        <code>sitemap.xml</code>, <code>llms.txt</code> — and says which reader is being let down, with the evidence and the
        fix. It cannot see traffic, rankings or backlinks, because none of that is visible from outside a site; it does not
        guess at them.
      </p>

      <form
        className="row"
        style={{ display: "flex", gap: ".6rem", flexWrap: "wrap", margin: "1rem 0 .6rem" }}
        onSubmit={(event) => {
          event.preventDefault();
          void run(target);
        }}
      >
        <input
          type="url"
          value={target}
          onChange={(event) => setTarget(event.target.value)}
          placeholder="https://example.co.uk/a-page"
          aria-label="Page address"
          style={{ flex: "1 1 22rem", minHeight: 44, padding: ".55rem .7rem" }}
        />
        <button className="btn primary" type="submit" disabled={busy}>
          {busy ? "Reading…" : "Audit the page"}
        </button>
      </form>

      {problem ? <p className="notice is-bad">{problem}</p> : null}

      {result ? (
        <>
          <ReportView report={result.report} sources={result.sources} />
          <p style={{ marginTop: "1rem" }}>
            <button className="btn" type="button" onClick={() => void copy()}>
              {copied ? "Copied" : "Copy the plain-text report"}
            </button>{" "}
            <span className="muted" style={{ fontSize: ".85rem" }}>
              for a brief, an email, or the Anything agent
            </span>
          </p>
        </>
      ) : null}
    </div>
  );
}
