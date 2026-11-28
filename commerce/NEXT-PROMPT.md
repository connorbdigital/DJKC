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
> referrer counter. **344 tests, `tsc` clean, three CI jobs green.** Read
> `commerce/AUDIT-2026-11-20.md` first — it is the current state, measured, and it
> supersedes anything you remember.
>
> **What it is not.** It cannot take money: no `STRIPE_SECRET_KEY`,
> `STRIPE_WEBHOOK_SECRET` or KV store is set on the Vercel project. It has no
> domain, no supplier feed, no GTINs, no photography and no reviews. Do not
> pretend otherwise in code, copy or metadata, and do not invent identifiers,
> ratings or traffic figures.
>
> **What was done in the last session** (all five, in order, each with tests):
>
> 1. **Cited numbers in the five guides.** Each guide now names its source in the
>    sentence — Ready to Burn/Defra on 20% moisture, the Consumer Contracts
>    Regulations 2013 on the 14-day right, ONS on garden size, the Sleep Charity on
>    16–18°C, tenancy practice on fixing to a rented wall — and renders a `Sources`
>    list with links plus `Article.citation` in the schema.
> 2. **Visible freshness.** A "Checked 20 November 2026" line on every guide, the
>    same date as `dateModified`, and a test that compares the two. Only the guides
>    carry `<lastmod>` in the sitemap; a date every page shares is the build clock,
>    and a crawler learns to ignore it.
> 3. **The OpenAI feed.** `openaiFeed()` in `src/exportFeed.ts` →
>    `dist/openai-feed.csv`: `79.99 GBP`, `in_stock`, GTIN-or-MPN-with-brand, the
>    three policy URLs, and `is_eligible_checkout=false` because there is no ACP
>    checkout here to claim.
> 4. **The AI referrer counter.** `src/referrer.ts` (hostname table, one canonical
>    list), `api/referrer.ts` (POST counts, GET reports the week), and a beacon in
>    the page JS that only fires when the referrer is an assistant. No cookie, no
>    path, no address. The source also rides through Stripe metadata onto
>    `order.referrer`, so "did ChatGPT send a sale" is a field, not a guess.
> 5. **`/.well-known/ucp`.** Version `2026-04-08`, catalog and cart capabilities,
>    and a `status` block that says the cart half is waiting on the payment provider.
>
> **What it needs now** is not code: Stripe key → webhook → KV → an Aosom trade
> feed → a domain → Search Console and Merchant Center → an Awin programme.
> `GETTING-SET-UP.md` has the clicks; `AUDIT-2026-11-20.md` §5 has the links.
> After KV exists, `/api/referrer` starts keeping its counts instead of holding
> them for the life of the instance — that is the only new env dependency.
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
