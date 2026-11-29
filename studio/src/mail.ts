/**
 * Mail that lives at a provider, checked through public DNS.
 *
 * The Studio is a static bundle behind a serverless proxy: it has no process that
 * could hold an IMAP connection, so it cannot be a mail client and this file does
 * not pretend otherwise. What it can do honestly is two things:
 *
 *   1. hold the exact records that have to go into the DNS dashboard, so nobody
 *      copies them out of a support article and mistypes a selector;
 *   2. read what the domain actually publishes, through the same guarded
 *      `/api/site?raw=` fetch the page audit uses, pointed at DNS-over-HTTPS.
 *
 * What a pass means: the records are published and look right. What it does not
 * mean: that a mailbox exists, that Zoho accepted the domain, or that mail is
 * arriving. Only a message sent from outside and received proves that, and the
 * tab says so next to the result.
 *
 * The provider facts here are the ones that were checked on 2026-11-20: Zoho
 * Mail's free plan is webmail-only with no IMAP, Lite adds IMAP for about 75p a
 * user a month, and Zoho asks for three MX hosts (10, 20, 50) at the EU data
 * centre for a .co.uk domain. If any of that changes, this file is the place to
 * change it — it is not scraped from the dashboard at runtime.
 */

export type RecordType = "MX" | "TXT" | "CNAME";

export interface DnsRecord {
  /** Host field as the dashboard shows it: `@` for the domain itself. */
  host: string;
  type: RecordType;
  /** What goes in the value/answer field, exactly. */
  value: string;
  ttl: string;
  priority?: number;
  why: string;
}

/** Where the records go, and what is *not* where. */
export const MAIL_PLACEMENT = {
  registrar: "names.co.uk",
  nameservers: "Cloudflare",
  /** The dashboard that actually holds the records, because it holds the zone. */
  editAt: "Cloudflare → sitebuildup.co.uk → DNS → Records",
  note:
    "names.co.uk sold you the name; Cloudflare answers for it. Whichever company holds the nameservers holds the records, so MX, SPF, DKIM and DMARC go in Cloudflare — not in names.co.uk. If names.co.uk's own mailboxes are still switched on, turn them off at names.co.uk, or the two providers will compete for the same MX.",
} as const;

/**
 * Zoho Mail for a UK domain on the EU data centre.
 *
 * `@` is the domain itself. DKIM is the one record nobody can guess: the selector
 * and the key come out of the Zoho control panel, and the key below is a shape,
 * not a real one. The tab prints it as `PASTE-…` so a copy of this file can never
 * be pasted into a live zone.
 */
export const ZOHO_RECORDS: DnsRecord[] = [
  { host: "@", type: "MX", priority: 10, value: "mx.zoho.eu", ttl: "Auto", why: "Primary mail exchanger." },
  { host: "@", type: "MX", priority: 20, value: "mx2.zoho.eu", ttl: "Auto", why: "Zoho's second host; mail is delivered to whichever answers." },
  { host: "@", type: "MX", priority: 50, value: "mx3.zoho.eu", ttl: "Auto", why: "The third host Zoho lists for .eu accounts." },
  { host: "@", type: "TXT", value: "v=spf1 include:zoho.eu ~all", ttl: "Auto", why: "SPF. Exactly one of these may exist on a domain — a second breaks both." },
  { host: "zmail._domainkey", type: "TXT", value: "v=DKIM1; k=rsa; p=PASTE-THE-KEY-ZOHO-GIVES-YOU", ttl: "Auto", why: "DKIM, so Zoho can sign your mail. Copy the key from Zoho → Email Authentication; do not type it." },
  { host: "_dmarc", type: "TXT", value: "v=DMARC1; p=none; rua=mailto:dmarc@sitebuildup.co.uk", ttl: "Auto", why: "DMARC in monitor mode. Move to p=quarantine once the reports are clean." },
];

/** The mistakes that cost people a day, kept where the records are. */
export const MAIL_PITFALLS = [
  "One SPF, never two. A second v=spf1 record on the same name makes receivers treat both as broken.",
  "DMARC lives on _dmarc, not at the root. A v=DMARC1 TXT at @ is ignored and often breaks nothing politely.",
  "MX and TXT cannot be proxied. In Cloudflare they are DNS-only by nature — if a record shows an orange cloud, it is the wrong record type.",
  "The DKIM key is long and wrapped. Copy it whole: a truncated p= fails validation and looks exactly like no DKIM at all.",
  "Do not point MX at Zoho before the mailbox exists. Mail sent into an unverified domain bounces, and bounces are remembered.",
];

