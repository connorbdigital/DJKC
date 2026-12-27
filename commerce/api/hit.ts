/**
 * One page view, counted where nobody can be identified.
 *
 * A POST is a beacon from a page: `{ "path": "/product/oak-shelf.html" }`, or just
 * the path as plain text. It always answers 204 — a reader who is closing the tab
 * cannot act on an error, and a counter that takes the page down with it is worse
 * than no counter. A GET answers about the counter itself: whether anything is
 * being recorded, and the last week's totals.
 *
 * Nothing is stored but integers per day: the page and the day, and — when a
 * beacon names one instead — a funnel event from the allowlist in
 * `src/visits.ts` (add_to_basket, begin_checkout, search_no_results…), counted
 * instead of a view. No cookie is
 * set, no address is kept, and the user agent is read once to drop the obvious
 * crawlers and then thrown away.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import { kvConfig, kvCommand } from "../src/orderStore.js";
import { countableEvent, countablePath, kvVisits, looksAutomated, memoryVisits, type VisitCounter } from "../src/visits.js";

const json = (res: ServerResponse, status: number, body: unknown) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
};

const readBody = async (req: IncomingMessage): Promise<string> => {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    /* A beacon is a hundred bytes. Anything larger is not a page view. */
    if (size > 2_048) break;
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
};

const counterFor = (env: NodeJS.ProcessEnv): { counter: VisitCounter; store: "kv" | "memory" } => {
  const config = kvConfig(env);
  if (config) return { counter: kvVisits((args) => kvCommand(config, args)), store: "kv" };
  return { counter: memoryVisits(), store: "memory" };
};

const pathFrom = (raw: string): unknown => {
  const text = raw.trim();
  if (!text) return null;
  if (text.startsWith("{")) {
    try {
      return (JSON.parse(text) as { path?: unknown }).path;
    } catch {
      return null;
    }
  }
  return text;
};

const eventFrom = (raw: string): unknown => {
  const text = raw.trim();
  if (!text.startsWith("{")) return null;
  try {
    return (JSON.parse(text) as { event?: unknown }).event;
  } catch {
    return null;
  }
};

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  res.setHeader("X-Counted-As", "page-view, no identifier");

  if (req.method === "GET") {
    const { counter, store } = counterFor(process.env);
    const totals = await counter.totals(Date.now(), 7);
    const events = await counter.eventTotals(Date.now(), 7);
    json(res, 200, {
      ok: true,
      recording: store === "kv",
      store,
      /* Said plainly, because "recording: false" is the answer a demo shop gives
         and the totals are then a memory that a cold start forgets. */
      note:
        store === "kv"
          ? "Page views are counted in KV: two integers a day, no identifier."
          : "No store is configured on this deployment, so nothing survives this instance. Set KV_REST_API_URL and KV_REST_API_TOKEN to keep the count.",
      totals,
      /* The named funnel events, summed over the same week: how often baskets
         were started, emptied, taken to checkout, and searches found nothing. */
      events,
    });
    return;
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    json(res, 405, { ok: false, error: "POST a page path, or GET for the counter's state." });
    return;
  }

  const raw = await readBody(req);
  const path = countablePath(pathFrom(raw));
  const event = countableEvent(eventFrom(raw));
  const agent = req.headers["user-agent"];
  const automated = looksAutomated(Array.isArray(agent) ? agent[0] : agent);
  const skipped = !path && !event ? "not a page" : automated ? "automated" : null;

  if (!skipped && (path || event)) {
    const { counter } = counterFor(process.env);
    /* A named event is counted instead of a page view: the beacon carrying it
       is not a view, and counting both would flatter the traffic. */
    if (event) await counter.recordEvent(event, Date.now());
    else if (path) await counter.record(path, Date.now());
  }

  res.statusCode = 204;
  res.setHeader("Cache-Control", "no-store");
  res.end();
}
