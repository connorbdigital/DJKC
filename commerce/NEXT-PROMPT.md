# The prompt for the next session

Paste this into a new session to continue the work without re-deriving the state.
It is written to be handed to an agent that has this repository and nothing else.

---

> **Where this is.** We are building a shop in `commerce/` — a static catalogue
> built from `catalogue/products.csv` by `npm run site`, deployed on Vercel as the
> `ecommerce` project (<https://ecommerce-two-psi-13.vercel.app>, project
> `prj_Ugr91fZ4HzPcOMKzZVqHDt96ntgl`, root `commerce`, output `catalogue/dist`).
> It has 32 invented products, five editorial guides that cite their sources,
> original copy on every product page, raster placeholders, a Google Merchant feed,
> an OpenAI Agentic Commerce feed, a UCP profile at `/.well-known/ucp`, `llms.txt`,
> a Stripe Checkout integration behind `/api/checkout`, a webhook that turns a paid
> session into an order in KV, an Awin redirect at `/api/go`, and a cookie-less AI
> referrer counter. **442 tests, `tsc` clean, three CI jobs green.** Read
> `commerce/AUDIT-2026-11-20.md` first — it is the current state, measured, and it
> supersedes anything you remember.
>
> **What it is not.** It cannot take money: no `STRIPE_SECRET_KEY`,
> `STRIPE_WEBHOOK_SECRET` or KV store is set on the Vercel project. It has no
> domain, no supplier feed, no GTINs, no photography and no reviews. Do not
> pretend otherwise in code, copy or metadata, and do not invent identifiers,
> ratings or traffic figures.
>
> **What was done in the last session** (five pieces, each tested):
>
> 1. **Prodigi's catalogue can now be sold.** `src/prodigiCatalog.ts` reads
>    `GET /v4.0/products` (variants at product level or inside `printAreas`) and turns
>    it into the same 20 columns `catalogue/products.csv` uses, at cost × 2.2 rounded
>    up to `.99`, refusing anything under a £6 margin with the arithmetic printed.
>    No GTINs are invented (Prodigi publishes none) and no stock is claimed (prints are
>    made to order, which the importer now reads as schema.org `BackOrder` rather than
>    sold out). `npm run catalogue:prodigi -- --from file.json` writes the CSV and
>    re-reads it through the real importer before exiting.
> 2. **A Webmail tab in the Studio**, which is a checklist rather than an inbox: the
>    six Zoho records, the order to add them in, where they go (Cloudflare — it holds
>    the nameservers; names.co.uk only holds the registration), and a read-back of
>    MX/SPF/DKIM/DMARC through a new `/api/dns` with a fixed upstream. A lookup that
>    fails is `unknown`, never a cross.
> 3. **An optional Cloudflare token**, so the tab can *add* the records: dry run first,
>    add-only (an existing record is never duplicated or edited), MX/TXT/CNAME only —
>    A, AAAA and NS are refused by name. Off unless `CLOUDFLARE_API_TOKEN` is set.
> 4. **A supplier shortlist with the evidence attached**, and a written answer on
>    AliExpress: legal, and the wrong tool here (importer of record above £135, UKCA
>    duty on the seller, the Consumer Rights Act, and a duty relief with a 2028 expiry).
>    See `docs/supplier-sourcing-2026-11-20.md`.
> 5. **The confirmation email.** `src/orderEmail.ts` composes it (lines, carriage, total,
>    the 14-day right, no invented delivery date, no tracking before there is one),
>    `src/orderEmailSender.ts` posts it through Resend, and the webhook sends it *after*
>    the order is stored and records the outcome on the order — a mail outage cannot
>    change the answer to Stripe.
>
> **What it needs now** is not code: `STRIPE_SECRET_KEY` →
> `STRIPE_WEBHOOK_SECRET` → KV → `RESEND_API_KEY` + a verified `ORDER_EMAIL_FROM` → a
> supplier feed (Aosom applied for; Costway is free and hands over a daily CSV) → a
> domain → Search Console and Merchant Center → an Awin programme. `GETTING-SET-UP.md`
> has the clicks and `docs/waiting-on-you-2026-11-20.md` is the one-page version of
> this list. After KV exists, `/api/referrer` starts keeping its counts instead of
> holding them for the life of the instance.
>
> **How to work.** `cd commerce && npx tsc --noEmit && npx vitest run` before every
> claim of success. `npm run site` to rebuild; the build prints its own numbers and
> should keep printing `0 feed warnings`, `0 validation issues` and `32 of 32
> products have original copy`. Commit, push, open a PR, wait for the seven checks,
> merge. Never commit a key or a downloaded supplier feed. If something cannot be
> verified from inside the sandbox (no outbound network), say so and give the user
> the exact URL to check.
>
> **What not to do.** Do not invent GTINs (a wrong barcode attaches the listing to
> someone else's product), do not add fake reviews or `aggregateRating`, do not add
> analytics that contradict the privacy page, do not truncate data silently, and do
> not claim a feature works because the code exists — the webhook has never seen a
> real payment and the shop has never had a visitor. Do not add SEO theatre either:
> `llms.txt` is a convenience, not a citation lever (Google does not read it), and
> schema's own effect on AI citation measures at about zero. What measured: quoting
> somebody, citing a statistic, naming the source inline, and looking maintained.

---

## What the last five did, and why those five

| # | Item | Evidence that justified it | Where it lives |
| --- | --- | --- | --- |
| 1 | Cited statistics in the guides | +33% citation lift for a sourced statistic, up to +40% for a quotation, +28% for inline attribution; the guides cited nothing | `GUIDES` in `catalogue/scripts/build-site.mts` |
| 2 | Visible freshness | content under six months old is cited 3.2× more, and only if the date is believable | same, plus `sitemap()` and `articleJsonLd()` |
| 3 | OpenAI feed | ChatGPT does not read a Merchant Center feed, and ACP wants almost the same columns spelled differently | `openaiFeed()` in `src/exportFeed.ts` |
| 4 | AI referrer counter | ~1% of sessions, converting ~40% better, and invisible without a cookie | `src/referrer.ts`, `api/referrer.ts`, `CLIENT_JS` |
| 5 | UCP profile | a declaration for a route with no UK date yet; cheap now, awkward to backfill | `run()` in `build-site.mts` |

The reasoning and the sources are in `GEO-AEO-2026-11-20.md`. The state of the
build, the tests and the blockers is in `AUDIT-2026-11-20.md`.
