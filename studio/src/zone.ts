/**
 * The rules for touching a Cloudflare zone — the part that has to be testable.
 *
 * A token that can edit DNS can also point the domain somewhere else, mail to a
 * stranger, and the certificate with it. So the endpoint that holds the token is
 * given exactly one job: create a mail record that this file agrees is a mail
 * record. Everything else is refused here, in pure functions, before a request is
 * built — a rule that only exists inside the handler is a rule nobody can test.
 *
 * The shape of the promise:
 *
 *   - only MX, TXT and CNAME are writable. A, AAAA, NS, SRV and everything else
 *     are refused by name, because those are the records that move a site.
 *   - a record must belong to the zone: the apex for MX and TXT, a name inside the
 *     zone for TXT and CNAME. A CNAME at the apex is refused (it cannot exist).
 *   - nothing is ever proxied. MX and TXT cannot be, and a proxied CNAME would
 *     hide the mail host behind Cloudflare.
 *   - nothing is sent without `confirm: true`. The dry run returns the exact
 *     payload Cloudflare would receive, so the person clicking can read it first.
 */

export type WritableType = "MX" | "TXT" | "CNAME";

/** The types that would let a stolen token move a website, named so they can be refused clearly. */
export const FORBIDDEN_TYPES = ["A", "AAAA", "NS", "SRV", "CAA", "PTR", "SOA", "DNSKEY", "DS"] as const;

export interface RecordSpec {
  /** As the dashboard shows it: `@` for the zone itself, or a name inside the zone. */
  host: string;
  type: WritableType | string;
  value: string;
  priority?: number;
}

export interface ZoneRecord {
  id: string;
  name: string;
  type: string;
  content: string;
  priority: number | null;
  proxied: boolean;
}

export interface CheckedRecord {
  host: string;
  /** The absolute name, which is what Cloudflare stores and what DNS answers. */
  name: string;
  type: WritableType;
  content: string;
  priority: number | null;
}

export type Check =
  | { ok: true; record: CheckedRecord }
  | { ok: false; host: string; reason: string };

const HOSTNAME = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i;
const LABEL = /^[a-z0-9_]([a-z0-9_-]*[a-z0-9_])?$/i;

export const cleanHost = (host: string): string => host.trim().toLowerCase().replace(/\.$/, "");

/** `@` and the bare zone both mean the apex; everything else is relative to it. */
export function absolute(host: string, zone: string): string {
  const clean = cleanHost(host);
  const base = cleanHost(zone);
  if (clean === "" || clean === "@" || clean === base) return base;
  return clean.endsWith(`.${base}`) ? clean : `${clean}.${base}`;
}

/**
 * One record, checked. The `host` on the way back in is what the caller wrote, so
 * an error message can quote it.
 */
export function checkRecord(spec: RecordSpec, zone: string): Check {
  const host = cleanHost(spec.host);
  const type = String(spec.type ?? "").trim().toUpperCase();

  if ((FORBIDDEN_TYPES as readonly string[]).includes(type)) {
    return {
      ok: false,
      host,
      reason: `${type} records are not writable from here. This endpoint adds mail records only — an ${type} record is how a domain gets moved, and that stays a deliberate act in the dashboard.`,
    };
  }
  if (type !== "MX" && type !== "TXT" && type !== "CNAME") {
    return { ok: false, host, reason: `Only MX, TXT and CNAME can be written from here. "${type || "(none)"}" cannot.` };
  }

  const name = absolute(host, zone);
  const base = cleanHost(zone);
  /* Every name is made absolute against the zone, so nothing can land outside it:
     a name pasted from somewhere else becomes a subdomain of this zone rather
     than a record in another one. The check below is the proof, not the promise. */
  if (name !== base && !name.endsWith(`.${base}`)) {
    return { ok: false, host, reason: `"${host}" is not inside ${base}. A token scoped to this zone cannot write it, and should not be asked to.` };
  }
  for (const label of name.split(".")) {
    if (!LABEL.test(label)) return { ok: false, host, reason: `"${name}" is not a valid DNS name.` };
  }

  const value = String(spec.value ?? "").trim();
  if (!value) return { ok: false, host, reason: "A record needs a value." };

  if (type === "MX") {
    if (name !== base) return { ok: false, host, reason: "An MX record belongs on the domain itself, not on a subdomain of it." };
    const target = value.replace(/\.$/, "");
    if (!HOSTNAME.test(target)) return { ok: false, host, reason: `"${value}" is not a mail host name.` };
    const priority = typeof spec.priority === "number" ? spec.priority : Number.parseInt(String(spec.priority ?? ""), 10);
    if (!Number.isInteger(priority) || priority < 0 || priority > 65_535) {
      return { ok: false, host, reason: "An MX record needs a priority between 0 and 65535 (Zoho uses 10, 20 and 50)." };
    }
    return { ok: true, record: { host, name, type, content: target, priority } };
  }

  if (type === "CNAME") {
    if (name === base) return { ok: false, host, reason: "A CNAME cannot sit on the domain itself — it would have to replace the zone's own records." };
    const target = value.replace(/\.$/, "");
    if (!HOSTNAME.test(target)) return { ok: false, host, reason: `"${value}" is not a host name.` };
    return { ok: true, record: { host, name, type, content: target, priority: null } };
  }

  /* TXT: Cloudflare splits a long value into 255-character strings itself, so the
     ceiling here is about refusing a paste rather than about DNS. */
  if (value.length > 2048) return { ok: false, host, reason: "That TXT value is longer than 2048 characters. A DKIM key is usually under 800; a 4000-character value is a paste that went wrong." };
  return { ok: true, record: { host, name, type: "TXT", content: value, priority: null } };
}

