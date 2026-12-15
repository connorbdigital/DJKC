import { createHmac, timingSafeEqual } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { BOOKINGS_KEY, type Booking } from './bookings.js';
import { command, store } from './store.js';

/* Vercel exposes the original bytes as rawBody when available. Never verify a
 * parsed/re-serialized JSON body: Stripe signs the exact request bytes. */
type WebhookRequest = IncomingMessage & { rawBody?: Buffer | string; body?: unknown };

function validSignature(payload: string, header: string | string[] | undefined, secret: string): boolean {
  const value = Array.isArray(header) ? header[0] : header;
  if (!value || !secret) return false;
  const parts = value.split(',').map((part) => part.trim());
  const timestamp = parts.find((part) => part.startsWith('t='))?.slice(2) ?? '';
  const signatures = parts.filter((part) => part.startsWith('v1=')).map((part) => part.slice(3));
  if (!/^\d+$/.test(timestamp) || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const expected = createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest();
  return signatures.some((signature) => {
    if (!/^[a-f\d]{64}$/i.test(signature)) return false;
    const supplied = Buffer.from(signature, 'hex');
    return supplied.length === expected.length && timingSafeEqual(supplied, expected);
  });
}

export default async function stripeWebhook(req: WebhookRequest, res: ServerResponse) {
  res.setHeader('Cache-Control', 'no-store');
  const send = (status: number, body: object) => { res.statusCode = status; res.end(JSON.stringify(body)); };
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return send(405, { error: 'POST required' }); }
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return send(503, { error: 'Webhook unavailable' });
  const raw = req.rawBody;
  if (typeof raw !== 'string' && !Buffer.isBuffer(raw)) return send(400, { error: 'Raw request body unavailable' });
  const payload = Buffer.isBuffer(raw) ? raw.toString('utf8') : raw;
  if (!validSignature(payload, req.headers['stripe-signature'], secret)) return send(400, { error: 'Invalid signature' });

  let event: { id?: string; type?: string; data?: { object?: Record<string, unknown> } };
  try { event = JSON.parse(payload); } catch { return send(400, { error: 'Invalid event' }); }
  if (typeof event.id !== 'string' || typeof event.type !== 'string') return send(400, { error: 'Invalid event' });
  const client = store();
  if (!client) return send(503, { error: 'Storage unavailable' });

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data?.object;
      if (session?.payment_status === 'paid') {
        const bookingId = typeof session.metadata === 'object' && session.metadata !== null
          ? (session.metadata as Record<string, unknown>).bookingId : undefined;
        const modeRaw = typeof session.metadata === 'object' && session.metadata !== null
          ? (session.metadata as Record<string, unknown>).mode : undefined;
        const mode = modeRaw === 'full' ? 'full' : modeRaw === 'deposit' ? 'deposit' : null;
        const amountMinor = session.amount_total;
        if (typeof bookingId !== 'string' || !mode || session.currency !== 'gbp' || !Number.isSafeInteger(amountMinor)) {
          return send(400, { error: 'Invalid checkout session details' });
        }
        const { result } = await command(client, ['HGET', BOOKINGS_KEY, bookingId]);
        if (typeof result !== 'string') return send(404, { error: 'Booking not found' });
        const booking = JSON.parse(result) as Booking;
        const quote = booking.quotedAmount;
        if (!quote || Number((session.metadata as Record<string, unknown>).quotedAmount) !== quote ||
            typeof session.client_reference_id !== 'string' || session.client_reference_id !== bookingId) {
          return send(400, { error: 'Payment does not match booking' });
        }
        const percent = Number(process.env.STRIPE_DEPOSIT_PERCENT ?? 50);
        const expectedAmount = mode === 'full' ? Math.round(quote * 100) : Math.max(100, Math.round(quote * 100 * Math.min(100, Math.max(10, Math.round(percent))) / 100));
        if (amountMinor !== expectedAmount) return send(400, { error: 'Payment amount does not match booking' });
        if (!booking.depositPaid) {
          await command(client, ['HSET', BOOKINGS_KEY, bookingId, JSON.stringify({
            ...booking, depositPaid: true, depositAmount: (amountMinor as number) / 100,
            paymentMode: mode, paidAt: new Date().toISOString(),
          })]);
        }
      }
    }
    /* Events are acknowledged after processing. Repeat deliveries are safe due
       to the booking's paid guard; SET NX keeps a short-lived delivery ledger. */
    await command(client, ['SET', `kc:stripe-event:${event.id}`, '1', 'NX', 'EX', 60 * 60 * 24 * 90]);
    return send(200, { received: true });
  } catch {
    return send(503, { error: 'Could not process event' });
  }
}