export const WEBMAIL_URL = "https://mail.zoho.eu";

/**
 * The order matters and is the part most guides get wrong: the mailbox has to
 * exist before the MX records point at it, or mail bounces into a zone that has
 * nowhere to put it.
 */
export const MAIL_STEPS: { title: string; body: string; where: string }[] = [
  {
    title: "Sign up at Zoho first",
    body:
      "Choose Mail Lite (IMAP, phone app, about 75p a user a month) rather than Free if you want this in a mail app: the free plan is webmail-only. One user is enough to start. You get the mailbox before any DNS changes, so nothing is ever pointed at an inbox that does not exist.",
    where: "zoho.com/mail → Sign up → Mail Lite → 1 user",
  },
  {
    title: "Add the domain in Zoho",
    body:
      "Zoho gives you a TXT value to prove the domain is yours. Add that one record in Cloudflare, click Verify in Zoho, and only then move on — the MX records will not be trusted until the domain is verified.",
    where: "Zoho Mail admin → Domains → Add domain → verification TXT",
  },
  {
    title: "Put the mail records in Cloudflare, not names.co.uk",
    body:
      "Cloudflare holds the nameservers, so it holds the zone. Add the three MX hosts, the single SPF, the DKIM key Zoho generated and DMARC. Leave everything DNS-only (grey cloud): a proxied record cannot carry MX or TXT, and an orange cloud on a mail host breaks it.",
    where: "Cloudflare → sitebuildup.co.uk → DNS → Records",
  },
  {
    title: "Turn off any mailbox names.co.uk still runs",
    body:
      "If names.co.uk issued you mailboxes, their MX records and yours are competing for the same name. Disable their mail service, or the two sets of records will take turns. Nothing about the domain registration changes when you do this.",
    where: "names.co.uk account → Email / Mailboxes → disable",
  },
  {
    title: "Wait, then read the records back",
    body:
      "DNS is cached; an hour is normal, a day is not unusual. The check below reads public DNS, so it is the same view a stranger's mail server gets.",
    where: "This tab → Check the records",
  },
  {
    title: "Send one real message in and out",
    body:
      "Records being right is not the same as mail working. Send from an outside address (a Gmail account) to the new mailbox, reply, and check the reply's headers show SPF, DKIM and DMARC as pass. That is the only evidence that counts.",
    where: "Your own inbox → show original",
  },
];

/**
 * The lookup path.
 *
 * `/api/dns`, not `/api/site?raw=`: the page proxy will not serve a DNS-over-HTTPS
 * response, because it is `application/dns-json` and the guard only passes text it
 * can read. Rather than widen a proxy that fetches arbitrary addresses, the mail
 * tab talks to an endpoint whose upstream is fixed — see `api/dns.ts`.
 */
export const dnsPath = (name: string, type: RecordType): string =>
  `/api/dns?name=${encodeURIComponent(name)}&type=${type}`;

export interface DnsAnswer {
  data: string;
  type: number;
}

/**
 * Pull the answer strings out of a DoH response.
 *
 * dns.google wraps TXT values in quotes and MX values as `10 mx.zoho.eu.`; both
 * are unwrapped here so a comparison is against the value a person would type.
 * A response that is not JSON is reported as unreadable rather than as "no
 * records", because those are very different answers.
 */
export function readAnswers(text: string, type: RecordType): { ok: true; answers: string[]; status: number } | { ok: false; reason: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, reason: "The DNS service did not answer with JSON — the lookup itself failed." };
  }
  const root = parsed as { Status?: number; Answer?: DnsAnswer[]; Comment?: string };
  const status = typeof root.Status === "number" ? root.Status : -1;
  /* 2 is SERVFAIL and 5 is REFUSED: the resolver could not answer. Those are not
     "no record", and reporting them as such would blame the domain for an outage. */
  if (status !== 0 && status !== 3) {
    return { ok: false, reason: `The resolver answered with status ${status}, which means it could not answer rather than that the record is missing.` };
  }
  const wanted = type === "MX" ? 15 : type === "TXT" ? 16 : 5;
  const answers = (root.Answer ?? [])
    .filter((answer) => answer.type === wanted)
    .map((answer) => answer.data);
  const cleaned = answers.map((data) => {
    if (type === "MX") {
      const [priority, host] = data.trim().split(/\s+/, 2);
      return `${priority} ${(host ?? "").replace(/\.$/, "")}`.trim();
    }
    return data.replace(/^"|"$/g, "").replace(/"\s+"/g, "");
  });
  return { ok: true, answers: cleaned.filter(Boolean), status };
}

