/**
 * The one place a Cloudflare token is used: adding a mail record that is not there.
 *
 * Why an endpoint at all: a token that can edit DNS must never reach the browser.
 * It lives on the deployment as `CLOUDFLARE_API_TOKEN` and is used here, once.
 *
 * What it will not do, and why each refusal is here rather than in a dashboard
 * warning nobody reads:
 *
 *   - it does not edit or replace a record. If a record of the same name and type
 *     exists, the answer is "delete it in the dashboard first" — because creating
 *     a second MX or a second SPF beside the first breaks mail silently.
 *   - it does not write A, AAAA, NS or anything that moves a site. Those types are
 *     refused by name in `src/zone.ts`.
 *   - it does not proxy anything. Mail hosts must be DNS-only.
 *   - it does not send without `confirm: true`. Without it, the response is the dry
 *     run: the exact payloads Cloudflare would receive, and `sent: false`.
 *
 * The token needs one permission: Zone → DNS → Edit, on this zone only. Anything
 * wider is a token that can move the domain if it leaks.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import { actionAuthorized } from "./actionAuth.js";
import { clientKey, createLimiter, retryAfterSeconds } from "../src/rateLimit.js";
import {
  checkRecord,
  planZone,
  readZoneRecords,
  summarisePlan,
  type CheckedRecord,
  type RecordSpec,
  type ZoneRecord,
} from "../src/zone.js";

const API = "https://api.cloudflare.com/client/v4";
const TIMEOUT_MS = 10_000;
const MAX_RECORDS = 8;

const readsPerVisitor = createLimiter({ limit: 30, windowMs: 60_000 });
/** Writes are the scarce thing: a person adds six records once, not sixty. */
const writesPerVisitor = createLimiter({ limit: 12, windowMs: 60_000 });

const json = (res: ServerResponse, status: number, body: unknown, cache = "no-store") => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", cache);
  res.end(JSON.stringify(body));
};

const token = (): string => (process.env.CLOUDFLARE_API_TOKEN ?? "").trim();
const zoneName = (): string => (process.env.CLOUDFLARE_ZONE_NAME ?? "sitebuildup.co.uk").trim().toLowerCase();
const zoneIdFromEnv = (): string => (process.env.CLOUDFLARE_ZONE_ID ?? "").trim();

const NO_TOKEN = [
  "No Cloudflare token is set on this deployment, so no record can be added from here.",
  "",
  "Add CLOUDFLARE_API_TOKEN to the studio project in Vercel (Settings → Environment Variables →",
  "Production, Sensitive), with a token that has exactly one permission: Zone → DNS → Edit on this",
  "zone. Redeploy afterwards: a changed variable does not reach an existing deployment.",
  "",
  "Until then the records in this tab are still correct — paste them into Cloudflare by hand.",
].join("\n");

interface CfAnswer {
  success?: boolean;
  errors?: { code?: number; message?: string }[];
  result?: unknown;
  result_info?: unknown;
}

/** One call to Cloudflare, with its own words when it refuses. */
async function call(path: string, init: RequestInit = {}): Promise<{ ok: true; body: CfAnswer } | { ok: false; status: number; error: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${API}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${token()}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });
    const text = await response.text();
    let body: CfAnswer = {};
    try {
      body = JSON.parse(text) as CfAnswer;
    } catch {
      /* Not JSON: reported as the status, not as an empty answer. */
      return { ok: false, status: response.status, error: `Cloudflare answered ${response.status} with something that is not JSON.` };
    }
    if (!response.ok || body.success === false) {
      const detail = (body.errors ?? []).map((error) => error.message).filter(Boolean).join("; ");
      return {
        ok: false,
        status: response.status,
        error: detail || `Cloudflare answered ${response.status}.`,
      };
    }
    return { ok: true, body };
  } catch (problem) {
    const aborted = problem instanceof Error && problem.name === "AbortError";
    return { ok: false, status: aborted ? 504 : 502, error: aborted ? "Cloudflare took too long to answer." : "Cloudflare could not be reached." };
  } finally {
    clearTimeout(timer);
  }
}

interface Zone {
  id: string;
  name: string;
}

