/**
 * `POST /api/referrer` — one arrival from an AI assistant, counted.
 *
 * The page sends `{ page, referrer }`; the server decides whether the referrer is
 * one of the assistants it knows and, if it is, increments a counter in KV. It
 * stores a source and a date and nothing else, which is why there is no cookie and
 * nothing to ask permission for. A page that is not from an assistant is not
 * recorded at all — the browser only sends the beacon for the hosts in the table
 * in `src/referrer.ts`, and the server checks again rather than trusting it.
 *
 * `GET /api/referrer` answers with the last seven days, summed by source. It is
 * public and it is deliberately aggregate-only: no paths, no orders, no times.
 * Attribution per order lives on the order itself (see `api/stripe-webhook.ts`),
 * because that is the number that decides whether any of this is worth doing.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import { kvConfig, kvCommand } from "../src/orderStore.js";
import { aiSourceFrom, aiSourceFromHint, kvCounter, memoryCounter, type AiSource } from "../src/referrer.js";

const json = (res: ServerResponse, status: number, body: unknown): void => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
};

const readBody = async (req: IncomingMessage): Promise<string> => {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk as Buffer));
  return Buffer.concat(chunks).toString("utf8");
};

/* `sendBeacon` posts a Blob with a text/plain content type, so the body is read
   and parsed rather than trusted to arrive as JSON. 2 kB is all this endpoint
   can legitimately need; anything larger is not a referrer. */
const MAX_BODY = 2_048;

/** Fallback used when no store is configured: the counts work for the life of the instance. */
const demo = memoryCounter();

const counter = () => {
  const config = kvConfig(process.env as Record<string, string | undefined>);
  if (!config) return { counter: demo, store: "memory" as const };
  return { counter: kvCounter((args) => kvCommand(config, args)), store: "kv" as const };
};

async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const { counter: counts, store } = counter();

  if (req.method === "GET") {
    const now = Date.now();
    const week = await counts.read(now, 7);
    json(res, 200, {
      ok: true,
      store,
      source: "server-side count, no cookies",
      days: 7,
      total: week.reduce((sum, entry) => sum + entry.count, 0),
      bySource: week,
      /* Said out loud, because a zero here means "nobody arrived" only if a store
         exists; with no store it means "this instance has not been running long". */
      note: store === "memory" ? "No KV store configured, so these counts reset with the function." : undefined,
    });
    return;
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    json(res, 405, { ok: false, error: "POST an arrival, or GET for the last seven days." });
    return;
  }

  const raw = await readBody(req);
  if (raw.length > MAX_BODY) {
    json(res, 413, { ok: false, error: "That is not a referrer." });
    return;
  }

  let payload: { referrer?: unknown; src?: unknown; page?: unknown };
  try {
    payload = JSON.parse(raw || "{}") as typeof payload;
  } catch {
    json(res, 400, { ok: false, error: 'Send JSON like {"referrer":"https://chatgpt.com/"}' });
    return;
  }

  const url = new URL(req.url ?? "/", "http://localhost");
  const source: AiSource | null =
    aiSourceFrom(payload.referrer) ?? aiSourceFromHint(payload.src) ?? aiSourceFromHint(url.searchParams.get("src"));

  /* A page view from anywhere else is the normal case, not an error: answer 204
     quietly so a beacon never fills a console with red. */
  if (!source) {
    res.statusCode = 204;
    res.end();
    return;
  }

  await counts.hit(source, Date.now());
  json(res, 200, { ok: true, counted: source, store });
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    await handle(req, res);
  } catch (problem) {
    if (res.headersSent) return;
    json(res, 500, {
      ok: false,
      error: `The referrer counter failed: ${problem instanceof Error ? problem.message : String(problem)}`,
    });
  }
}