export type MailStatus = "pass" | "warn" | "fail" | "unknown";

export interface MailCheck {
  id: "mx" | "spf" | "dkim" | "dmarc";
  label: string;
  status: MailStatus;
  evidence: string;
  fix: string;
}

export interface MailReading {
  mx: string[] | null;
  txt: string[] | null;
  dkim: string[] | null;
  dmarc: string[] | null;
}

export interface MailVerdict {
  checks: MailCheck[];
  /** One line for the top of the tab: what stands between this domain and mail. */
  summary: string;
  /** Null when nothing could be read at all, so a score is never invented. */
  score: number | null;
}

const ZOHO_HOSTS = ["mx.zoho.eu", "mx2.zoho.eu", "mx3.zoho.eu", "mx.zoho.com", "mx2.zoho.com", "mx3.zoho.com"];

/**
 * Judge four readings.
 *
 * `null` means "not read" and is treated as unknown, never as a failure — the
 * difference between "you have not added it" and "we could not look" is the whole
 * point of an honest checker.
 */
export function judgeMail(reading: MailReading, domain: string): MailVerdict {
  const checks: MailCheck[] = [];

  const mx = reading.mx;
  if (mx === null) {
    checks.push({ id: "mx", label: "MX — where mail is delivered", status: "unknown", evidence: "Not read.", fix: "Use the check below." });
  } else {
    const hosts = mx.map((entry) => entry.split(/\s+/)[1] ?? "").filter(Boolean);
    const zoho = hosts.filter((host) => ZOHO_HOSTS.includes(host));
    const others = hosts.filter((host) => !ZOHO_HOSTS.includes(host));
    if (hosts.length === 0) {
      checks.push({
        id: "mx",
        label: "MX — where mail is delivered",
        status: "fail",
        evidence: `${domain} publishes no MX record at all, so mail to it is refused or bounces.`,
        fix: "Add mx.zoho.eu (10), mx2.zoho.eu (20) and mx3.zoho.eu (50) in Cloudflare.",
      });
    } else if (zoho.length === 0) {
      checks.push({
        id: "mx",
        label: "MX — where mail is delivered",
        status: "fail",
        evidence: `Mail goes to ${hosts.join(", ")} — not Zoho.`,
        fix: "Either this domain is still on another provider's mail, or names.co.uk's mailboxes are still on. Decide which one should win.",
      });
    } else if (others.length > 0) {
      checks.push({
        id: "mx",
        label: "MX — where mail is delivered",
        status: "warn",
        evidence: `Zoho (${zoho.join(", ")}) shares the MX with ${others.join(", ")}.`,
        fix: "Two providers cannot both own the same mailbox. Remove the records you do not want.",
      });
    } else {
      checks.push({
        id: "mx",
        label: "MX — where mail is delivered",
        status: "pass",
        evidence: `Mail goes to Zoho: ${zoho.join(", ")}.`,
        fix: "",
      });
    }
  }

  const txt = reading.txt;
  const spfRecords = txt === null ? null : txt.filter((entry) => /^v=spf1\b/i.test(entry));
  if (spfRecords === null) {
    checks.push({ id: "spf", label: "SPF — who may send as you", status: "unknown", evidence: "Not read.", fix: "Use the check below." });
  } else if (spfRecords.length === 0) {
    checks.push({
      id: "spf",
      label: "SPF — who may send as you",
      status: "fail",
      evidence: "No SPF record on the domain.",
      fix: "Add one TXT at @: v=spf1 include:zoho.eu ~all",
    });
  } else if (spfRecords.length > 1) {
    checks.push({
      id: "spf",
      label: "SPF — who may send as you",
      status: "fail",
      evidence: `${spfRecords.length} SPF records are published. With more than one, receivers treat SPF as broken and spam-filter the result.`,
      fix: "Merge them into a single record containing include:zoho.eu.",
    });
  } else if (!/include:zoho\.(eu|com)/i.test(spfRecords[0]!)) {
    checks.push({
      id: "spf",
      label: "SPF — who may send as you",
      status: "fail",
      evidence: `One SPF exists but does not authorise Zoho: ${spfRecords[0]}`,
      fix: "Add include:zoho.eu to that same record — do not create a second one.",
    });
  } else {
    checks.push({ id: "spf", label: "SPF — who may send as you", status: "pass", evidence: spfRecords[0]!, fix: "" });
  }

  const dkim = reading.dkim;
  if (dkim === null) {
    checks.push({ id: "dkim", label: "DKIM — the signature on your mail", status: "unknown", evidence: "Not read.", fix: "Use the check below." });
  } else if (dkim.length === 0) {
    checks.push({
      id: "dkim",
      label: "DKIM — the signature on your mail",
      status: "fail",
      evidence: "Nothing published at zmail._domainkey.",
      fix: "Copy the DKIM key out of Zoho → Email Authentication into a TXT at zmail._domainkey. The selector may differ per account — use the one Zoho prints.",
    });
  } else if (!dkim.some((entry) => /v=DKIM1/i.test(entry))) {
    checks.push({
      id: "dkim",
      label: "DKIM — the signature on your mail",
      status: "fail",
      evidence: `A TXT exists at zmail._domainkey but is not a DKIM key: ${dkim[0]}`,
      fix: "Replace it with the full v=DKIM1; k=rsa; p=… value from Zoho, in one TXT record.",
    });
  } else if (dkim.some((entry) => /p=PASTE-/i.test(entry))) {
    checks.push({
      id: "dkim",
      label: "DKIM — the signature on your mail",
      status: "fail",
      evidence: "The key on the domain is the placeholder from this file, not a real one.",
      fix: "Paste the key Zoho generated.",
    });
  } else {
    checks.push({
      id: "dkim",
      label: "DKIM — the signature on your mail",
      status: "pass",
      evidence: `A DKIM key is published (${dkim[0]!.slice(0, 18)}…, ${dkim[0]!.length} characters).`,
      fix: "",
    });
  }

  const dmarc = reading.dmarc;
  if (dmarc === null) {
    checks.push({ id: "dmarc", label: "DMARC — what to do when SPF or DKIM fails", status: "unknown", evidence: "Not read.", fix: "Use the check below." });
  } else if (!dmarc.some((entry) => /^v=DMARC1\b/i.test(entry))) {
    checks.push({
      id: "dmarc",
      label: "DMARC — what to do when SPF or DKIM fails",
      status: "fail",
      evidence: dmarc.length ? `_dmarc exists but is not a DMARC policy: ${dmarc[0]}` : "Nothing published at _dmarc.",
      fix: "Add TXT at _dmarc: v=DMARC1; p=none; rua=mailto:dmarc@your-domain. Monitor first, then tighten.",
    });
  } else {
    const policy = /p=(none|quarantine|reject)/i.exec(dmarc[0]!)?.[1]?.toLowerCase();
    checks.push({
      id: "dmarc",
      label: "DMARC — what to do when SPF or DKIM fails",
      status: policy === "none" ? "warn" : "pass",
      evidence:
        policy === "none"
          ? "Published in monitor mode (p=none): reports arrive, nothing is enforced."
          : `Published with p=${policy}.`,
      fix: policy === "none" ? "Once the reports look clean, move to p=quarantine." : "",
    });
  }

  const counted = checks.filter((check) => check.status !== "unknown");
  const passing = counted.filter((check) => check.status === "pass").length;
  const failing = checks.filter((check) => check.status === "fail").length;
  const warnings = checks.filter((check) => check.status === "warn").length;
  const score = counted.length === 0 ? null : Math.round((passing / counted.length) * 100);
  const summary =
    counted.length === 0
      ? "Nothing could be read, so nothing is claimed."
      : failing > 0
        ? `${failing} of ${checks.length} records will stop mail working or damage deliverability.`
        : warnings > 0
          ? `All four records are published; ${warnings} ${warnings === 1 ? "is" : "are"} set up to monitor rather than enforce.`
          : "All four records are published and enforceable — SPF, DKIM and DMARC all present.";
  return { checks, summary, score };
}

/** The two things a person should try before believing any of this. */
export const PROOF_STEPS = [
  "Send from a Gmail or Outlook address to the new mailbox. If it arrives, MX is right.",
  "Reply from the mailbox and open the reply's headers: look for spf=pass, dkim=pass, dmarc=pass for your domain.",
];
