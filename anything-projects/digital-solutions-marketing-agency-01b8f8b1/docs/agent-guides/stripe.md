# Stripe

Server code calls Stripe through the client in `apps/web/src/lib/stripe.ts` (`import stripe from '@/lib/stripe'`), which uses `STRIPE_SECRET_KEY` from your own Stripe account.

### 2. `/apps/web/src/app/api/checkout/route.ts`

POST handler. Resolves the better-auth user, calls `stripe.checkout.sessions.create`, returns `{ url }`. The `getPriceData` switch is the single source of truth for product tiers — extend it inline.

```typescript
import { auth } from '@/lib/auth';
import stripe from '@/lib/stripe';
import { NextResponse } from 'next/server';

type CheckoutBody = {
  product?: string;
  redirectURL?: string;
};

// Edit this map to add new subscription tiers / one-time products. Each entry
// matches the price_data shape Stripe expects for mode: 'subscription' —
// switch recurring to omitted for mode: 'payment' one-time purchases.
const getPriceData = (product: string) => {
  switch (product) {
    case 'pro':
      return {
        currency: 'usd',
        product_data: { name: 'Pro plan' },
        recurring: { interval: 'month' as const },
        unit_amount: 2000, // $20.00 / mo
      };
    default:
      return null;
  }
};

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user?.id || !session?.user?.email) {
    return NextResponse.json(
      { error: 'You must be signed in to start checkout.' },
      { status: 401 }
    );
  }

  let body: CheckoutBody = {};
  try {
    body = (await request.json()) as CheckoutBody;
  } catch (_error) {
    // Empty body is fine — fall through to defaults.
  }

  const product = body.product ?? 'pro';
  const redirectURL = body.redirectURL ?? '/';

  const priceData = getPriceData(product);
  if (!priceData) {
    return NextResponse.json({ error: 'Invalid product' }, { status: 400 });
  }

  try {
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price_data: priceData, quantity: 1 }],
      customer_email: session.user.email,
      client_reference_id: session.user.id,
      metadata: { userId: session.user.id, product },
      // Stripe interpolates {CHECKOUT_SESSION_ID} so the success page can
      // poll for status with the session id from the URL.
      success_url: `${redirectURL}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: redirectURL,
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    console.error('Stripe checkout failed', error);
    return NextResponse.json(
      { error: 'Could not start checkout' },
      { status: 500 }
    );
  }
}

```

### 3. `/apps/web/src/app/api/subscription-status/route.ts`

POST handler. Returns `{ status: 'active' | 'inactive' | 'unauthenticated', product?, currentPeriodEnd? }` for client-side polling.

```typescript
import { auth } from '@/lib/auth';
import stripe from '@/lib/stripe';
import { NextResponse } from 'next/server';

type StripeListResponse<T> = { data?: T[] };
type SubscriptionLike = {
  status?: string;
  current_period_end?: number;
  metadata?: { product?: string };
};
type CustomerLike = { id?: string };

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user?.id || !session?.user?.email) {
    return NextResponse.json({ status: 'unauthenticated' });
  }

  try {
    const customers = (await stripe.customers.list({
      email: session.user.email,
      limit: 1,
    })) as StripeListResponse<CustomerLike>;
    const customerId = customers.data?.[0]?.id;

    if (!customerId) {
      return NextResponse.json({ status: 'inactive' });
    }

    const subs = (await stripe.subscriptions.list({
      customer: customerId,
      status: 'active',
      limit: 1,
    })) as StripeListResponse<SubscriptionLike>;
    const sub = subs.data?.[0];

    if (!sub) {
      return NextResponse.json({ status: 'inactive' });
    }

    return NextResponse.json({
      status: 'active',
      product: sub.metadata?.product,
      currentPeriodEnd: sub.current_period_end,
    });
  } catch (error) {
    console.error('Subscription status lookup failed', error);
    return NextResponse.json(
      { error: 'Could not look up subscription' },
      { status: 500 }
    );
  }
}

```

All three files use better-auth (`auth.api.getSession({ headers: request.headers })`) for user identity. Use these contents verbatim; don't reinvent the wrapper or the route handlers — the wrapper in particular is non-trivial and getting it wrong silently breaks payment flows.

## Adding a new product / tier

Edit the `getPriceData` switch in `/apps/web/src/app/api/checkout/route.ts`. The example sets up a `pro` plan at $20/mo; add cases for new tiers in the same shape:

```typescript
case 'business':
  return {
    currency: 'usd',
    product_data: { name: 'Business plan' },
    recurring: { interval: 'month' as const },
    unit_amount: 5000, // $50.00 / mo
  };
```

For one-time purchases, omit `recurring` from `price_data` and pass `mode: 'payment'` (instead of `'subscription'`) when you call `stripe.checkout.sessions.create`.

## Triggering checkout from the client

Open the checkout URL returned by `/api/checkout`:

```tsx
'use client';

