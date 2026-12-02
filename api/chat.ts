import type { IncomingMessage, ServerResponse } from 'node:http';
import { AREA_GROUPS, FAQS, TIERS } from '../src/data.js';
import { clientKey, createLimiter, createSharedLimiter, retryAfterSeconds } from '../src/rateLimit.js';
import { command, store } from './store.js';
import { refusal } from '../src/envKeys.js';

/**
 * The only endpoint here that spends money on an anonymous request, so it is the
 * only one that was ever going to be abused by accident: a stuck widget retrying
 * in a loop looks exactly like an attacker and costs the same.
 *
 * Twenty a minute for one visitor is generous for a booking assistant — the
 * widget sends one message per press — and 240 a minute for everyone together
 * stops a botnet of single requests that never trips an individual limit. Both
 * are per warm instance; a cold start forgets, and the bill is the reason this
 * exists rather than a promise that it cannot be beaten.
 */
const perVisitor = createLimiter({ limit: 20, windowMs: 60_000 });
const overall = createLimiter({ limit: 240, windowMs: 60_000, maxKeys: 1 });
const instructions = `You are DJ KC’s booking assistant. Answer only questions about KC’s services. Use only the catalogue below; if unsure direct the visitor to the booking enquiry. Use concise UK English, plain text and GBP. Never claim a date is free or booked, promise discounts, send emails or request personal or payment details. The enquiry form prepares an email that visitors send themselves.\n${JSON.stringify({packages: TIERS, areas: AREA_GROUPS.map(a => ({name:a.formValue,cities:a.cities})), faqs: FAQS})}`;

/**
 * Two spellings, one key. Vercel holds this one as OPEN_AI_KEY, and a "sensitive"
 * variable cannot be read back — not by the owner, not by the CLI — so renaming it
 * would mean pasting the secret again. Honouring both names is the cheaper fix and
 * the widget starts answering on the next deploy.
 */
const openAiKey = () => process.env.OPENAI_API_KEY || process.env.OPEN_AI_KEY || '';

export default async function chat(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  const send = (status: number, data: object) => { res.statusCode = status; res.end(JSON.stringify(data)); };
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return send(405, {error:'POST required'}); }
  if (!req.headers['content-type']?.startsWith('application/json')) return send(415, {error:'Expected JSON'});
  const messages = (req.body as {messages?: unknown} | null)?.messages;
  if (!Array.isArray(messages) || !messages.length || messages.length > 7 || messages.at(-1)?.role !== 'user' ||
      !messages.every(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim() && m.content.length <= 1600)) {
    return send(400, {error:'Invalid messages'});
  }
  const key = openAiKey();
  if (!key) {
    /* Which key, on which project, and what to do — for whoever can fix it. */
    const { status, body } = refusal('api/chat.ts', 'AI unavailable');
    return send(status, body);
  }
  /* The memory limiter is the floor, not the limit: it forgets on a cold start
     and counts per warm instance. When a store is configured the count lives
     there, so twenty a minute means twenty a minute across the deployment. */
  const client = store();
  const shared = client
    ? {
        visitor: createSharedLimiter({ limit: 20, windowMs: 60_000, prefix: 'chat:v' }, { command: (args) => command(client, args) }),
        everyone: createSharedLimiter({ limit: 240, windowMs: 60_000, prefix: 'chat:all' }, { command: (args) => command(client, args) }),
      }
    : null;
  const visitorKey = clientKey(req.headers);
  const counted = shared
    ? (await Promise.all([shared.visitor.check(visitorKey), shared.everyone.check('everyone')]))
    : [perVisitor.check(visitorKey), overall.check('everyone')];
  const visitor = counted[0]!;
  const everyone = counted[1]!;
  if (!visitor.allowed || !everyone.allowed) {
    const blocked = visitor.allowed ? everyone : visitor;
    res.setHeader('Retry-After', retryAfterSeconds(blocked));
    res.setHeader('X-RateLimit-Limit', '20');
    res.setHeader('X-RateLimit-Remaining', '0');
    return send(429, {error:'Try again shortly'});
  }
  res.setHeader('X-RateLimit-Remaining', String(visitor.remaining));
  /* Whether the number is shared or this instance's: a header that says which is
     worth more than one that quietly means "somewhere between 0 and 20". */
  res.setHeader('X-RateLimit-Scope', client ? 'shared' : 'instance');
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST', signal: AbortSignal.timeout(12000),
      headers: {Authorization: `Bearer ${key}`, 'Content-Type':'application/json'},
      body: JSON.stringify({model: 'gpt-4o-mini', store: false, max_tokens: 230, messages: [
        {role:'system', content:instructions}, ...messages.map(({role,content}) => ({role,content}))
      ]}),
    });
    if (!response.ok) return send(503, {error:'AI unavailable'});
    const text = (await response.json()).choices?.[0]?.message?.content;
    if (typeof text !== 'string' || !text.trim()) return send(503, {error:'AI unavailable'});
    return send(200, {reply: text.trim().slice(0,1600)});
  } catch { return send(503, {error:'AI unavailable'}); }
}
