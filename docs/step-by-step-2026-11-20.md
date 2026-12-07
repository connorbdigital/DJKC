# Step by step: everything that is waiting on you

*Written 20 November 2026. This is the do-it order, not the wish list — each step
says what to click, what to paste, how to know it worked, and what it looks like
when it did not.*

Two rules before you start:

1. **One step at a time, and check it before the next.** Every step below has a
   check that takes ten seconds. Doing all eleven and then checking is how people
   end up not knowing which key was wrong.
2. **After any environment variable, redeploy.** Vercel does not push a changed
   variable into a running deployment. Settings → Environment Variables → Save →
   Deployments → the newest → ⋯ → **Redeploy**. Skip this and the code still sees
   the old value, and you will think the key is wrong when it is only stale.

The single best thing to keep open while you do this:

> **<https://ecommerce-two-psi-13.vercel.app/api/readiness>**

That page names every variable the shop reads, says whether it is `set` or
`missing`, and tells you the next one to do — it never shows a value. Reload it
after each step and watch it turn green. When the shop is complete it says
`canTakeMoney: true`, `canRecordOrders: true`.

---

## Step 1 — The Stripe test key (10 minutes, unlocks checkout)

Nothing else on the shop matters until this exists: without it, `/api/checkout`
answers `503` and takes no card.

1. Go to <https://dashboard.stripe.com/test/apikeys>. Make sure the **Test mode**
   toggle (top right) is **on**.
2. Under *Standard keys*, the **Secret key** row → **Reveal test key** → copy it.
   It starts `sk_test_`. Copy it once; do not paste it into a chat, a doc or a
   commit.
3. In Vercel: project **ecommerce** → **Settings** → **Environment Variables**.
4. **Key** `STRIPE_SECRET_KEY`, **Value** the `sk_test_…` you copied,
   **Environments**: tick **Production** (and Preview if you want previews to be
   able to take a test payment). **Type**: **Sensitive**. **Save**.
5. **Redeploy**: Deployments → newest → ⋯ → Redeploy. Wait for *Ready*.
6. **Check:** open `/api/readiness`. `STRIPE_SECRET_KEY` should say `set`, with
   the note `test key`, and `canTakeMoney` should now be `true`.
7. **Check the whole path, once:** open
   <https://ecommerce-two-psi-13.vercel.app/shop.html>, add any one product,
   go to the basket, checkout. You will land on a real Stripe page. Pay with
   **4242 4242 4242 4242**, any future expiry, any three-digit CVC, any postcode.
   You should come back to `/order-complete.html`.

**If it fails:** `503` still? The variable is on the wrong project (it is
**ecommerce**, not djkc) or you did not redeploy. `500`? Read the JSON body — it
names what is wrong.

**Then, and only when the test card works, the live key:** verify the business in
Stripe (Business settings → Activate), take the `sk_live_…` key, replace the
variable, redeploy. Same check, but `/api/readiness` now says `live key`.

---

## Step 2 — The Stripe webhook (5 minutes, makes a payment an order)

Without this, money is taken and nothing is written down.

1. Stripe → **Developers** → **Webhooks** → **Add endpoint**.
2. **Endpoint URL:** `https://ecommerce-two-psi-13.vercel.app/api/stripe-webhook`
3. **Events:** select `checkout.session.completed` and
   `checkout.session.async_payment_succeeded`.
4. **Add endpoint**, then on the endpoint page → **Signing secret** → **Reveal**
   → copy the `whsec_…`.
5. Vercel → **ecommerce** → Environment Variables → `STRIPE_WEBHOOK_SECRET` =
   that value, Production, Sensitive → **Save** → **Redeploy**.
6. **Check:** `/api/readiness` shows `STRIPE_WEBHOOK_SECRET` as `set`.
7. **Check for real:** Stripe → the endpoint → **Send test event** →
   `checkout.session.completed`. It should answer **200**. A `400` means the
   secret does not match.

---

## Step 3 — A KV store (10 minutes, so an order survives)

Vercel KV (Upstash under the hood) is the shop's memory: orders, the referrer
count, and the new page counter.

1. Vercel → **Storage** → **Create Database** → **Upstash for Redis** (or **KV**,
   whichever your dashboard offers) → name it `djk-shop` → region **London
   (eu-west-2)** if offered → **Create**.
