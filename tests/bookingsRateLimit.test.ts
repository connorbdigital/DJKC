import { afterEach, expect, it, vi } from 'vitest';
import bookings from '../api/bookings';

const response = () => {
  const res = { statusCode: 0, body: '', headers: {} as Record<string, string>, setHeader(k: string, v: string) { res.headers[k] = v; }, end(body?: string) { res.body = body ?? ''; } };
  return res;
};

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

it('enforces the hourly limit across requests using shared Redis counters', async () => {
  vi.stubEnv('KV_REST_API_URL', 'https://store.test');
  vi.stubEnv('KV_REST_API_TOKEN', 'token');
  let count = 0;
  const fetch = vi.fn(async (_url: string, init: { body: string }) => {
    const [operation] = JSON.parse(init.body);
    if (operation === 'INCR') count++;
    if (operation === 'HSETNX') return { ok: true, json: async () => ({ result: 1 }) };
    return { ok: true, json: async () => ({ result: operation === 'INCR' ? count : operation === 'PTTL' ? 3_600_000 : 1 }) };
  });
  vi.stubGlobal('fetch', fetch);
  const payload = { name: 'Alex Carter', email: 'alex@example.org', venue: 'Town Hall', package: 'Signature Live' };
  let last = response();
  for (let i = 0; i < 13; i++) {
    last = response();
    await bookings({ method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.4' }, body: payload } as never, last as never);
  }
  expect(last.statusCode).toBe(429);
  expect(last.headers['Retry-After']).toBe('3600');
  expect(count).toBe(13);
});
