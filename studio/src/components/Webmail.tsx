import { useCallback, useState } from "react";
import {
  dnsPath,
  judgeMail,
  MAIL_PITFALLS,
  MAIL_PLACEMENT,
  MAIL_STEPS,
  PROOF_STEPS,
  readAnswers,
  WEBMAIL_URL,
  ZOHO_RECORDS,
  type MailCheck,
  type MailReading,
  type MailVerdict,
  type DnsRecord,
  type RecordType,
} from "../mail";
import { ZonePanel } from "./ZonePanel";

/**
 * The webmail tab: a checklist, a record list, and a reader.
 *
 * It is deliberately not an inbox. The Studio is a static bundle, so it has no
 * connection to a mail server and cannot show your mail — the button opens Zoho's
 * own webmail in a new tab, which is where the mail actually is.
 */

const DEFAULT_DOMAIN = "sitebuildup.co.uk";

const MARK: Record<MailCheck["status"], string> = { pass: "✓", warn: "!", fail: "✗", unknown: "?" };

const plainFetch = async (path: string): Promise<string | null> => {
  try {
    const response = await fetch(path, { headers: { accept: "text/plain" } });
    const text = await response.text();
    if (!response.ok) return null;
    return text;
  } catch {
    return null;
  }
};

const readOne = async (name: string, type: RecordType): Promise<string[] | null> => {
  const text = await plainFetch(dnsPath(name, type));
  if (text === null) return null;
  const parsed = readAnswers(text, type);
  return parsed.ok ? parsed.answers : null;
};

function RecordRow({ host, type, value, priority, ttl, why }: DnsRecord) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <tr>
      <td><code>{host}</code></td>
      <td>{type}</td>
      <td>{priority ?? "—"}</td>
      <td style={{ maxWidth: 340, wordBreak: "break-all" }}>
        <code>{value}</code>
        <br />
        <span className="muted" style={{ fontSize: ".78rem" }}>{why}</span>
      </td>
      <td>{ttl}</td>
      <td>
        <button className="btn" type="button" onClick={copy} aria-label={`Copy the ${type} value for ${host}`}>
          {copied ? "Copied" : "Copy"}
        </button>
      </td>
    </tr>
  );
}

