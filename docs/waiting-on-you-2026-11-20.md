# What is waiting on you, and what is not

*20 November 2026. Every line below is a thing the code cannot do for itself, either
because it needs a credential, an account, or a decision that is yours. Everything else
in this list has been done and merged — the state of the code is in
[`commerce/AUDIT-2026-11-20.md`](../commerce/AUDIT-2026-11-20.md), the shop's gaps in
[`commerce/GAPS.md`](../commerce/GAPS.md), and what is simply untrue yet in
[`not-yet-done-2026-11-20.md`](not-yet-done-2026-11-20.md).*

---

## The four keys that turn the shop from a demonstration into a business

| What | Where it goes | What it unlocks | What a visitor sees until then |
| --- | --- | --- | --- |
| `STRIPE_SECRET_KEY` | Vercel → **ecommerce** project → Sensitive, Production | `/api/checkout` opens a real Stripe page | `503` with a sentence saying checkout is not configured |
| `STRIPE_WEBHOOK_SECRET` | same project | a paid session becomes an order | the webhook answers `503` and writes nothing |
| `KV_REST_API_URL` + `KV_REST_API_TOKEN` | same project (Upstash/Vercel KV) | the order is stored; the AI referrer counter keeps its counts | the webhook refuses rather than losing an order |
| `RESEND_API_KEY` + `ORDER_EMAIL_FROM` | same project | the confirmation email, composed in `src/orderEmail.ts` | the order records `not-configured` on itself; Stripe's own receipt is all the customer gets |

Order matters: Stripe key → webhook secret → KV → email. The first three are one job
in `commerce/GETTING-SET-UP.md`; the fourth is two minutes and one verified sender
domain.

**The email is the newest of these.** It is written, tested (15 tests for the letter and
the sender, 3 more through the webhook) and cannot send until a provider exists.
Two things about it are deliberate: it states the 14-day cancellation right, and it
promises no delivery date — only that a second email will follow when the parcel leaves.

---

## The mail records, and the token that would let the Studio write them

Everything for `hello@sitebuildup.co.uk` is in
[`email-on-sitebuildup-2026-11-20.md`](email-on-sitebuildup-2026-11-20.md): the six
records, the order to add them in, and the Cloudflare token route.

| Step | Who | Where |
| --- | --- | --- |
| Sign up at Zoho (Mail Lite, 1 user, ~75p/mo) | you | <https://www.zoho.com/mail/> |
| Add the six records by hand | you | Cloudflare → sitebuildup.co.uk → DNS → Records |
| …or let the Studio add them | you (token), then the tab | token: <https://dash.cloudflare.com/profile/api-tokens> → Custom Token → Zone → DNS → **Edit** on this zone only; then Vercel → **studio** → `CLOUDFLARE_API_TOKEN`, Sensitive, Production **and** Preview → Redeploy |

The Studio's **Webmail** tab prints the exact JSON before it sends anything, only ever
*adds* a missing record, and refuses A, AAAA and NS outright. It has never touched a
real zone — the first run should be one MX record, read back before the rest.

**Two things about the Studio deployment itself:** production is several merges behind
(PR #81), so the tab is only on previews until a redeploy succeeds, and the Hobby plan's
build-rate limit is currently refusing builds for the `djkc` and `ecommerce` projects.
The preview alias `studio-git-arena-be02b9ea-djkc-connorbdigital.vercel.app` has the
current code.

---

## Stock: two applications

| Supplier | State | Next |
| --- | --- | --- |
| **Aosom** | you have applied | chase in a week; ask for the **feed format** in the same email, not after approval |
| **Costway UK** | not applied | <https://www.costway.co.uk/dropship-with-costway> — free, two UK warehouses, **daily CSV** with image links and stock, 2–4 business days. Certification takes 2–5 days |
| Furniture To Go | not applied | trade-only, no minimum order; ask for the feed format in the first email |
| VonHaus | not applied | trade account, 1,000+ own-brand lines; a range to buy in rather than a catalogue to import |

Fuller reasoning, and why AliExpress is not on the list, in
[`supplier-sourcing-2026-11-20.md`](supplier-sourcing-2026-11-20.md).

**The one thing worth sending back to me:** the first CSV from Aosom or Costway. The
importer will take it as-is or tell you exactly which columns it does not recognise, and
the margin report (`npm run margins`) will price the whole catalogue against the £6 floor
in one pass — which is the difference between "3,000 products" and "3,000 products that
are worth listing".

---

## Prodigi

The catalogue reader is built and tested against a fixture shaped like a v4.0 response;
it has never read a live one. With a key:

```bash
cd commerce
PRODIGI_API_KEY=… npm run catalogue:prodigi
```

Read the output before trusting it — the prices in the doc's example are a fixture, not
Prodigi's. Then `npm run smoke:prodigi` with one real SKU before taking money for a print.
See [`prodigi-catalogue-2026-11-20.md`](prodigi-catalogue-2026-11-20.md).

---

## Still open on both sites, and not fixable from here

- **SiteBuildup's five addresses** on four domains (`hello@sitebuildup.com`,
  `hello@digital-solutions.uk`, `hello@digitalsolutions.co.uk`, plus two
  `yourcompany.com` placeholders in the legal pages) — one address everywhere is the
  single biggest trust fix on that site, and it is a content edit wherever the site is
  actually edited.
- **No prices published** on SiteBuildup. Packages are drafted in
  [`sitebuildup-clients-2026-11-20.md`](sitebuildup-clients-2026-11-20.md); publishing
  them is a decision, not a build.
- **No proof of work** anywhere — no case study, no testimonial. That needs one real
  client, and there is no honest way to fake it.
- **Google Business Profile** not claimed.
- **Nothing has been read by a screen reader**, on either site. The accessibility page
  says so rather than claiming otherwise.

---

*Written 20 November 2026, the same day as the work it describes. If a line here is
wrong, the repository is the source of truth — this page is a summary, and the code,
the tests and the two `not-yet-done` lists are the evidence.*
