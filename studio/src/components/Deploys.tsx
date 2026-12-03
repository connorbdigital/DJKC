import { useCallback, useEffect, useState } from "react";
import { NOT_CONFIGURED, type DeployRow, type ProjectState } from "../deploys";

/**
 * The Deploys tab: is production live, and from which commit.
 *
 * One question, asked of Vercel rather than of a person, with the three answers
 * a deploy page must never get wrong shown as three different things:
 *
 *   - **not configured** is not "nothing is deployed";
 *   - **a preview that passed** is not production;
 *   - **a failed build** does not mean the site is down — Vercel keeps serving
 *     the last good one, and the page says which commit that is.
 *
 * It refreshes itself every minute while it is open, because a deploy page that
 * needs a reload is a deploy page nobody trusts.
 */

interface Body {
  ok: boolean;
  configured: boolean;
  projects: { name: string; what: string }[];
  states: ProjectState[];
  deploys: DeployRow[];
  others?: number;
  note?: string;
  error?: string;
  status?: number;
  cached?: boolean;
  ageSeconds?: number;
}

const badge = (state: ProjectState): { className: string; label: string } => {
  if (state.arriving && state.live) return { className: "badge", label: "building" };
  if (state.live) return { className: "badge good", label: "live" };
  if (state.latest?.state === "failed") return { className: "badge warn", label: "failed" };
  return { className: "badge warn", label: "unknown" };
};

export function Deploys() {
  const [body, setBody] = useState<Body | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [at, setAt] = useState<number>(0);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/deploys", { headers: { Accept: "application/json" } });
      const answer = (await response.json()) as Body;
      setBody(answer);
      setError(answer.ok ? null : (answer.error ?? "The endpoint answered without a reason."));
      setAt(Date.now());
    } catch {
      setError("The Studio could not reach its own deploys endpoint. That is a deployment problem, not a Vercel one.");
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 60_000);
    return () => window.clearInterval(timer);
  }, [load]);

  return (
    <section className="panel">
      <h2 style={{ marginTop: 0 }}>Deploys</h2>
      <p className="muted" style={{ maxWidth: "58rem" }}>
        What is serving, and from which commit — read from Vercel by this deployment, changed nowhere. A build in
        flight does not replace the commit that is live until it finishes, and a failed build leaves the last good
        one serving, so the two are reported apart.
      </p>

      {body === null && !error && <p className="muted small">Asking Vercel…</p>}

      {body?.configured === false && (
        <div className="notice">
          <p style={{ marginTop: 0 }}>{NOT_CONFIGURED}</p>
          <p className="muted small" style={{ marginBottom: 0 }}>
            The three projects it would ask about: {body.projects.map((project) => project.name).join(", ")}.
          </p>
        </div>
      )}

      {error && body?.configured !== false && (
        <div className="notice">
          <p style={{ marginTop: 0 }}>{error}</p>
          {body?.status !== undefined && <p className="muted small">Vercel answered {body.status}.</p>}
        </div>
      )}

      {!!body?.states?.length && (
        <div className="deploys-projects">
          {body.states.map((state) => {
            const look = badge(state);
            return (
              <article key={state.project} className="deploy-project">
                <header style={{ display: "flex", alignItems: "baseline", gap: ".6rem", flexWrap: "wrap" }}>
                  <h3 style={{ margin: 0 }}>{state.project}</h3>
                  <span className={look.className}>{look.label}</span>
                </header>
                <p className="muted small" style={{ margin: ".2rem 0 .4rem" }}>
                  {state.what}
                </p>
                <p style={{ margin: 0 }}>{state.sentence}</p>
                {state.live?.url && (
                  <p className="small" style={{ margin: ".3rem 0 0" }}>
                    <a href={`https://${state.live.url}`} target="_blank" rel="noreferrer">
                      {state.live.url}
                    </a>
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}

      {!!body?.deploys?.length && (
        <>
          <h3>Recent deployments</h3>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">When</th>
                <th scope="col">Project</th>
                <th scope="col">State</th>
                <th scope="col">Commit</th>
                <th scope="col">Branch</th>
                <th scope="col">What was in it</th>
              </tr>
            </thead>
            <tbody>
              {body.deploys.map((row) => (
                <tr key={row.id}>
                  <td className="small">{row.age}</td>
                  <td>
                    {row.project} {row.production ? <span className="badge">prod</span> : <span className="badge">preview</span>}
                  </td>
                  <td>
                    <span className={`badge ${row.state === "live" ? "good" : row.state === "failed" ? "warn" : ""}`}>
                      {row.words}
                    </span>
                  </td>
                  <td className="small">{row.commit ?? "—"}</td>
                  <td className="small">{row.branch ?? "—"}</td>
                  <td className="small">{row.message ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <p className="muted small" style={{ marginBottom: 0 }}>
        {at > 0 && `Read at ${new Date(at).toLocaleTimeString("en-GB")}; refreshes itself every minute.`}
        {body?.cached ? ` This answer was cached for ${body.ageSeconds ?? 0} seconds by the endpoint.` : ""}
        {typeof body?.others === "number" && body.others > 0
          ? ` ${body.others} other project${body.others === 1 ? "" : "s"} on the account not shown: this tab is about this repository.`
          : ""}
      </p>
    </section>
  );
}
