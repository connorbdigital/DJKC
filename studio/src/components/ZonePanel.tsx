import { useCallback, useMemo, useState } from "react";
import { actionToken } from "../actionToken";
import { CONFLICT_NOTE, checkRecord, planZone, summarisePlan, type PlanEntry, type ZoneRecord } from "../zone";
import { ZOHO_RECORDS } from "../mail";

/**
 * The optional half: adding the records through Cloudflare's API instead of by hand.
 *
 * It is written to be boring on purpose. Three states and no more:
 *
 *   - the deployment has no token → say which variable is missing, send nothing;
 *   - a dry run → show the exact payload, and send nothing;
 *   - a confirmed send → POST once per record, and report what Cloudflare said.
 *
 * It never edits or deletes. If a record of the same name and type already exists
 * with a different value, the panel says so and stops, because adding a second MX
 * or a second SPF beside the first breaks mail in a way that looks like nothing.
 */

interface ZoneView {
  zone: { id: string; name: string };
  token: { status: string; id: string };
  records: ZoneRecord[];
  recordsReadable: boolean;
  recordsError: string;
}

interface Result {
  host: string;
  name: string;
  type: string;
  status: "created" | "exists" | "refused" | "failed";
  detail: string;
  payload: Record<string, unknown>;
}

const MARK: Record<string, string> = { created: "✓", exists: "•", refused: "✗", failed: "✗" };
const BUSY: Record<string, string> = { missing: "Send this record", differs: "Not sent", present: "Already there" };