async function resolveZone(): Promise<{ ok: true; zone: Zone } | { ok: false; status: number; error: string }> {
  const pinned = zoneIdFromEnv();
  if (pinned) return { ok: true, zone: { id: pinned, name: zoneName() } };
  const answer = await call(`/zones?name=${encodeURIComponent(zoneName())}`);
  if (!answer.ok) return answer;
  const list = Array.isArray(answer.body.result) ? (answer.body.result as { id?: unknown; name?: unknown }[]) : [];
  const found = list.find((entry) => typeof entry.id === "string");
  if (!found?.id) {
    return {
      ok: false,
      status: 404,
      error: `The token cannot see a zone called ${zoneName()}. Either it is scoped to a different zone, or CLOUDFLARE_ZONE_NAME is wrong.`,
    };
  }
  return { ok: true, zone: { id: String(found.id), name: String(found.name ?? zoneName()) } };
}

async function listRecords(zoneId: string): Promise<{ ok: true; records: ZoneRecord[] } | { ok: false; status: number; error: string }> {
  const answer = await call(`/zones/${encodeURIComponent(zoneId)}/dns_records?per_page=200`);
  if (!answer.ok) return answer;
  return { ok: true, records: readZoneRecords(answer.body) };
}

async function verifyToken(): Promise<{ ok: true; status: string; id: string } | { ok: false; status: number; error: string }> {
  const answer = await call("/user/tokens/verify");
  if (!answer.ok) {
    return {
      ok: false,
      status: 401,
      error: `Cloudflare refused the token: ${answer.error}. A token needs Zone → DNS → Edit (and Zone → Zone → Read if no zone id is pinned).`,
    };
  }
  const result = (answer.body.result ?? {}) as { status?: unknown; id?: unknown };
  return { ok: true, status: String(result.status ?? "active"), id: String(result.id ?? "") };
}

