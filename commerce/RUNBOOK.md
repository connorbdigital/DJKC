# The runbook: seven steps, in the order that works

Everything in this file needs something only you can do — a card, an identity
document, a phone number, or a click in a dashboard I cannot reach. Nothing here
is code: the code is finished and tested.

Each step says **what it unlocks**, **the exact clicks**, **what to paste where**,
**how to know it worked**, and **what it costs**. Do them in order; step 2 cannot
work without step 1, and step 6 cannot work without step 5.

The whole thing takes about three hours, spread over two weeks, because two of the
steps are other people deciding things (a supplier and an affiliate network).

| # | Step | Time | Cost | Unlocks |
| --- | --- | --- | --- | --- |
| 1 | Stripe secret key | 10 min | free (test mode) | the basket can become a payment |
| 2 | Stripe webhook | 10 min | free | a payment becomes an order |
| 3 | KV store | 5 min | free tier | the order has somewhere to live |
| 4 | Supplier feed | 1–2 weeks, mostly waiting | free | real products, GTINs, photography |
| 5 | Domain | 20 min | ~£10/year | an address you can put on a card |
| 6 | Search Console + Merchant Center | 1 hour | free | being found, and the feed scoreboard |
| 7 | Awin | 10 min, then waiting | free | commission without stock |

---

## Step 0 — read this first: the shop works without any of it

Two doors, and they are not the same:

- **`/api/readiness`** answers "what is configured, what is not, and the one next
  step" as JSON. It never returns a secret, only whether one is set. Open it before
  and after every step below; the `next` field tells you what to do next, in the
  code's own words.
- **`/api/checkout`** with a GET answers about itself: `"key":"set"`,
  `"webhook":"set"`, `"orders":"store"`. Three words, and you know where you are.

Right now, today, every one of those reads `missing`. That is why the shop prices a
basket and then refuses to take a card, with a sentence saying so.

**Test mode first.** Steps 1–3 can be done entirely with `sk_test_…` keys and a test
card (`4242 4242 4242 4242`, any future expiry, any CVC). Do that before you do
anything with real money: a paid test order that appears in KV with the right lines
is the only proof the loop closes.

**One command instead of eleven browser tabs.** `npm run verify` checks the build in
`catalogue/dist` with no network at all; `npm run verify -- --url https://your-domain.co.uk`
checks the live deployment, including the functions, and prints a tick or a cross for
each of the eleven things a shop has to answer — with the one next step at the bottom.
It exits non-zero when something is wrong, so CI runs it too. Every "how you know it
worked" below is a special case of that command.

---

## Step 1 — the Stripe secret key (10 minutes)

**Unlocks:** the basket can become a payment. Without it `/api/checkout` answers
503 with the truth rather than failing silently.

1. Go to <https://dashboard.stripe.com/apikeys>. Sign in, or create an account —
   it takes an email and a name, no company documents and no bank details to start.
2. Check the **Test mode** toggle (top right) is **on** for now.
3. Under **Standard keys**, find **Secret key** and click **Reveal test key**. It
   starts `sk_test_`. Copy it.
   - Do **not** copy the *Publishable* key: it is not used anywhere in this build,
     because the card form is Stripe's own page.
   - Do **not** use a restricted key. The code needs to create sessions, and a
     restricted key without `write` on Checkout sessions fails with a 403.
4. Open <https://vercel.com/connorbdigital/ecommerce/settings/environment-variables>
   → **Add New** → Key `STRIPE_SECRET_KEY`, Value the `sk_test_…` string, tick
   **Production**, **Preview** and **Development** → **Save**.
5. Also add, while you are here: Key `SHOP_URL`, Value `https://your-domain.co.uk`
   (or the `vercel.app` address for now). It is what Stripe sends the customer back
   to. Without it the code guesses from the request headers, which is right on
   Vercel and wrong everywhere else.
6. **Redeploy** — environment variables only take effect on a new deployment:
   **Deployments → ⋯ on the newest → Redeploy**.

**How you know it worked:** open `https://your-domain/api/checkout` in a browser.
You want `"key":"set"` and `"mode":"test"`. Then add something to the basket and
press Checkout: you should land on a Stripe page with the right line items and
£3.95 delivery (or £0.00 over £40).

**Cost:** nothing. Stripe takes 1.5% + 20p per UK card payment once you go live, and
nothing until then.

---

## Step 2 — the webhook (10 minutes)

**Unlocks:** a payment becomes an order. A key without a webhook takes money that
nobody is told about — the worst failure state a shop has, because the customer is
charged and nothing is written down.

1. Go to <https://dashboard.stripe.com/webhooks> → **Add an endpoint**
   (test mode still on).
