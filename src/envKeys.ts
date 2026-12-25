/**
 * The keys the endpoints read, and what happens when one is missing.
 *
 * A deployment with no ANTHROPIC key and a deployment with a bad password look
 * identical from outside: both say "AI unavailable". That sentence hides the only
 * thing worth knowing — which variable is missing, on which project, and what to
 * do about it — from the one person who could fix it in a minute.
 *
 * So every endpoint answers with the key's *name*. A name is not a secret; a
 * value is, and no value is ever printed here.
 */
export interface EnvNeed {
  /** The variable's name, exactly as the deployment holds it. */
  key: string;
  /** The endpoint that reads it, as `api/<file>.ts` spells it. */
  endpoint: string;
  /** What works when it is set. */
  what: string;
  /** What a visitor sees when it is not. */
  without: string;
  /** Another name the same key is sometimes held under. */
  alias?: string;
}

export const ENV_NEEDS: EnvNeed[] = [
  { key: 'OPENAI_API_KEY', endpoint: 'api/chat.ts', alias: 'OPEN_AI_KEY', what: 'The booking assistant answers', without: 'the widget says it cannot answer and points at the enquiry form' },
  { key: 'KV_REST_API_URL', endpoint: 'api/store.ts', alias: 'UPSTASH_REDIS_REST_URL', what: 'Bookings, sign-ups and blocked dates are stored', without: 'every write answers 503 and nothing is kept' },
  { key: 'KV_REST_API_TOKEN', endpoint: 'api/store.ts', alias: 'UPSTASH_REDIS_REST_TOKEN', what: 'The store authenticates', without: 'the store is treated as missing and every write fails' },
  { key: 'ADMIN_TOKEN', endpoint: 'api/bookings.ts', what: 'The booking desk can be read and worked', without: 'the desk refuses to open, which is the safe direction' },
  { key: 'BOOKINGS_TOKEN', endpoint: 'api/bookings.ts', what: 'The legacy desk token still works', without: 'only ADMIN_TOKEN is accepted' },
  { key: 'SUBSCRIBERS_TOKEN', endpoint: 'api/subscribers.ts', what: 'The mailing list can be exported', without: 'the export refuses' },
  { key: 'STRIPE_WEBHOOK_SECRET', endpoint: 'api/stripe-webhook.ts', what: 'Stripe payment events are verified', without: 'webhook events are refused' },
  { key: 'STRIPE_SECRET_KEY', endpoint: 'api/deposit.ts', what: 'A holding deposit can be taken', without: 'the enquiry is still sent, with no deposit asked for' },
  { key: 'STRIPE_DEPOSIT_PERCENT', endpoint: 'api/deposit.ts', what: 'The deposit is a share of the quote', without: 'the deposit falls back to the flat rate in the code' },
  { key: 'RESEND_API_KEY', endpoint: 'api/notify.ts', what: 'A booking is emailed to KC', without: 'the booking is stored and nobody is told' },
  { key: 'NOTIFY_EMAIL', endpoint: 'api/notify.ts', what: 'The notification has a destination', without: 'no email is sent, and the log says why' },
  { key: 'NOTIFY_FROM', endpoint: 'api/notify.ts', what: 'The notification has a verified sender', without: 'the provider rejects the send' },
  { key: 'SITE_URL', endpoint: 'api/notify.ts', what: 'Links in the email point at the real site', without: 'the links fall back to the request host' },
];

const value = (name: string, env: NodeJS.ProcessEnv): string => (env[name] ?? '').trim();

/** The needs one endpoint is missing, by the name a person would paste. */
export function missingFor(endpoint: string, env: NodeJS.ProcessEnv = process.env): EnvNeed[] {
  return ENV_NEEDS.filter((need) => need.endpoint === endpoint && !value(need.key, env) && !(need.alias && value(need.alias, env)));
}

/**
 * A 503 that says which key is missing — to the deployment's owner, in a body that
 * carries no value and is safe to show a visitor.
 */
export function refusal(endpoint: string, said: string, env: NodeJS.ProcessEnv = process.env) {
  const missing = missingFor(endpoint, env);
  return {
    status: 503 as const,
    body: {
      error: said,
      endpoint,
      missing: missing.map((need) => need.key),
      fix: missing.length
        ? missing.map((need) => `Set ${need.key}${need.alias ? ` (or ${need.alias})` : ''} on the project that serves ${endpoint}: ${need.without}.`)
        : [`${endpoint} is configured; the failure is elsewhere.`],
    },
  };
}

/**
 * Every variable a file reads, read out of its own source.
 *
 * This exists so `ENV_NEEDS` cannot become a second, stale list: a test compares
 * the two and fails when an endpoint grows a variable nobody declared.
 */
export function variablesReadIn(source: string): string[] {
  const found = new Set<string>();
  for (const match of source.matchAll(/process\.env\.([A-Z0-9_]+)/g)) found.add(match[1]!);
  for (const match of source.matchAll(/process\.env\[\s*['"]([A-Z0-9_]+)['"]\s*\]/g)) found.add(match[1]!);
  return [...found].sort();
}