export default function Webmail() {
  const [domain, setDomain] = useState(DEFAULT_DOMAIN);
  const [verdict, setVerdict] = useState<MailVerdict | null>(null);
  const [reading, setReading] = useState<MailReading | null>(null);
  const [busy, setBusy] = useState(false);

  const check = useCallback(async () => {
    const host = domain.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    if (!host || !host.includes(".")) return;
    setBusy(true);
    setVerdict(null);
    const [mx, txt, dkim, dmarc] = await Promise.all([
      readOne(host, "MX"),
      readOne(host, "TXT"),
      readOne(`zmail._domainkey.${host}`, "TXT"),
      readOne(`_dmarc.${host}`, "TXT"),
    ]);
    const next: MailReading = { mx, txt, dkim, dmarc };
    setReading(next);
    setVerdict(judgeMail(next, host));
    setBusy(false);
  }, [domain]);

  return (
    <div className="webmail">
      <div className="panel" style={{ marginBottom: "1rem" }}>
        <p className="eyebrow">Where your mail actually lives</p>
        <p>
          Not here. The Studio is a static bundle with no mail server behind it, so this tab cannot read an inbox and
          does not pretend to. What it does is hold the records that make the domain work, and read back what the
          domain publishes — then hand you the link to the inbox that does exist.
        </p>
        <p>
          <a className="btn primary" href={WEBMAIL_URL} target="_blank" rel="noopener noreferrer">
            Open Zoho webmail ↗
          </a>{" "}
          <span className="muted">mail.zoho.eu — EU data centre, which is the one a .co.uk domain is put on.</span>
        </p>
      </div>

      <div className="panel" style={{ marginBottom: "1rem" }}>
        <p className="eyebrow">Your domain: bought at one place, answered by another</p>
        <p>
          <strong>{MAIL_PLACEMENT.registrar}</strong> sold you the name. <strong>{MAIL_PLACEMENT.nameservers}</strong>{" "}
          holds the nameservers, so it holds the records. That means every record below goes in{" "}
          <strong>{MAIL_PLACEMENT.editAt}</strong> — names.co.uk's DNS screen will not be read by anyone.
        </p>
        <p className="muted">{MAIL_PLACEMENT.note}</p>
      </div>

      <h3 style={{ marginTop: "1.2rem" }}>In this order</h3>
      <ol className="steps">
        {MAIL_STEPS.map((step) => (
          <li key={step.title} style={{ marginBottom: ".7rem" }}>
            <strong>{step.title}</strong>
            <br />
            {step.body}
            <br />
            <span className="muted" style={{ fontSize: ".8rem" }}>{step.where}</span>
          </li>
        ))}
      </ol>

      <h3 style={{ marginTop: "1.2rem" }}>The six records</h3>
      <p className="muted" style={{ fontSize: ".85rem" }}>
        Zoho Mail, EU data centre, one domain. Five are fixed text; the DKIM key is generated per account and has to be
        copied from Zoho rather than from here.
      </p>
      <div style={{ overflowX: "auto" }}>
        <table className="webmail-grid">
          <thead>
            <tr>
              <th>Host</th>
              <th>Type</th>
              <th>Priority</th>
              <th>Value</th>
              <th>TTL</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {ZOHO_RECORDS.map((record) => (
              <RecordRow key={`${record.host}-${record.type}-${record.priority ?? 0}`} {...record} />
            ))}
          </tbody>
        </table>
      </div>

      <details style={{ marginTop: ".8rem" }}>
        <summary>Five ways this goes wrong</summary>
        <ul>
          {MAIL_PITFALLS.map((pitfall) => (
            <li key={pitfall}>{pitfall}</li>
          ))}
        </ul>
      </details>

      <h3 style={{ marginTop: "1.4rem" }}>Read it back</h3>
      <p className="muted" style={{ fontSize: ".85rem" }}>
        Four lookups through the same guarded proxy the page audit uses: MX, the domain's TXT, the DKIM selector and
        DMARC. It reads public DNS — the view a stranger's mail server gets. It cannot tell you whether a mailbox
        exists, only whether the records would let mail arrive and prove it is yours.
      </p>
      <p>
        <label htmlFor="webmail-domain" className="muted" style={{ marginRight: ".4rem" }}>Domain</label>
        <input
          id="webmail-domain"
          value={domain}
          onChange={(event) => setDomain(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") void check();
          }}
          style={{ minWidth: 260 }}
        />{" "}
        <button className="btn primary" type="button" onClick={() => void check()} disabled={busy}>
          {busy ? "Looking up…" : "Check the records"}
        </button>
      </p>

      {verdict && (
        <div className="panel">
          <p className="eyebrow">
            {verdict.score === null ? "Nothing read" : `${verdict.score}% of the records we could read are in place`}
          </p>
          <p>{verdict.summary}</p>
          <table className="webmail-grid">
            <thead>
              <tr>
                <th />
                <th>Record</th>
                <th>What the domain publishes</th>
                <th>If it is wrong</th>
              </tr>
            </thead>
            <tbody>
              {verdict.checks.map((check) => (
                <tr key={check.id}>
                  <td title={check.status}>{MARK[check.status]}</td>
                  <td>{check.label}</td>
                  <td style={{ wordBreak: "break-word" }}>{check.evidence}</td>
                  <td className="muted">{check.fix || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {reading && Object.values(reading).every((value) => value === null) && (
            <p className="error" role="alert">
              None of the four lookups came back. That is the proxy or the network, not your DNS — try again, and do
              not read this as a failing domain.
            </p>
          )}
          <p className="muted" style={{ fontSize: ".85rem", marginTop: ".6rem" }}>
            Nothing here proves a message arrives. Two steps do:
          </p>
          <ol>
            {PROOF_STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      )}
      <ZonePanel
        zoneName={domain.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "") || DEFAULT_DOMAIN}
        onApplied={() => void check()}
      />

    </div>
  );
}