2. On the database page → **Connect Project** → choose **ecommerce** →
   environments **Production and Preview** → **Connect**.
   This writes `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or the `UPSTASH_*`
   pair — the code reads either) into the project. You do not copy them by hand.
3. **Redeploy** the ecommerce project.
4. **Check:** `/api/readiness` now shows `KV_REST_API_URL + KV_REST_API_TOKEN` as
   `set`, and `canRecordOrders: true`.
5. **Check the counter, which is new:** open
   <https://ecommerce-two-psi-13.vercel.app/api/hit> in a browser. You should see
   JSON with `"recording": true` and a `totals` array of seven days. If it says
   `recording: false`, the store is not connected to **this** project.
6. **Check it counts:** open two shop pages, wait ten seconds, reload
   `/api/hit`. Today's number should have gone up by two.

---

## Step 4 — The confirmation email (15 minutes, needs DNS)

Skip this and Stripe's own receipt is all a customer ever gets.

1. Sign up at <https://resend.com> (free tier: 3,000 emails a month).
2. **Domains** → **Add Domain** → `sitebuildup.co.uk`. Resend shows three or four
   DNS records (an MX, one or two TXT for SPF/DKIM, sometimes a CNAME).
3. In Cloudflare → **sitebuildup.co.uk** → **DNS** → **Records**, add each one
   **exactly** as Resend shows it, **DNS only** (grey cloud, never proxied — a
   proxied MX breaks mail silently). Wait for Resend to say **Verified**
   (usually minutes; up to an hour).
   The same six records for `hello@` are already written out in
   [email-on-sitebuildup-2026-11-20.md](email-on-sitebuildup-2026-11-20.md).
4. **API Keys** → **Create API Key** → permission **Sending access** → copy the
   `re_…`.
5. Vercel → **ecommerce** → Environment Variables, two rows:
   - `RESEND_API_KEY` = the `re_…` (Sensitive)
   - `ORDER_EMAIL_FROM` = `Hearth & Grain <orders@sitebuildup.co.uk>`
     (the address must be on the verified domain)
   **Save** → **Redeploy**.
6. **Check:** buy one test product with the test card again. Within a minute the
   confirmation email arrives, with the line-by-line total, the 14-day right, and
   no delivery date promised.

**If it fails:** Resend → **Logs** shows the exact refusal (`domain not verified`,
`from not allowed`). The order itself is still recorded; only the email is
missing.

---

## Step 5 — The Studio's own keys (15 minutes, three tabs come alive)

All in Vercel → project **studio** → Settings → Environment Variables. Add each,
then **one redeploy at the end**.

| Variable | Where to get it | What it unlocks | Check |
| --- | --- | --- | --- |
| `ANTHROPIC_API_KEY` | <https://console.anthropic.com> → API keys | The **Agent** tab drafts files | Agent tab stops refusing; on a **preview** too, so tick Preview as well |
| `VERCEL_TOKEN` | Vercel → **Account Settings** → **Tokens** → Create, scope **read** | The new **Deploys** tab: is production live, and from which commit | Open the tab: three projects, each with a commit and an age |
| `VERCEL_TEAM_ID` *(optional)* | Vercel → Team settings → the ID in the URL or settings | Deploys for a team account | Only needed if the three projects live under a team |
| `ATLAS_STORE_TOKEN` *(optional)* | Make one up: 32+ random characters | Atlas projects follow you between machines instead of living in one browser | Atlas → projects panel: the line under the list says *kept outside this browser*; paste the same token into `localStorage["atlas:store-token"]` |
| `CLOUDFLARE_API_TOKEN` *(optional)* | <https://dash.cloudflare.com/profile/api-tokens> → Custom token → **Zone → DNS → Edit**, zone = `sitebuildup.co.uk` only | The **Webmail** tab can add a missing MX/TXT/CNAME after a dry run | Webmail tab stops saying "no token"; it still shows the payload before sending |

**Check the Deploys tab:** <https://studio-connorbdigital.vercel.app/#tab=deploys>.
The right answer is three rows like *"Live from 9ebef9e, 3 hours ago."* If it says
the token was refused, the token was made with the wrong scope or was copied with
a trailing space. If it says *"not configured"*, the variable is on the wrong
project or the deployment predates it.

---

## Step 6 — The seller details (30 minutes, and the shop cannot legally sell without them)

The shop refuses to switch selling on with any of these missing — that is the
guard in `commerce/src/seller.ts`, and it is a refusal with a list, not a warning.

1. Open `commerce/src/seller.ts`. Fill in, in `SELLER`:
   - `legalName` — the name on the invoice, exactly as Companies House has it
   - `companyNumber` — eight characters, e.g. `12345678`
   - `registeredAddress` — one line, comma separated
   - `vatNumber` — `GB` + nine digits, or leave `null` if you are not VAT
     registered (which is honest, and the pages say so)
   - `returnsAddress` — where a parcel actually goes, which is often not the
     registered address
   - `email` and `phone` — real ones (see step 7)
2. Commit and merge. The pages that read these — `/pages/terms.html`,
   `/pages/privacy.html`, `/pages/imports.html` and every product page's seller
   block — regenerate on the next deploy.
3. **Check the guard:** `cd commerce && SELLING=on npm run site`. It should print
   *"The seller details are complete."* If it refuses, it prints the missing
   fields by name.
4. Turn selling on: Vercel → **ecommerce** → Environment Variables →
   `SELLING` = `on` → **Save** → **Redeploy**.

**If `SELLING=on npm run site` fails locally**, it leaves `catalogue/dist` empty —
run plain `npm run site` afterwards to put it back. (This bites everybody once.)

---

## Step 7 — The shop's real name, and a phone that rings

- **Trading name:** `commerce/catalogue/site.ts`, `BRAND.name`, and
  `SELLER.tradingName`. Two places, same string, or the privacy page and the
  invoice disagree.
- **Phone and headset:** the band's real number is on the booking pages; the shop
  needs a number a person answers, or none at all. A number that rings out is
  worse than a form, because it is a promise.
- **Check:** after the deploy, open `/pages/imports.html` and read the first
  paragraph. It is generated from `SELLER`, so if it reads correctly there, every
  legal page does.

---

## Step 8 — WordPress: the shop bridge (20 minutes)

This is the plugin built in this repository, in `wordpress/djk-shop-bridge/`.
It lets a WordPress site sell what the shop publishes — and it is the same code
you would hand a client, so run it once on a staging site before a real one.

**A. Make the zip** (on your machine, from the repository root):

```bash
cd wordpress
zip -r djk-shop-bridge.zip djk-shop-bridge -x '*.DS_Store'
```

**B. Install** on the WordPress site:

1. WordPress admin → **Plugins** → **Add New** → **Upload Plugin** → choose
   `djk-shop-bridge.zip` → **Install Now** → **Activate**.
2. If WooCommerce is not installed: **Plugins → Add New → search "WooCommerce" →
   Install → Activate**, and skip its setup wizard (the products come from the
   feed, not the wizard).
3. **Tools → Shop bridge**. The catalogue URL is prefilled with the shop's own
   `products.json`. Change it if you are pointing at a different deployment.

**C. The dry run — read it before clicking anything.** The screen shows three
tables: *Would be created*, *Would be updated*, *Already in step*. On a fresh
WooCommerce you should see 32 in the first, 0 in the other two. Above them, any
*warnings*: a product with no readable price is listed there and skipped, never
imported at zero.

**D. Import.** Tick *"I have read the plan above…"* → **Import the catalogue**.
The banner then says how many were created, updated, skipped and failed.

**E. Check it took:**
- WooCommerce → **Products**: every product has a price and a status of
  *Published*; stock matches the feed.
- Run the import a second time. It must say **0 created, 0 updated, 32 already in
  step**. If it creates 32 more, the SKUs did not match and something is wrong —
  stop and say so.
- Add `[djk_catalogue limit="6" columns="3"]` to any page. Prices and titles come
  from the feed; there is no price typed into the page.

**F. Check the counter.** View three pages on the site, then
`/wp-json/djk/v1/counter` — today's number should have gone up. Then check the
promise: in your browser's dev tools → Application → Cookies, there must be no
cookie from this plugin, and Network shows one `admin-ajax.php` POST per page.

**What it will not do, by design:** it never deletes a product, never posts a
price back to the shop, and never touches categories, tags, shipping or tax — so
your edits survive the next import.

---

## Step 9 — sitebuildup.co.uk: three edits in another repository

This site is **not in this repository** — it deploys from its own project, so
these are edits in that checkout. The audit found three things, in this order:

**(a) One price ladder.** The homepage hero says *from £795*, the services strip
says *Website Design £995* and *Mobile Apps £3,995*, and `/pricing` says *£995 /
£2,495 / £5,995* with apps at *£6,995*. Pick one number per service and one entry
price, then make the hero, the strip and `/pricing` agree. Nothing else on that
site can be trusted by a buyer while the prices argue with each other.

**(b) `/llms.txt`.** There is none, while `robots.txt` welcomes GPTBot and
ClaudeBot by name. This repository writes one for every site it builds
(`scripts/build-static-pages.mts` for the band, `catalogue/scripts/build-site.mts`
for the shop, and the Studio since #118) — copy that shape: a title, one line
saying what the business is, the services with prices, the pages that answer
questions, and the contact.

**(c) Real case studies.** Three currently use stock photographs and invented
client names, which the DMCC Act 2024 treats as a banned practice rather than a
style. Either replace them with one real job (photographs of the actual work, the
client's own words, permission in writing) or remove them and say what you have
built instead. An empty case-study section costs less than a fake one.

Each of these is in the todo as a single *Now* item: **sitebuildup.co.uk: real
case studies, an /llms.txt, and one price ladder.**

---

## Step 10 — Two decisions, not builds

**(a) Vercel preview protection — decided, and there is one click left.** The
decision is written down in `studio/src/previewProtection.ts`: **protection
stays on**, and the screenshot job gets a bypass secret, because turning
protection off is a decision made once and never revisited. The code sends
Vercel's bypass header to hosts this repository owns and nowhere else, and sends
nothing when the secret is missing — so nothing regresses while you do this.

What you do: Vercel → project → **Settings → Deployment Protection →
Protection Bypass for Automation → Generate**. Copy it, then GitHub → the repo →
**Settings → Secrets and variables → Actions → New repository secret**, name
`VERCEL_AUTOMATION_BYPASS_SECRET`. The next Monday run (or a manual
**Homepage screenshots → Run workflow**) photographs the previews instead of
reporting a login wall.

**(b) The Hobby build quota.** The Hobby plan limits builds per day; rapid merges
run out and a deploy fails with a quota message (the site keeps serving the last
good deployment — nothing breaks). Decide whether to upgrade to Pro (~$20/mo,
4× the builds and no queue), or to batch merges. Nothing in the code changes
either way; the Deploys tab now shows you when the last good commit went live.

---

## Step 11 — AliExpress, and ten real prices

You already have the account; what is missing is prices from the market you will
actually be compared against.

1. Sign in at <https://www.aliexpress.com>. Open the **Open Platform**
   (<https://open.aliexpress.com>) and create an app for the *Affiliate* or
   *Dropshipping* API. Approval takes a few days; ask for the **UK** market in the
   request.
2. Meanwhile, take the first ten candidates in `commerce/catalogue/products.csv`
   and for each one write down, on aliexpress.com, searching from a **UK** postcode:
   the **UK price including delivery**, the **UK warehouse** seller (vs CN), and the
   landed price. That is the number the shop prices from — not the CN cost plus a
   margin.
3. **Or pull them straight from the API** once the app is approved — this writes
   the nine columns the importer reads, with `UK Price` left blank on purpose:

   ```bash
   cd commerce
   ALIEXPRESS_APP_KEY=… ALIEXPRESS_APP_SECRET=… \
     npm run pull:aliexpress -- --keywords="bamboo shelf" --pages=3 --shipping=2.50
   ```

   `--dry-run` prints the signed request without sending it; `--shipping` is
   required because the API returns no freight.

4. Put them in the CSV (`RRP` is the UK price), then:

```bash
cd commerce
npm run margins      # prices the whole catalogue against the £6 floor
npm run site         # regenerates catalogue/dist, including products.json
```

5. **Check:** `products.json` has a price for every row, and the shop's product
   pages show the same number. The 10% undercut stays the default position — the
   margins report shows you what it costs before you commit to it.

The full procedure, including what the API returns and the columns it needs, is
in [aliexpress-import-runbook.md](aliexpress-import-runbook.md).

---

## Step 12 — The last three, whenever

- **Order one at retail and time it.** Buy one product from a competitor, time
  the delivery, keep the packaging. It is the only way to know what the shop can
  honestly promise, and it costs one order.
- **Google Business Profile** for SiteBuildup: <https://business.google.com> —
  free, and the fastest visible improvement to local search.
- **Photography.** The shop's product images are generated placeholders and say
  so in the alt text. One real photograph per line beats thirty illustrations.

---

## The order, if you only do one thing a day

| Day | Do | Why that one |
| --- | --- | --- |
| 1 | Step 1 (test key) | The whole shop becomes real: a card can be taken |
| 2 | Steps 2 and 3 (webhook, KV) | The money becomes an order that survives a restart |
| 3 | Step 4 (email) | The customer hears from you, not only from Stripe |
| 4 | Step 5 (Studio keys) | Deploys and the Agent stop being guesswork |
| 5 | Step 6 (seller details) | The shop can lawfully switch selling on |
| 6 | Step 7 (name, phone) | Every legal page reads correctly |
| 7 | Step 8 (WordPress) | A second sales channel, in an afternoon |
| 8 | Step 9 (sitebuildup) | The agency starts quoting one set of prices |
| 9 | Step 11 (ten prices) | The catalogue is priced from the market it sells into |
| 10 | Step 12, and step 10's two decisions | The last of the list |

---

*If a step here does not match what you see, the repository is right and this page
is a bug — the tests and the code are the source of truth, and every claim above
is checkable from them.*