2. **Endpoint URL:** `https://your-domain.co.uk/api/stripe-webhook`
   - It must be `https`, it must be the exact path, and it must not have a trailing
     slash.
3. **Select events** — exactly these three, which are the three the code handles:
   - `checkout.session.completed`
   - `checkout.session.expired`
   - `charge.refunded`
4. **Add endpoint**. On the endpoint page, under **Signing secret**, click
   **Reveal** and copy the `whsec_…` value.
5. Vercel → **Settings → Environment Variables** → add `STRIPE_WEBHOOK_SECRET` with
   that value, for Production and Preview → **Redeploy**.

**How you know it worked:** on the webhook page, **Send test event** →
`checkout.session.completed`. Then open `https://your-domain/api/checkout` and
expect `"webhook":"set"`. Then do a real test checkout with `4242 4242 4242 4242`;
the webhook page should show a **200**, and `/api/readiness` should now say orders
are being recorded — or say `KV` is missing, which is step 3.

**If it answers 400:** the signing secret is wrong (a `whsec_` from a different
endpoint, or Stripe's *API* key pasted by mistake). The code will not accept an
unsigned event, by design.

**Cost:** nothing.

---

## Step 3 — somewhere for the orders to live (5 minutes)

**Unlocks:** the order record, the fulfilment queue, and — this is the new one —
the AI referrer counts, which stop resetting with the function.

1. Vercel → <https://vercel.com/connorbdigital/~/stores> → **Create Database** →
   choose **Upstash Redis** (the marketplace integration) → free tier.
2. Name it anything (`orders`), region **eu-west-1** or the closest to your
   customers, and **Connect** it to the **ecommerce** project.
3. Vercel writes `KV_REST_API_URL` and `KV_REST_API_TOKEN` into the project for you.
   Do not type them by hand. (If you use Upstash directly instead, the variables are
   `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` — the code reads either,
   preferring the Vercel names.)
4. **Redeploy.**
5. Optional but useful: in Vercel → **Settings → Environment Variables**, nothing
   else is needed. `SUPPLIER_NAME` stays unset until step 4, which means "fulfil by
   hand" — a legitimate answer, not a broken one.

### "I created the database — did I have to connect it?"

Yes. **Creating a database and connecting it to a project are two different
actions**, and only the second one does anything. A database sitting in your Vercel
or Upstash account with no project attached is a database nothing can read: the
ecommerce project still has zero environment variables, and the shop still says
`"orders":"no store"`.

The tell is the project's variable list, which is empty until the connection is made
(I checked `prj_Ugr91fZ4HzPcOMKzZVqHDt96ntgl` and it has none). Nothing in the
repository can fix that — the variables have to come from the store.

**Connecting it, three ways, in order of least clicking:**

1. **From the project (best):** Vercel → project **ecommerce** → **Storage** tab →
   your database → **Connect Project** → choose **ecommerce** → tick **Production**,
   **Preview** and **Development** → **Connect**. All three, not just Preview: a
   store connected to preview only is the classic "it works on the branch" bug.
2. **From the store:** Vercel → **Storage** (or <https://vercel.com/connorbdigital/~/stores>)
   → your database → **Connect Project** → same three environments.
3. **By hand, from Upstash:** <https://console.upstash.com> → the database →
   **REST API** → copy the URL and the token → Vercel → **Settings → Environment
   Variables** → add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for all
   three environments. The code reads these names too, so this works without the
   integration. Do not use the `redis://` connection string: the shop speaks REST,
   because that is what survives a cold start.

**Then redeploy.** Environment variables are baked into a deployment; adding one
does not change the deployment that is already serving traffic. Every step below
that says "add a variable" means "add it, then redeploy".

### What the connection actually writes

The Vercel/Upstash integration adds **five** variables, all `sensitive`, all
scoped to **preview and production** — and only two of them are used:

| Variable | Used? | What it is |
| --- | --- | --- |
| `KV_REST_API_URL` | **yes** | The REST endpoint every command is POSTed to |
| `KV_REST_API_TOKEN` | **yes** | The bearer token for it |
| `KV_REST_API_READ_ONLY_TOKEN` | no | Read-only token, for a client that must not write |
| `KV_URL` | no | `redis://` connection string |
| `REDIS_URL` | no | The same, different name |

The three unused ones are ignored on purpose, not by oversight: a serverless
function that opens a TCP connection to Redis has to hold it across a cold start,
and the shop would rather make one HTTPS request and forget about it. That is also
why **no SDK is installed** — no `@upstash/redis`, no `ioredis`, no dependency at
all. If a quickstart tells you to `npm install @upstash/redis`, that quickstart is
for a Next.js app using the SDK; this build calls the REST API with `fetch`.

Two things that follow from the scoping:

- **There is no `development` environment**, so `vercel env pull .env.development.local`
  gives you an empty file and a puzzle. For local work use
  `vercel env pull .env.local --environment=production`.
- **Connecting the store twice** (once from the store, once from the project) writes
  the same five variables again rather than six. Harmless. Two *different* stores is
  not: the code takes the first URL it finds, and orders then live somewhere nobody
  is looking.

**Two more things worth knowing while you are here:**

- The free tier is 10,000 commands a day, and the shop uses about five per order.
  It will not be the thing that costs money.
- One store is enough. Do not create a second one "for testing": the code takes the
  first of `KV_REST_API_URL` / `UPSTASH_REDIS_REST_URL` it finds, and two stores with
  two sets of variables is how orders end up in the store nobody is reading.

**How you know it worked:** `/api/checkout` → `"orders":"store"`, and
`/api/referrer` → `"store":"kv"`. If it still says `"no store"` after connecting,
the variables went to the wrong environments or the deploy was not repeated — in
that order, check both. Then repeat the test checkout: the order should
appear in KV under `order:ord_cs_test_…` with `history` showing
`pending → paid`.

**Cost:** free tier covers this comfortably (10,000 commands a day).

---

## Step 4 — a real supplier (1–2 weeks, mostly waiting)

**Unlocks:** products that exist. Right now the catalogue is 32 invented products
with placeholder art, and the feed says so out loud.

**Aosom trade account** (the one this catalogue's shape matches):

1. Go to <https://www.aosom.co.uk/page/business> → the trade/dropship enquiry form.
   You need: company name, Companies House number (or "sole trader" and your name),
   VAT number if registered, the site URL, and roughly what you want to sell.
2. They reply with a trade price list and, if approved, FTP or API credentials for
   the product feed. There is no instant sign-up; it is a person reading a form.
3. When the file arrives: `cd commerce && npm run feed -- --url "<the URL they
   gave you>"` downloads it into `feeds/` (git-ignored), dates it, hashes it, and
   writes a redacted manifest so you can tell two files apart later.
4. `npm run import` maps their columns onto the catalogue and reports every row it
   could not read, and why. Read the issues list — that is the whole point of it.
5. `npm run site` rebuilds, and the build prints the numbers that matter:
   `32 rows, 0 rejected` becomes `1,204 rows, 17 rejected` or whatever the truth is.
6. GTINs: the importer validates the check digit and **refuses** a bad one rather
   than publishing it. A wrong barcode attaches your listing to somebody else's
   product, which is a worse outcome than no barcode.

**BigBuy** is the other route (`npm run readiness` names `BIGBUY_API_KEY`), and it
needs the same paperwork. Do not do both at once.

**Cost:** free to apply. Aosom's trade prices are the cost of goods; the margin
arithmetic is in `COMMISSION.md`.

---

## Step 5 — a domain (20 minutes, ~£10 a year)

**Unlocks:** Search Console, Merchant Center, Awin, and an address you can put on a
business card. Everything downstream of here needs it.

1. Buy the domain — Cloudflare Registrar, Namecheap, or Vercel itself. `.co.uk` is
   £8–12/year. Nothing here depends on which registrar.
2. Vercel → **Settings → Domains** → **Add**, type the bare domain
   (`your-shop.co.uk`). Vercel adds both the apex and `www` and tells you the DNS
   records: either an `A` record to `76.76.21.21` for the apex plus a `CNAME` to
   `cname.vercel-dns.com` for `www`, or a single `NS` delegation to Vercel if you
   want Vercel to run the DNS.
3. Pick one as canonical — `www` is the safer default — and set the other to
   **Redirect to** it, status **308**.
4. Change one constant: `commerce/catalogue/site.ts`, `BRAND.url`, to the canonical
   URL. Every canonical tag, every `og:url`, the sitemap, the feed rows and the UCP
   profile read from it. Commit, push, merge: the deploy follows.
5. Set `SHOP_URL` in Vercel to the same URL (step 1), and redeploy.

**How you know it worked:** `https://your-domain.co.uk/sitemap.xml` loads, every
`<loc>` in it is the domain you chose, and `https://www.` redirects to it (or the
other way round) with a 308 — never both resolving to 200, which is the most common
duplicate-content mistake on a new shop.

**Cost:** ~£10/year, and the TLS certificate is automatic.

---

## Step 6 — Search Console, then Merchant Center (1 hour, free)

**Unlocks:** knowing what Google thinks, and the feed rejection list, which is the
only honest to-do list after a catalogue goes live.

**Search Console** — do this first, because Merchant Center will accept it as proof:

1. <https://search.google.com/search-console> → **Add property** → **Domain** (not
   URL prefix: the domain property covers apex, `www` and both protocols).
2. It gives you a **TXT record**. With Vercel DNS: **Settings → Domains → your
   domain → DNS Records → Add**, type `TXT`, name `@`, value the string.
3. **Verify**, then **Sitemaps → Add a new sitemap** → `sitemap.xml`.
4. Leave it alone for two weeks except for the **Pages** report: "Discovered –
   currently not indexed" on a hundred pages means the site is too thin, not that
   Google is slow.

**Merchant Center:**

1. <https://merchants.google.com> → create an account → country **United Kingdom**,
   timezone, business name.
2. **Verify your website** → choose **Search Console** → done.
3. **Business information**: contact email, and the two URLs it insists on — returns
   (`/pages/delivery-returns.html`) and the checkout (`/api/checkout` is a JSON
   endpoint; put the shop URL, `https://your-domain.co.uk/shop.html`).
4. **Shipping**: £3.95 standard, 2–3 working days; free over £40; £5.95 next day.
   These are read from `catalogue/site.ts`, so they already match the site.
5. **Products → Feeds → Add feed** → **Scheduled fetch** → URL
   `https://your-domain.co.uk/google-feed.csv`, daily, UK.
6. **Read the Diagnostics tab** the next day. Every disapproval names a column and a
   reason. Until a supplier feed is in, expect: no GTIN (correct — the MPN is the
   identifier) and placeholder photography (true).

**Two files you do not have to submit anywhere yet, and should still know exist:**

- `https://your-domain.co.uk/openai-feed.csv` — the Agentic Commerce Protocol
  shape. The way in is a waitlist at <https://chatgpt.com/merchants>; nothing to
  paste anywhere today.
- `https://your-domain.co.uk/.well-known/ucp` — the UCP profile. US-only protocol,
  no UK date, merchants are selected. It is a declaration, and it says which half is
  live so it does not lie in the meantime.

**Cost:** nothing.

---

## Step 7 — Awin, once the domain resolves (10 minutes, then waiting)

**Unlocks:** commission without stock. This is the route that can earn before step 4
finishes, and it needs nothing but the site and the domain.

1. <https://www.awin.com/gb> → **Sign up** as a **Publisher** (not an advertiser).
   You need: name, address, the site URL, a phone number, and roughly what the site
   is about. Approval is a human reading the site; a shop with working policies,
   real product pages and a contact page passes, and a placeholder passes for
   nothing.
2. In the dashboard: **Account → Sites → Add site** with `https://your-domain.co.uk`.
   Awin reviews it, usually 1–5 working days.
3. **Verification** is usually a meta tag or a file. If it is a meta tag, it goes in
   `catalogue/render.ts` (`renderPage`, the `<head>` block) — one line, and every
   page gets it.
4. Once approved, apply to the **Aosom** programme (advertiser ID `17151`) and
   whatever else fits the catalogue. Approval is per-advertiser.
5. Your tracked links already work: `/api/go?retailer=aosom&to=<encoded URL>` builds
   the `cread.php` link with your publisher ID from `AWIN_PUBLISHER_ID`, adds
   `clickref` for attribution, and 302s. Set that variable in Vercel when Awin gives
   you the ID, and the links stop being plain redirects.
6. Put the site in front of the programme managers with the numbers you now have:
   which pages get traffic and which assistant sent it (`/api/referrer`).

**How you know it worked:** a click on an outbound link shows up in Awin's
**Reports → Click performance** within a few hours, with the `clickref` you set.

**Cost:** nothing. Awin takes a share of the commission, which is why the rate table
in `src/affiliate.ts` carries the net figure and not the headline one.

---

## The order, if you only have one evening

Steps 1, 2 and 3 — three hours of nothing but clicking, all in test mode, and
afterwards the shop can take a test payment and write down what it sold. That is the
difference between a demonstration and a shop.

Then stop. Steps 4 and 7 are waiting on other people, and step 5 is a £10 decision
you should make once, not twice.

## What "done" looks like

- `/api/readiness` → `canTakeMoney: true`, `canRecordOrders: true`, and either
  `canFulfilAutomatically: true` or an honest "fulfil by hand".
- `/api/checkout` → `"key":"set"`, `"webhook":"set"`, `"orders":"store"`.
- One test order in KV with `history` showing `pending → paid → submitted`.
- A refund in Stripe moves that same order to `refunded`, once.
- `/api/referrer` → `"store":"kv"`, so the referral counts are kept rather than
  remembered.
- `https://your-domain.co.uk/sitemap.xml` exists, and every URL in it is your domain.
- `npm run verify -- --url https://your-domain.co.uk` says **11 answered as expected,
  0 did not**, and prints no `next:` line.

Until all six are true the shop is a demonstration — a good one, with working pages,
real prices and honest policies, but a demonstration. The six are clicks, not code.
