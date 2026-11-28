/**
 * `GET /api/go?r=aosom&p=bamboo-folding-shelf-rack` — one tracked hop out.
 *
 * The query carries ids, never the destination alone: the URL a visitor is sent
 * to is built here, against the retailer's own hosts, so this endpoint cannot be
 * used as an open redirect. Clicks are counted in the same KV the orders use —
 * and a missing counter never blocks the redirect.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import { clickKey, handleAffiliateClick } from "../src/affiliateClick.js";
import { kvConfig } from "../src/orderStore.js";

const kvIncrement = async (key: string): Promise<void> => {
  const config = kvConfig(process.env as Record<string, string | undefined>);
  if (!config) return;
  await fetch(config.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(["INCR", key]),
    signal: AbortSignal.timeout(3_000),
  });
};

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const result = await handleAffiliateClick({
    search: (req.url ?? "").split("?")[1] ?? "",
    env: process.env as Record<string, string | undefined>,
    record: (click) => kvIncrement(clickKey(click)),
  });

  res.statusCode = result.status;
  for (const [name, value] of Object.entries(result.headers)) res.setHeader(name, value);

  if (result.status === 302) {
    /* A redirect has no body worth sending, and a body is a thing to cache. */
    res.setHeader("Content-Length", "0");
    res.end();
    return;
  }
  res.end(JSON.stringify(result.body));
}
