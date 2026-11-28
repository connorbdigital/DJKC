# The prompt for the next session

Paste this into a new session to continue the work without re-deriving the state.
It is written to be handed to an agent that has this repository and nothing else.

---

> **Where this is.** We are building a shop in `commerce/` — a static catalogue
> built from `catalogue/products.csv` by `npm run site`, deployed on Vercel as the
> `ecommerce` project (<https://ecommerce-two-psi-13.vercel.app>, project
> `prj_Ugr91fZ4HzPcOMKzZVqHDt96ntgl`, root `commerce`, output `catalogue/dist`).
> It has 32 invented products, five editorial guides, original copy on every
> product page, raster placeholders, a Google Merchant feed, `llms.txt`, a Stripe
> Checkout integration behind `/api/checkout`, a webhook that turns a paid session
> into an order in KV, and an Awin redirect at `/api/go`. **309 tests, `tsc` clean,
> three CI jobs green.** Read `commerce/AUDIT-2026-11-20.md` first — it is the
> current state, measured, and it supersedes anything you remember.
>
> **What it is not.** It cannot take money: no `STRIPE_SECRET_KEY`,
> `STRIPE_WEBHOOK_SECRET` or KV store is set on the Vercel project. It has no
> domain, no supplier feed, no GTINs, no photography and no reviews. Do not
> pretend otherwise in code, copy or metadata, and do not invent identifiers,
> ratings or traffic figures.
>
> **What it needs now** (in this order, and say if you disagree):
>
> 1. **Cited numbers in the five guides** in `catalogue/scripts/build-site.mts`
>    (`GUIDES`). The research is unambiguous: adding a *sourced* statistic lifts AI
>    citations ~33%, a quotation up to 40%, and the guides currently cite nobody.
>    Two or three real, attributed facts per guide, with the source named in the
>    sentence and linked. No invented figures, no "studies show".
> 2. **Visible freshness.** A "checked" date that moves with the copy, honest
>    `dateModified`, and `lastmod` that is not the build clock for pages nobody
>    touched.
> 3. **The OpenAI product feed.** A second exporter next to `googleFeed()` in
>    `src/exportFeed.ts` matching the ACP product spec: id, title, description,
>    url, brand, seller, image, availability, price as `79.99 GBP`, GTIN **or**
>    MPN-with-brand, and the public policy URLs. Test it against the catalogue.
> 4. **A server-side AI referrer counter** — `chatgpt.com`, `perplexity.ai`,
>    `gemini.google.com`, `copilot.microsoft.com` — counted in KV, no cookies, no
>    identifiers, so the privacy page stays true.
> 5. **A `/.well-known/ucp` profile**, JSON only, version `2026-04-08`, declaring
>    the cart capability. Nothing to consume in the UK yet; it is a declaration, not
>    an integration.
>
> **What it needs after that** is not code: Stripe key → webhook → KV → an Aosom
> trade feed → a domain → Search Console and Merchant Center → an Awin programme.
> `GETTING-SET-UP.md` has the clicks; `AUDIT-2026-11-20.md` §5 has the links.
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
> real payment and the shop has never had a visitor.

---

## Why those five, in that order

| # | Item | Evidence | Effort |
| --- | --- | --- | --- |
| 1 | Cited statistics in the guides | +33% / +40% citation lift, measured; guides currently cite nothing | a day |
| 2 | Visible freshness | content under 6 months old is cited 3.2× more | an hour |
| 3 | OpenAI feed | ACP spec wants exactly what `googleFeed()` produces | half a day |
| 4 | AI referrer counter | ~1% of sessions, converting 42% better, currently invisible | an hour |
| 5 | UCP profile | required for a route that does not exist in the UK yet | 20 minutes |

The reasoning and the sources are in `GEO-AEO-2026-11-20.md`. The state of the
build, the tests and the blockers is in `AUDIT-2026-11-20.md`.