import { useState } from 'react';

export function UpgradeButton({ product = 'pro' }: { product?: string }) {
  const [loading, setLoading] = useState(false);

  async function handleUpgrade() {
    setLoading(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product, redirectURL: window.location.href }),
      });
      const { url } = await res.json();
      if (url) window.open(url, '_blank', 'popup');
    } finally {
      setLoading(false);
    }
  }

  return (
    <button onClick={handleUpgrade} disabled={loading}>
      {loading ? 'Loading…' : 'Upgrade to Pro'}
    </button>
  );
}
```

## Checking subscription status (polling pattern)

Prefer polling `/api/subscription-status` over Stripe webhooks — webhooks add operational complexity that hurts most apps more than it helps. Use a hook that polls infrequently in the background and aggressively right after checkout completes:

```tsx
'use client';

import { useEffect, useState } from 'react';

type Status = 'active' | 'inactive' | 'unauthenticated' | 'loading';

export function useSubscriptionStatus({
  // After checkout, the success page receives ?session_id=… — pass true while
  // it's present so we poll fast until the subscription becomes active.
  pollFast = false,
}: { pollFast?: boolean } = {}) {
  const [status, setStatus] = useState<Status>('loading');
  const [product, setProduct] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | null = null;

    async function check() {
      try {
        const res = await fetch('/api/subscription-status', { method: 'POST' });
        const data = await res.json();
        if (!alive) return;
        setStatus(data.status);
        setProduct(data.product ?? null);
      } catch (_error) {
        if (alive) setStatus('inactive');
      }
      if (!alive) return;
      const isActive = status === 'active';
      // 3s while waiting for checkout to land, otherwise 60s background.
      const delay = pollFast && !isActive ? 3000 : 60_000;
      timer = setTimeout(check, delay);
    }

    check();
    return () => {
      alive = false;
      if (timer) clearTimeout(timer);
    };
  }, [pollFast, status]);

  return { status, product };
}
```

## When you DO need a webhook

Polling is recommended, but webhooks are valid when the user explicitly asks for them or the app needs to react to events the customer doesn't visit a page for (e.g. `invoice.payment_failed` triggering an email). If you ship a webhook handler, register it via Stripe Dashboard → Developers → Webhooks pointing at `/api/webhooks/stripe`, and verify signatures using the webhook signing secret you receive when creating the endpoint. Do **not** invent a `STRIPE_WEBHOOK_SECRET` env var and assume it exists — surface this to the user.

## Mobile

Do NOT scaffold native Stripe payments on Expo. Open a WebView (or platform-default browser) at the URL returned from `/api/checkout` — the same checkout page the web app uses. If the user wants in-app subscriptions on iOS/Android specifically, RevenueCat is a much better fit than Stripe; suggest it before building.

## Business Models

Most apps use a subscription model. The canonical checkout route sets up a single `pro` tier at $20/mo — extend `getPriceData` for additional tiers.

### Multi-tier subscription
Add cases to `getPriceData` for each tier (`pro`, `business`, `enterprise`, etc) and pass `{ product: '<tier>' }` from the client. The metadata.product is recorded on the checkout session so `/api/subscription-status` can return which tier the user is on.

### One-time purchases
Drop `recurring` from `price_data` and change `mode: 'subscription'` to `mode: 'payment'` in `stripe.checkout.sessions.create`. The polling pattern still works — query `stripe.checkout.sessions.retrieve` instead of `stripe.subscriptions.list` in your status endpoint.

### Marketplace / commission / usage-based
These are non-trivial. Ask the user for clarification on how the platform fee is split, who pays for what, and whether the platform takes a flat fee or a percentage. Stripe Connect's destination charges are usually the right primitive.

### B2B invoicing
Use `stripe.invoices.create` + `stripe.invoices.finalizeInvoice` to bill larger customers via emailed invoices. Note that Stripe processing fees stack on big-ticket items (3.4% on a $5,000 invoice = $170); some users prefer to handle large invoices offline and gate access via admin tools.

## Database schema (optional)

You don't strictly need to persist Stripe state — the canonical `/api/subscription-status` queries Stripe live. But if you want to cache the subscription tier on the user (faster reads, fewer Stripe API calls), add columns to a side table rather than modifying the better-auth `user` table directly:

```sql
CREATE TABLE IF NOT EXISTS user_billing (
  user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  stripe_customer_id TEXT,
  subscription_status TEXT NOT NULL DEFAULT 'inactive',
  product TEXT,
  current_period_end TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

The canonical `/api/subscription-status` does NOT read from this table — wire it up yourself if you add caching, and remember to refresh on a sensible cadence (the polling client already does this).

## Auth

Stripe checkout requires a signed-in user — the canonical checkout route returns 401 when the better-auth session is missing.
