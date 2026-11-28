/**
 * Where an order lives between two requests.
 *
 * A serverless function has no memory, so the order has to sit somewhere both
 * the webhook and the admin queue can reach. The interface is two reads and one
 * write — deliberately small, because everything else about an order is a pure
 * function in `orders.ts`.
 *
 * Two implementations:
 *
 *  - `memoryStore()` for tests and for the demo, which is the same code path
 *    with a Map instead of a network.
 *  - `kvStore()` against Upstash Redis over REST, which is what Vercel's KV
 *    marketplace gives you and which needs no client library, no connection pool
 *    and no cold-start reconnect.
 *
 * The shop works with no store configured only in the sense that it cannot take
 * money: a webhook that cannot record what happened must fail loudly (503) rather
 * than answer 200 and let Stripe believe the order was saved.
 */
import type { Order } from "./orders.js";

export interface OrderStore {
  get(orderId: string): Promise<Order | null>;
  /** Writes the order and the payment-intent index in one place. */
  put(order: Order): Promise<void>;
  /** Refunds arrive with a payment intent and no order id. */
  findByPaymentIntent(paymentIntentId: string): Promise<Order | null>;
  /**
   * The fulfilment queue: recent orders, newest first. Not a report — there is
   * no query language here, and a shop with enough orders to need one has
   * outgrown this file.
   */
  list(limit?: number): Promise<Order[]>;
}

export function memoryStore(seed: Order[] = []): OrderStore & { all(): Order[] } {
  const orders = new Map<string, Order>(seed.map((order) => [order.id, order]));
  const intents = new Map<string, string>();
  for (const order of seed) if (order.paymentIntentId) intents.set(order.paymentIntentId, order.id);

  return {
    async get(orderId) {
      return orders.get(orderId) ?? null;
    },
    async put(order) {
      orders.set(order.id, order);
      if (order.paymentIntentId) intents.set(order.paymentIntentId, order.id);
    },
    async findByPaymentIntent(paymentIntentId) {
      const id = intents.get(paymentIntentId);
      return id ? (orders.get(id) ?? null) : null;
    },
    async list(limit = 50) {
      return [...orders.values()].sort((a, b) => b.createdAt - a.createdAt).slice(0, limit);
    },
    all() {
      return [...orders.values()];
    },
  };
}

interface KvConfig {
  url: string;
  token: string;
}

/** Upstash Redis over REST: Vercel KV's variables, or Upstash's own. */
export function kvConfig(env: Record<string, string | undefined>): KvConfig | null {
  /* `||` rather than `??`: a variable set to an empty string is not a URL. */
  const url = (env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL || "").trim();
  const token = (env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN || "").trim();
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

/** The one-line Redis client. Exported so the referrer counter reuses it. */
export async function kvCommand(config: KvConfig, args: (string | number)[]): Promise<unknown> {
  const response = await fetch(config.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    signal: AbortSignal.timeout(5_000),
  });
  if (!response.ok) throw new Error(`The order store answered ${response.status}`);
  const body = (await response.json()) as { result?: unknown };
  return body.result;
}

export const orderKey = (orderId: string) => `order:${orderId}`;
export const intentKey = (paymentIntentId: string) => `intent:${paymentIntentId}`;

export function kvStore(config: KvConfig): OrderStore {
  return {
    async get(orderId) {
      const raw = await kvCommand(config, ["GET", orderKey(orderId)]);
      if (typeof raw !== "string" || !raw) return null;
      try {
        return JSON.parse(raw) as Order;
      } catch {
        return null;
      }
    },
    async put(order) {
      await kvCommand(config, ["SET", orderKey(order.id), JSON.stringify(order)]);
      if (order.paymentIntentId) {
        await kvCommand(config, ["SET", intentKey(order.paymentIntentId), order.id]);
      }
    },
    async findByPaymentIntent(paymentIntentId) {
      const id = await kvCommand(config, ["GET", intentKey(paymentIntentId)]);
      return typeof id === "string" && id ? this.get(id) : null;
    },
    /**
     * `SCAN` rather than `KEYS`: a cursor loop is slower and does not block the
     * database, which matters the moment there is any traffic at all. Capped, so
     * a broken loop cannot become an outage.
     */
    async list(limit = 50) {
      const keys: string[] = [];
      let cursor = "0";
      for (let page = 0; page < 20 && keys.length < limit; page += 1) {
        const result = (await kvCommand(config, ["SCAN", cursor, "MATCH", "order:*", "COUNT", String(limit)])) as
          | [string, string[]]
          | null;
        if (!Array.isArray(result)) break;
        cursor = String(result[0] ?? "0");
        for (const key of result[1] ?? []) if (typeof key === "string") keys.push(key);
        if (cursor === "0") break;
      }
      if (!keys.length) return [];
      const values = (await kvCommand(config, ["MGET", ...keys.slice(0, limit)])) as unknown;
      if (!Array.isArray(values)) return [];
      const orders: Order[] = [];
      for (const value of values) {
        if (typeof value !== "string" || !value) continue;
        try {
          orders.push(JSON.parse(value) as Order);
        } catch {
          /* one unreadable order must not hide the rest of the queue */
        }
      }
      return orders.sort((a, b) => b.createdAt - a.createdAt);
    },
  };
}

export function storeFromEnv(env: Record<string, string | undefined>): OrderStore | null {
  const config = kvConfig(env);
  return config ? kvStore(config) : null;
}

/** The order id for a Stripe session, so a retried webhook finds the same order. */
export const orderIdForSession = (sessionId: string) => `ord_${sessionId}`;
