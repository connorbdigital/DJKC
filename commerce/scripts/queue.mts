/**
 * The fulfilment queue, in a terminal.
 *
 *   npm run queue                          # what is paid and not yet placed
 *   npm run queue -- --record ord_abc=REF  # the supplier's reference, once placed
 *
 * This is how an Aosom order gets fulfilled while Aosom has no order API: the
 * queue prints exactly what to type into their portal, and recording the
 * reference is the one write that moves the order on. Recording the same
 * reference twice does nothing, so a tired double-click is harmless.
 *
 * It talks to the same KV store the webhook writes to, so it needs
 * `KV_REST_API_URL` and `KV_REST_API_TOKEN` in the environment — `npm run
 * readiness` says whether they are there.
 */
import { awaitingFulfilment, queueReport, recordReference } from "../src/suppliers/manual.js";
import { kvConfig, kvStore } from "../src/orderStore.js";

const env = process.env as Record<string, string | undefined>;
const config = kvConfig(env);
if (!config) {
  console.error(
    [
      "No order store is configured, so there is nothing to read.",
      "Set KV_REST_API_URL and KV_REST_API_TOKEN (Vercel KV or Upstash),",
      "or run `npm run readiness` to see what else is missing.",
    ].join("\n"),
  );
  process.exit(1);
}

const store = kvStore(config);
const record = process.argv.slice(2).find((argument) => argument.startsWith("--record="));

if (record) {
  const pair = record.slice("--record=".length);
  const index = pair.indexOf("=");
  if (index <= 0) {
    console.error("Use --record=<order id>=<supplier reference>, e.g. --record=ord_cs_123=AOS-99887");
    process.exit(1);
  }
  const orderId = pair.slice(0, index);
  const reference = pair.slice(index + 1);
  const result = await recordReference({ store, orderId, reference });
  if (!result.ok) {
    console.error(`Refused: ${result.reason}`);
    process.exit(2);
  }
  console.log(
    result.changed
      ? `${orderId} is now ${result.order.status}, placed as ${result.order.supplier.reference}.`
      : `${orderId} already had ${reference}; nothing changed.`,
  );
  process.exit(0);
}

const orders = await awaitingFulfilment(store);
console.log(queueReport(orders));
console.log("");
console.log(`${orders.length} waiting. Record one with: npm run queue -- --record=<order id>=<reference>`);
