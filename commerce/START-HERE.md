# Start here, in plain English

No jargon in this file. If a word elsewhere does not make sense, it is probably
explained here.

---

## What this thing is

A working online shop. It has 32 products, photographs (placeholders, honestly
labelled), prices, delivery rules, returns policy, guides, a search box and a
basket. Everything you can see works.

What it **cannot** do yet is take money. Not because the code is unfinished — it is
written and tested — but because three settings are missing, and two of them are
clicks in somebody else's dashboard.

| Missing | What it is, plainly | Where it goes | Done? |
| --- | --- | --- | --- |
| Stripe key | The password that lets the shop ask Stripe to take a card | Vercel settings | no |
| Stripe webhook | Tells the shop "that payment really happened" | Stripe dashboard + Vercel | no |
| A database | Somewhere the order is written down | Vercel | **yes** — `upstash-kv-violet-lens` |
| A deploy | Publishing the latest code so the public sees it | Vercel | blocked today, see below |

---

## The four words that keep appearing

**Deploy (or "deployment").** Vercel keeps a copy of the website for the public. When
the code changes, that copy does not change by itself — somebody has to publish a new
one. That is a deploy. Think of a printed menu: the kitchen can have a new menu on the
wall, but the tables still have the old one until it is printed. Right now the tables
have a menu from three updates ago.

**Environment variable.** A setting that lives outside the code — a password, a
database address. You type them into Vercel's settings, never into a file. That is why
nobody (including me) can see the values, only whether they are set.

**KV store.** A small database. "KV" just means key-value: you save a thing under a
name and read it back by that name. Yours is `upstash-kv-violet-lens`, and it is now
connected to the shop's project, which is exactly right. It is where an order is
written down after somebody pays.

**`npm run verify`.** A checker. It opens eleven addresses on the shop — the feeds, the
sitemap, the checkout status, the guides — and prints a ✓ or a ✗ for each, with one
line saying what to fix. That is all it is for: so nobody has to open eleven tabs.
You do not need it. It is for the day of the deploy, so that "is it live?" is a
yes/no instead of a guess.

---

## The one thing blocking today, and it is not you

Vercel's free plan allows **100 builds a day**. Today's builds are used up — that is
what `build-rate-limit` means on the checks, and it is why I could not press the
button either. It resets, and then one click publishes everything that has been
finished since: the cited guides, the OpenAI feed, the UCP profile, the referrer
counter, and the database you just connected.

**When it resets:** <https://vercel.com/connorbdigital/ecommerce/deployments> → the
top entry → **⋯** → **Redeploy** → **Production**.

If you would rather I did it, say so in a new message and I will try again — it is one
call, and it either works or tells us the cap is still on.

---

## The suppliers: Aosom and BigBuy

Two different businesses, and the order matters. **Aosom first.**

### Aosom — apply now, free

**Link:** <https://www.aosom.co.uk/page/business>

They are the trade/dropship arm of the Homcom, Outsunny and Pawhut group: home,
garden, pet, office. UK warehouses. No joining fee and no monthly fee — you pay trade
price per order, and they ship it.

**What the form will ask for, so have it ready:**

- Business name, and whether you are a limited company or a sole trader
- Companies House number (limited company) — <https://find-and-update.company-information.service.gov.uk/>
- VAT number, if you are VAT registered (if you are not, say so; they will still quote you)
- Registered or trading address, and a phone number
- Your website address — this shop. This is why the domain and a real about page matter
- What you want to sell: "home, garden and storage, single-unit dropship to consumers"
- Roughly what you expect to sell, and where you will ship from (you will not — they do)

**What happens next:** a person reads it, usually a few days. If approved you get a
trade portal with a live product feed (information, price, stock) that you can export
as CSV or XML. That file is what the shop imports.

**Ask them, in the same email:** which of their warehouses serves UK postcodes,
what carriage costs on a single large item, where returns go, and how often the feed
refreshes. Those four answers decide whether the £3.71 margin in `COMMISSION.md` holds
or evaporates on a plant pot.

### BigBuy — do not start here

**Link:** <https://www.bigbuy.eu> (register from there)

400,000+ products, and the only one of these suppliers with a proper documented API.
It also charges **about €89 a month plus a €89 sign-up fee** for the pack that gives
you dropship automation, and prices are in euros while the shop sells in pounds.

At the margin this catalogue has, €89/month is roughly **24 orders of pure overhead
every month before you earn anything**. That is the whole argument for starting with
Aosom, which is free per order. Come back to BigBuy when you are doing more than
twenty orders a month and the automation saves more time than the fee costs.

If you do want it: they will ask for company details, a VAT number (or proof you are
not VAT registered), and which pack you want. The B2B pack is free but is not the
dropship one — check before paying.

### What happens when either one says yes

You will have a file (or a URL that produces one). Then:

```bash
cd commerce
npm run feed -- --url "<the feed URL they give you>"   # downloads, dates and hashes it
npm run import                                        # maps their columns, reports bad rows
npm run site                                          # rebuilds the shop with real products
npm run verify                                        # 11 checks, tick or cross
```

The importer refuses a barcode that fails its check digit rather than publishing a
wrong one, and it lists every row it could not read, with the reason. Read that list.

---

## The thing that checks pages for SEO, AEO and GEO

There is now a page on the shop — **`/audit.html`**, linked at the bottom of every page —
where you paste any web address and it reads that page the way three different readers
would:

- **SEO** — a search engine: is there a title, a description, one clear heading, a
  canonical address, a sitemap that lists it, and a robots.txt that does not lock the door?
- **AEO** — an answer engine building a summary: are the headings phrased as questions,
  is the answer in the first paragraph, is there a visible date, a named author, and a
  link to wherever each number came from?
- **GEO** — a generative engine deciding whether to name you: is the text in the HTML
  rather than assembled by JavaScript, are the AI crawlers let in, and is the business a
  described entity with links that confirm it is really you?

It gives a tick, a cross or a question mark for each one, with what it actually found and
the single fix. **A question mark means it could not check — which is not the same as a
pass**, and it says so on the page.

It cannot see your traffic, your rankings or who links to you, because none of that is
visible from outside a site. It does not guess at them.

## The short version of everything else

- **Stripe key and webhook:** <https://dashboard.stripe.com/apikeys> and
  <https://dashboard.stripe.com/webhooks>. Full clicks in `RUNBOOK.md` steps 1 and 2.
- **Domain:** buy one, add it in Vercel, point `BRAND.url` at it. Step 5.
- **Google:** <https://search.google.com/search-console> then
  <https://merchants.google.com>. Step 6.
- **Awin (commission without stock):** <https://www.awin.com/gb>, as a publisher. Step 7.
- **Every link in one list:** `LINKS.md`.
- **The seven steps in order, with every click:** `RUNBOOK.md`.