async function readBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const buffer = Buffer.from(chunk);
    size += buffer.byteLength;
    if (size > 64_000) throw new Error("too large");
    chunks.push(buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (!token()) {
    json(res, 503, { ok: false, error: NO_TOKEN, configured: false });
    return;
  }

  if (req.method === "GET") {
    const allowed = readsPerVisitor.check(clientKey(req.headers));
    if (!allowed.allowed) {
      res.setHeader("Retry-After", retryAfterSeconds(allowed));
      json(res, 429, { ok: false, error: "Too many reads. Wait a minute." });
      return;
    }

    const verified = await verifyToken();
    if (!verified.ok) {
      json(res, verified.status, { ok: false, error: verified.error, configured: true });
      return;
    }
    const zone = await resolveZone();
    if (!zone.ok) {
      json(res, zone.status, { ok: false, error: zone.error, configured: true });
      return;
    }
    const listed = await listRecords(zone.zone.id);
    json(res, 200, {
      ok: true,
      configured: true,
      token: { status: verified.status, id: verified.id },
      zone: zone.zone,
      /* Only the records a mail plan can care about: MX anywhere, and TXT at the
         apex, at _dmarc, or under _domainkey. A zone with 60 records is not a list
         anybody reads. */
      records: listed.ok
        ? listed.records.filter(
            (record) =>
              record.type === "MX" ||
              (record.type === "TXT" &&
                (record.name === zone.zone.name || record.name.startsWith("_dmarc.") || record.name.includes("_domainkey."))),
          )
        : [],
      recordsReadable: listed.ok,
      recordsError: listed.ok ? "" : listed.error,
    });
    return;
  }

  if (req.method !== "POST") {
    json(res, 405, { ok: false, error: "Use GET to read the zone, or POST to dry run and to add a record." });
    return;
  }

  const allowed = writesPerVisitor.check(clientKey(req.headers));
  if (!allowed.allowed) {
    res.setHeader("Retry-After", retryAfterSeconds(allowed));
    json(res, 429, { ok: false, error: "Too many writes. Wait a minute." });
    return;
  }

  let payload: { records?: unknown; confirm?: unknown };
  try {
    payload = (await readBody(req)) as { records?: unknown; confirm?: unknown };
  } catch (problem) {
    const tooLarge = problem instanceof Error && problem.message === "too large";
    json(res, tooLarge ? 413 : 400, {
      ok: false,
      error: tooLarge
        ? "That body was over 64 KB. Six records take about 2 KB."
        : 'Send JSON like {"records":[{"host":"@","type":"MX","value":"mx.zoho.eu","priority":10}]}. Without "confirm": true nothing is sent.',
    });
    return;
  }

  const asked = Array.isArray(payload.records) ? payload.records : [];
  if (asked.length === 0) {
    json(res, 400, { ok: false, error: "No records were sent. Send at least one in records[]." });
    return;
  }
  if (asked.length > MAX_RECORDS) {
    json(res, 400, { ok: false, error: `At most ${MAX_RECORDS} records at a time. Mail needs six; a request for more is not this endpoint's job.` });
    return;
  }
  const confirm = payload.confirm === true;
  if (confirm && !actionAuthorized(req)) {
    json(res, 401, { ok: false, error: "A valid Studio action token is required to write DNS records." });
    return;
  }

  const verified = await verifyToken();
  if (!verified.ok) {
    json(res, verified.status, { ok: false, error: verified.error, sent: false });
    return;
  }
  const zone = await resolveZone();
  if (!zone.ok) {
    json(res, zone.status, { ok: false, error: zone.error, sent: false });
    return;
  }
  const listed = await listRecords(zone.zone.id);
  if (!listed.ok) {
    /* Without the current records there is no way to know whether this would
       duplicate one, so nothing is sent. */
    json(res, listed.status, { ok: false, error: `The zone's records could not be read, so nothing was sent: ${listed.error}`, sent: false });
    return;
  }

  const checked: CheckedRecord[] = [];
  const refused: { host: string; type: string; reason: string }[] = [];
  for (const raw of asked) {
    const spec = (raw ?? {}) as RecordSpec;
    const check = checkRecord(spec, zone.zone.name);
    if (check.ok) checked.push(check.record);
    else refused.push({ host: check.host, type: String(spec.type ?? ""), reason: check.reason });
  }

  const plan = planZone(checked, listed.records, zone.zone.name);
  const summary = summarisePlan(plan);

  const results: {
    host: string;
    name: string;
    type: string;
    status: "created" | "exists" | "refused" | "failed";
    detail: string;
    payload: Record<string, unknown>;
    id?: string;
  }[] = [
    ...plan.map((entry) => ({
      host: entry.record.host,
      name: entry.record.name,
      type: entry.record.type,
      status: entry.state === "missing" ? ("created" as const) : ("exists" as const),
      detail:
        entry.state === "missing"
          ? confirm
            ? "Sending…"
            : "Would be added."
          : entry.state === "present"
            ? "Already in the zone. Nothing to send."
            : `${entry.found} Nothing is sent while a record of this name and type exists — delete the old one in the dashboard first, or you would end up with two.`,
      payload: entry.payload,
    })),
    ...refused.map((entry) => ({
      host: entry.host,
      name: entry.host,
      type: entry.type,
      status: "refused" as const,
      detail: entry.reason,
      payload: {},
    })),
  ];

  if (!confirm) {
    json(res, 200, {
      ok: true,
      sent: false,
      confirmed: false,
      dryRun: true,
      zone: zone.zone,
      summary,
      results,
      note: "Nothing was sent. This is what would be sent; add \"confirm\": true to send the records marked 'Would be added'.",
    });
    return;
  }

  /* Only the ones that are actually missing go out: an existing record is never
     edited and never duplicated. */
  const sendable = plan.filter((entry) => entry.state === "missing");
  if (sendable.length === 0) {
    json(res, 200, { ok: true, sent: false, confirmed: true, zone: zone.zone, summary, results, note: "Nothing needed sending." });
    return;
  }

  for (const entry of sendable) {
    const result = results.find((item) => item.name === entry.record.name && item.type === entry.record.type);
    const answer = await call(`/zones/${encodeURIComponent(zone.zone.id)}/dns_records`, {
      method: "POST",
      body: JSON.stringify(entry.payload),
    });
    if (result) {
      if (answer.ok) {
        const created = (answer.body.result ?? {}) as { id?: unknown };
        result.status = "created";
        result.detail = "Added.";
        result.id = typeof created.id === "string" ? created.id : "";
      } else {
        result.status = "failed";
        result.detail = answer.error;
      }
    }
  }

  json(res, 200, {
    ok: true,
    sent: true,
    confirmed: true,
    zone: zone.zone,
    summary,
    results,
    note: "DNS takes a minute or two to publish. Press Check the records afterwards — that reads public DNS, which is the view a stranger's mail server gets.",
  });
}
