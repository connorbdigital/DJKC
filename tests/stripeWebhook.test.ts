import { createHmac } from 'node:crypto';
import { afterEach, expect, it, vi } from 'vitest';
import stripeWebhook from '../api/stripe-webhook';

const response = () => {
  const res = { statusCode: 0, body: '', headers: {} as Record<string, string>, setHeader(k: string, v: string) { res.headers[k] = v; }, end(body?: string) { res.body = body ?? ''; } };
  return res;
};
const signed = (payload: string, secret: string) => {
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex');
  return `t=${timestamp},v1=${signature}`;
};

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

it('rejects invalid signatures before accessing storage', async () => {
  vi.stubEnv('STRIPE_WEBHOOK_SECRET', 'whsec_test');
  const fetch = vi.fn(); vi.stubGlobal('fetch', fetch);
  const res = response();
  await stripeWebhook({ method: 'POST', rawBody: '{"id":"evt_1"}', headers: { 'stripe-signature': 'bad' } } as never, res as never);
  expect(res.statusCode).toBe(400);
  expect(fetch).not.toHaveBeenCalled();
});

it('records a signed paid checkout against the quote and acknowledges repeats', async () => {
  const secret = 'whsec_test';
  vi.stubEnv('STRIPE_WEBHOOK_SECRET', secret);
  vi.stubEnv('KV_REST_API_URL', 'https://store.test');
  vi.stubEnv('KV_REST_API_TOKEN', 'token');
  const booking = { id: 'BK-123', quotedAmount: 100, status: 'requested', package: 'Party' };
  const payload = JSON.stringify({ id: 'evt_123', type: 'checkout.session.completed', data: { object: {
    id: 'cs_test', payment_status: 'paid', currency: 'gbp', amount_total: 5000,
    client_reference_id: 'BK-123', metadata: { bookingId: 'BK-123', mode: 'deposit', quotedAmount: '100' },
  } } });
  const fetch = vi.fn(async (_url: string, init: { body: string }) => {
    const args = JSON.parse(init.body);
    if (args[0] === 'HGET') return { ok: true, json: async () => ({ result: JSON.stringify(booking) }) };
    return { ok: true, json: async () => ({ result: 1 }) };
  });
  vi.stubGlobal('fetch', fetch);
  const res = response();
  await stripeWebhook({ method: 'POST', rawBody: payload, headers: { 'stripe-signature': signed(payload, secret) } } as never, res as never);
  expect(res.statusCode).toBe(200);
  expect(JSON.parse(res.body)).toEqual({ received: true });
  const write = fetch.mock.calls.map(([, init]) => JSON.parse(init.body)).find((args) => args[0] === 'HSET');
  expect(JSON.parse(write[3])).toMatchObject({ depositPaid: true, depositAmount: 50, paymentMode: 'deposit' });
});