export function ZonePanel({ zoneName, onApplied }: { zoneName: string; onApplied: () => void }) {
  const [zone, setZone] = useState<ZoneView | null>(null);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [dkim, setDkim] = useState("");
  const [preview, setPreview] = useState<{ key: string; payload: Record<string, unknown>; results: Result[] } | null>(null);
  const [sent, setSent] = useState<Result[] | null>(null);

  const read = useCallback(async () => {
    setBusy(true);
    setProblem("");
    try {
      const response = await fetch("/api/zone", { headers: { accept: "application/json" } });
      const body = (await response.json()) as unknown as ZoneView & { ok: boolean; error?: string; configured?: boolean };
      if (!body.ok) {
        setZone(null);
        setProblem(body.error ?? `The zone could not be read (${response.status}).`);
        return;
      }
      setZone({ zone: body.zone, token: body.token, records: body.records, recordsReadable: body.recordsReadable, recordsError: body.recordsError });
    } catch {
      setZone(null);
      setProblem("The request to this deployment failed before Cloudflare was reached. The tab works without it — paste the records in by hand.");
    } finally {
      setBusy(false);
    }
  }, []);

  /* The tab's own records, with the DKIM key the person pasted in place of the
     placeholder. Anything that fails its check is dropped here rather than sent. */
  const plan = useMemo<PlanEntry[]>(() => {
    if (!zone) return [];
    const checked = ZOHO_RECORDS.map((record) =>
      checkRecord(
        { host: record.host, type: record.type, value: record.host === "zmail._domainkey" ? dkim || record.value : record.value, priority: record.priority },
        zone.zone.name,
      ),
    ).flatMap((result) => (result.ok ? [result.record] : []));
    return planZone(checked, zone.recordsReadable ? zone.records : null, zone.zone.name);
  }, [zone, dkim]);

  const summary = useMemo(() => summarisePlan(plan), [plan]);

  const send = useCallback(
    async (entry: PlanEntry, confirm: boolean) => {
      setBusy(true);
      setSent(null);
      try {
        const response = await fetch("/api/zone", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            accept: "application/json",
            ...(confirm ? { "x-studio-action-token": actionToken() } : {}),
          },
          body: JSON.stringify({
            records: [{ host: entry.record.host, type: entry.record.type, value: entry.record.content, priority: entry.record.priority ?? undefined }],
            confirm,
          }),
        });
        const body = (await response.json()) as { ok: boolean; error?: string; sent?: boolean; results?: Result[] };
        if (!body.ok) {
          setProblem(body.error ?? `Cloudflare was not reached (${response.status}).`);
          setPreview(null);
          return;
        }
        setProblem("");
        if (confirm) {
          setSent(body.results ?? []);
          setPreview(null);
          await read();
          onApplied();
        } else {
          setPreview({ key: `${entry.record.name}|${entry.record.type}`, payload: entry.payload, results: body.results ?? [] });
        }
      } catch {
        setProblem("The request failed before Cloudflare was reached. Nothing was sent as far as this page can tell.");
      } finally {
        setBusy(false);
      }
    },
    [onApplied, read],
  );

  const dkimMissing = plan.some((entry) => entry.record.host === "zmail._domainkey" && /PASTE-/.test(entry.record.content));

  return (
    <div className="panel" style={{ marginTop: "1rem" }}>
      <p className="eyebrow">Optional: let this page add them</p>
      <p>
        With a Cloudflare API token on this deployment, the six records can be created from here instead of pasted. The
        token is used on the server and never reaches this browser. The endpoint will only ever <strong>add</strong> a
        mail record that is not already there: it cannot edit, cannot delete, and cannot touch an A, AAAA or NS record —
        those are how a domain gets moved, and they stay a deliberate act in the dashboard.
      </p>
      <p className="muted" style={{ fontSize: ".85rem" }}>
        It needs two secrets in Vercel: <code>CLOUDFLARE_API_TOKEN</code> scoped to Zone → DNS → Edit on <code>{zoneName}</code>, and <code>STUDIO_ACTION_TOKEN</code> (a long random value) that the operator enters when confirming a write. The action token is also required for paid drafting and Anything builds; keep it private and never put it in a URL. Mark both variables Sensitive and redeploy after setting them. Optionally{" "}
        <code>CLOUDFLARE_ZONE_ID</code> saves a lookup. Redeploy after adding it.
      </p>

      <p>
        <button className="btn" type="button" onClick={() => void read()} disabled={busy}>
          {busy && !zone ? "Reading…" : zone ? "Read the zone again" : "Read the zone"}
        </button>
      </p>

      {problem && (
        <p className="error" role="alert" style={{ whiteSpace: "pre-wrap", fontSize: ".85rem" }}>
          {problem}
        </p>
      )}

      {zone && (
        <>
          <p className="muted" style={{ fontSize: ".85rem" }}>
            Zone <strong>{zone.zone.name}</strong> ({zone.zone.id}), token {zone.token.status}
            {zone.recordsReadable ? `, ${zone.records.length} mail records read.` : " — the record list could not be read."}
          </p>

          <p>
            <label htmlFor="zone-dkim" className="muted" style={{ marginRight: ".4rem" }}>
              DKIM key
            </label>
            <input
              id="zone-dkim"
              value={dkim}
              onChange={(event) => setDkim(event.target.value)}
              placeholder="v=DKIM1; k=rsa; p=… from Zoho"
              style={{ minWidth: 320 }}
            />
          </p>
          {dkimMissing && (
            <p className="muted" style={{ fontSize: ".85rem" }}>
              The DKIM value is still the placeholder, so it will not be sent — paste the key Zoho generated and it
              becomes sendable. The other five can go now.
            </p>
          )}

          <p>{summary.sentence}</p>

          <table className="webmail-grid">
            <thead>
              <tr>
                <th />
                <th>Record</th>
                <th>What the zone has</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {plan.map((entry) => {
                const key = `${entry.record.name}|${entry.record.type}`;
                const sendable = entry.state === "missing" && !(entry.record.host === "zmail._domainkey" && /PASTE-/.test(entry.record.content));
                return (
                  <tr key={key}>
                    <td>{entry.state === "missing" ? "✗" : entry.state === "present" ? "✓" : entry.state === "unknown" ? "?" : "!"}</td>
                    <td>
                      <code>{entry.record.host}</code> {entry.record.type}
                      {entry.record.type === "MX" ? ` (${entry.record.priority})` : ""}
                      <br />
                      <span className="muted" style={{ fontSize: ".78rem", wordBreak: "break-all" }}>{entry.record.content}</span>
                    </td>
                    <td style={{ fontSize: ".82rem" }}>
                      {entry.found}
                      {entry.state === "differs" && (
                        <>
                          <br />
                          <span className="muted">{CONFLICT_NOTE.differs}</span>
                        </>
                      )}
                    </td>
                    <td>
                      {sendable ? (
                        <button className="btn" type="button" onClick={() => void send(entry, false)} disabled={busy}>
                          {BUSY.missing}
                        </button>
                      ) : (
                        <span className="muted" style={{ fontSize: ".8rem" }}>{BUSY[entry.state] ?? "—"}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {preview && (
            <div className="panel" style={{ marginTop: ".8rem" }}>
              <p className="eyebrow">Dry run — nothing has been sent</p>
              <p>
                This is exactly what Cloudflare would receive:
              </p>
              <pre style={{ overflowX: "auto", fontSize: ".78rem" }}>{JSON.stringify(preview.payload, null, 2)}</pre>
              {preview.results.map((result) => (
                <p key={`${result.name}-${result.type}-${result.status}`} className="muted" style={{ fontSize: ".85rem" }}>
                  {result.detail}
                </p>
              ))}
              <button
                className="btn primary"
                type="button"
                disabled={busy}
                onClick={() => {
                  const entry = plan.find((item) => `${item.record.name}|${item.record.type}` === preview.key);
                  if (entry) void send(entry, true);
                }}
              >
                {busy ? "Sending…" : "Send it to Cloudflare"}
              </button>
            </div>
          )}

          {sent && sent.length > 0 && (
            <div style={{ marginTop: ".8rem" }}>
              <p className="eyebrow">What Cloudflare said</p>
              <ul style={{ fontSize: ".85rem" }}>
                {sent.map((result) => (
                  <li key={`${result.name}-${result.type}-${result.status}-${result.detail}`}>
                    {MARK[result.status] ?? "?"} <code>{result.host}</code> {result.type} — {result.status}
                    {result.detail ? `: ${result.detail}` : ""}
                  </li>
                ))}
              </ul>
              <p className="muted" style={{ fontSize: ".85rem" }}>
                A created record is not a working mailbox. DNS takes a minute or two; then press{" "}
                <strong>Check the records</strong> above, and afterwards send one real message from another address.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
