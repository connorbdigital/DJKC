# Deployment smoke checks

These checks require the deployed environment. A local build or unit test does not establish that Vercel secrets, routing, raw request bodies, or Redis are configured correctly.

## DJKC (production)

1. In Vercel, verify the `djkc` project has `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and the Redis/KV credentials used by the shared booking limiter, scoped to production. Never print or paste secret values into logs or chat.
2. In Stripe Workbench, confirm the production webhook endpoint is `https://<canonical-site-host>/api/stripe-webhook` and subscribes to `checkout.session.completed`. Copy its signing secret into Vercel as `STRIPE_WEBHOOK_SECRET`; do not reuse a test-mode secret.
3. Deploy the branch through the normal review/release process. From the live site, create a test purchase only if Stripe test mode and a safe test product are configured; verify the browser returns to the canonical site and the webhook records/fulfils the order exactly once. In Stripe's event delivery view, confirm a 2xx response. Confirm an invalid signature is rejected and a replay does not duplicate fulfilment. Do not use a real payment as a smoke test.
4. Exercise booking rate limiting with controlled requests and verify the shared limiter behaves across separate function instances. Do not run a load test against production.
5. Run the commerce static check against the canonical live URL: `cd commerce && npm run verify -- --url https://<canonical-site-host>`.

## Studio deployment

1. Set a high-entropy `STUDIO_ACTION_TOKEN` in the Studio Vercel project for each environment where protected actions are intended. Also configure the individual provider secrets only in the environments that need them. The action token authorizes paid drafting, Anything generation and confirmed DNS writes; it is not a replacement for provider credentials.
2. Deploy Studio and verify read-only panels load without prompting for the action token.
3. Verify protected operations refuse a missing/incorrect token. With the correct token, make only a controlled, reversible draft/generation or DNS test; confirm request caps and rate limits reject excess calls. Avoid changing production DNS merely to test authorization.
4. Try the Site Check against a known public HTTPS page and confirm redirects are rejected with guidance to enter the final URL. Check its response for absence of raw HTML and private credentials.

Record deployment URL, timestamp, tested environment, and outcomes in the release record. Keep secrets and personal data out of that record. If any step cannot be performed safely, report it as not tested rather than inferring success from local tests.