/** Exactly what Cloudflare would be sent — shown in the dry run, never invented later. */
export function payloadFor(record: CheckedRecord, zone: string): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    type: record.type,
    name: absolute(record.name, zone),
    content: record.content,
    ttl: 1,
    proxied: false,
    comment: "Added from the Studio's Webmail tab",
  };
  if (record.type === "MX") payload.priority = record.priority ?? 10;
  return payload;
}

/** Cloudflare's answer, narrowed to the fields the tab shows. */
export function readZoneRecords(body: unknown): ZoneRecord[] {
  const root = body as { result?: unknown; result_info?: unknown };
  const list = Array.isArray(root?.result) ? root.result : [];
  const out: ZoneRecord[] = [];
  for (const item of list) {
    const record = item as { id?: unknown; name?: unknown; type?: unknown; content?: unknown; priority?: unknown; proxied?: unknown };
    if (typeof record.name !== "string" || typeof record.type !== "string") continue;
    out.push({
      id: typeof record.id === "string" ? record.id : "",
      name: record.name.toLowerCase(),
      type: record.type.toUpperCase(),
      content: typeof record.content === "string" ? record.content : "",
      priority: typeof record.priority === "number" ? record.priority : null,
      proxied: record.proxied === true,
    });
  }
  return out;
}

export type RecordState = "present" | "differs" | "missing" | "unknown";

export interface PlanEntry {
  record: CheckedRecord;
  state: RecordState;
  /** What the zone has now for that name and type, in a sentence. */
  found: string;
  /** The payload the dry run would send. */
  payload: Record<string, unknown>;
}

const sameValue = (record: CheckedRecord, existing: ZoneRecord): boolean => {
  const a = record.content.replace(/\.$/, "").toLowerCase();
  const b = existing.content.replace(/\.$/, "").toLowerCase();
  if (record.type === "TXT") return a === b;
  return a === b && (record.type !== "MX" || record.priority === existing.priority);
};

/**
 * What would change, per record.
 *
 * `unknown` means the zone could not be listed, and is kept apart from `missing`
 * for the same reason the mail check keeps them apart: "you have not added it" and
 * "we could not look" lead to different next steps, and only one of them means
 * pressing the button.
 */
export function planZone(records: CheckedRecord[], existing: ZoneRecord[] | null, zone: string): PlanEntry[] {
  return records.map((record) => {
    const payload = payloadFor(record, zone);
    if (existing === null) {
      return { record, state: "unknown", found: "The zone's records could not be read.", payload };
    }
    const forName = existing.filter((entry) => entry.name === record.name && entry.type === record.type);
    if (forName.length === 0) {
      return { record, state: "missing", found: "Not in the zone.", payload };
    }
    const match = forName.find((entry) => sameValue(record, entry));
    if (match) {
      return { record, state: "present", found: `Already there: ${describe(match)}`, payload };
    }
    return { record, state: "differs", found: `The zone has ${forName.map(describe).join(", ")} instead.`, payload };
  });
}

const describe = (entry: ZoneRecord): string =>
  `${entry.type} ${entry.content}${entry.type === "MX" ? ` (priority ${entry.priority ?? "—"})` : ""}${entry.proxied ? " — proxied, which is wrong for mail" : ""}`;

/** One line for the top of the section. */
export function summarisePlan(plan: PlanEntry[]): { missing: number; differs: number; present: number; unknown: number; sentence: string } {
  const count = (state: RecordState) => plan.filter((entry) => entry.state === state).length;
  const missing = count("missing");
  const differs = count("differs");
  const present = count("present");
  const unknown = count("unknown");
  const sentence =
    unknown > 0 && plan.length === unknown
      ? "The zone has not been read, so nothing is claimed about it."
      : missing === 0 && differs === 0
        ? `Every record is already in the zone${present > 0 ? ` (${present} of ${plan.length})` : ""}. Nothing needs sending.`
        : `${missing} missing and ${differs} different out of ${plan.length}. Each one can be sent on its own.`;
  return { missing, differs, present, unknown, sentence };
}

/**
 * A new record and an existing one on the same name would be a duplicate MX or a
 * second SPF — so the tab asks before replacing rather than adding beside.
 */
export const CONFLICT_NOTE: Record<Exclude<RecordState, "missing" | "unknown">, string> = {
  present: "Already correct. Nothing to send.",
  differs: "Sending this adds it beside what is there unless the old one is removed in the dashboard. For MX that means two providers; for SPF it means broken SPF. Delete the old record first.",
};
