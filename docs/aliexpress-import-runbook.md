# Getting an AliExpress product onto this shop

A runbook, in the order you do it. It assumes the rule from §3c of the sourcing doc:
**the UK market sets the price, the cost model decides whether the line may exist.**

The whole thing is four commands. The work is in steps 1 and 2, and it is not typing — it is
finding a UK price for a product that a Chinese seller describes in eleven words.

---

## 1. Get the rows out of AliExpress

AliExpress is a marketplace, not a supplier portal, so there is no clean "download my
catalogue" button that everyone has. Three routes, best first:

**a. DSers (or AutoDS), which is built for exactly this.** Connect the store, push the product
you are considering into the import list, then export the list as CSV. You get SKU, title, the
seller's price, shipping and often the image URL in one file — which is five of the nine
columns you need. If your account does not show an export button, do not fight it: route (c)
takes ten minutes for twenty products.

**b. The order history, for a product you have already bought.** Order details show what you
*actually paid* — item, shipping, any tax — which is a better cost than the listing's headline
price, because the headline price is the one that changes at checkout. Useful for the first
parcel of anything before you list it.

**c. Your own spreadsheet.** This is what most people end up doing, and it is fine, because the
importer only wants nine columns and matches the headers loosely:

| Column | What goes in it | If you do not have it |
| --- | --- | --- |
| `SKU` | the AliExpress item ID, so you can find it again | it will fall back to the row number, which is useless later — type the ID |
| `Product Name` | the seller's title, roughly | required |
| `Price` | the item price | required — this is the cost |
| `Shipping` | what they charge to send it to the UK | leave blank only if it really is free |
| `UK Price` | **the price the same product sells for on a UK site** | required — this is the whole exercise |
| `Image` | the main image URL | required, or the row is refused (and it is their photo, see step 6) |
| `Category` | Home, Kitchen, Garden… | falls back to `General` |
| `Ships From` | `CN`, `UK`, `EU`, `US` — or the words `China`, `Shenzhen`, `Spain` | **blank means China**, so type `UK` when it is UK-warehoused |
| `Orders` | the number sold on the listing | thin signal only; under 100 triggers a warning |

Add a `Benchmark URL` column if you like. The importer ignores it, and in three weeks it is the
only thing that tells you why you thought £26 was the market.

## 1a. "Can I import all of AliExpress?" — no, and here is what you can do instead

There is no button that downloads the catalogue. AliExpress lists hundreds of millions of items
across a hundred storefronts, and it has no interest in handing that to a competitor's shop. What
exists is slower and better:

| Route | What you get | The catch |
| --- | --- | --- |
| **AliExpress Open Platform / Affiliate API** (`aliexpress.affiliate.product.query`, hot-product endpoints) | Keyword and category searches, paged, with price, image, orders and a product URL — the exact nine columns, as JSON. **Built:** `npm run pull:aliexpress` below | Needs an approved app key and secret; daily request caps (in the hundreds to a few thousand, and they move); each page returns tens of items, not thousands, so a category takes a loop and a night |
| **DSers / AutoDS bulk import** | Everything in your import list, exported as CSV | Only what you pushed there; volume limits on the cheaper plans |
| **AliExpress Dropshipping Center** | Best-selling products per category, with order counts | Built for browsing, not exporting — you copy what you need |
| **Scraping** | Anything | Against the terms, blocked within a day, and the numbers go stale in a week |

The affiliate API is the nearest thing to a bulk import, and it is worth being precise about the
ceiling: a few thousand calls a day at tens of products a call is a **category**, not a catalogue.
That is the right size anyway — see §3 for why 200 shortlisted lines beat 200,000 rows.

### The pull, which is now a command

```bash
cd commerce
ALIEXPRESS_APP_KEY=… ALIEXPRESS_APP_SECRET=… \
  npm run pull:aliexpress -- --keywords="bamboo shelf" --pages=3 --shipping=2.50

# a category, a night's worth, one page every couple of seconds
… --category=100003070 --pages=20 --out=catalogue/aliexpress-raw.csv

# the signed request, sent nowhere, when something is refused
… --dry-run
```

Three things it will not do for you, all for the same reason — a number nobody
entered is a guess wearing a number's clothes:

- **`--shipping` is required.** The product query returns a price, not freight.
  `--shipping=0` is allowed; it is a claim that the seller ships free, and it is
  written into every row so a later reader can see it was a claim.
- **`UK Price` is blank.** The importer turns a blank benchmark into
  `catalogue/aliexpress-todo.csv`, which is where the judgement belongs.
- **`Ships From` is blank unless the listing says.** Blank means China to the
  importer, so a UK-warehoused line has to be marked by hand — and should be,
  because the delivery promise and the import charges change with it.

A refusal on page nine keeps the eight pages already fetched: `15` is the
signature (check the secret and the clock), `11` is the daily cap (continue
tomorrow). What it prints at the end is the next command, not a summary nobody
reads.

### The bulk shape this pipeline is built for

Pull more than you can price, then price what you keep. The importer writes the work, not just
the result:

```bash
# 1. a category export, 5,000 rows or whatever the API gave you
npm run import:aliexpress -- category-2026-11-20.csv

#    → "4,812 rows need a UK price — wrote catalogue/aliexpress-todo.csv"
#      SKU,Product Name,UK Price,Benchmark URL

# 2. fill the prices in over a week, in a spreadsheet, with the URLs
# 3. run it again, and the to-do becomes a catalogue
npm run import:aliexpress -- category-2026-11-20.csv --benchmarks=catalogue/aliexpress-todo.csv
```

Rows you have not priced are refused with a reason and written to the to-do; rows you have priced
are listed, or refused with the price they would have needed. Nothing is guessed, and nothing is
silently dropped. Five thousand rows take about two seconds to price, so the only thing that ever
makes this slow is the human judgement about what "the same product in the UK" means — which is
exactly the part that should not be automated.

## 2. Find the UK price properly — this is the actual skill

The benchmark is the cheapest **like-for-like** UK listing: same material, same size, same pack
count. Then write down where you got it. Three traps, all of which flatter the number:

- **Multipacks.** A UK listing for four coasters is not the market for one coaster. The sample
  export's marble coasters are a set of four, so the benchmark is a set of four.
- **"Was" prices.** A struck-through £39.99 with £19.99 underneath is a marketing position, not
  a price. Use what it actually sells for today.
- **Marketplace listings of the same AliExpress item.** A £9.99 Amazon listing for this exact
  product is not the UK market — it is a competitor doing your trick with more traffic. Use a
  retailer who buys in bulk and sets a real shelf price: Argos, Dunelm, The Range, John Lewis,
  Wayfair, Wayfair's own-brand ranges, Robert Dyas. Those prices are the ceiling a shopper
  compares you to.

If nobody in the UK sells it, that is not an opportunity, that is **no benchmark** — and the
importer will refuse the row, correctly. "Nobody sells this here" usually means "nobody can sell
this here profitably at a price anyone will pay".

## 3. Price it

```bash
cd commerce
npm run import:aliexpress -- examples/aliexpress-export-sample.csv --sweep
```

`--sweep` shows the whole file at seven undercut levels before writing anything, and then each
listable product's price rungs. Drop the flag to just list at the configured 10%.

```bash
UNDERCUT_BPS=750 MIN_MARGIN_BPS=2000 npm run import:aliexpress -- my-export.csv
```

## 4. Build the pages and look at them

```bash
npm run art  my-export.csv     # art is committed, never rendered at build time
npm run site my-export.csv     # writes catalogue/dist
npm run serve:catalogue         # or open the file
```

The build *will* complain on the first run. It complains because the row has no description, no
GTIN and no MPN, all of which the validator is right to want and none of which AliExpress gives
you. That is the gate working, not a bug.

## 5. Read the refusals, they are the most valuable output

Every refused row prints the price it would have needed and the benchmark it was measured
against. Two different failures, two different responses:

- *"It needs £13.10 against a £14.99 benchmark"* — the product is fine, your undercut is too
  deep, or your cost is too high. Sweep it, then talk to the seller about a bulk price.
- *"It would need £28.00, which is above the market"* — the product cannot work here. Cast iron
  is heavy; the shipping is the biggest line on the invoice and no commission fixes it. Drop it.

## 6. Before it goes live — four things the script cannot do

1. **A paragraph in `catalogue/editorial.ts` per SKU.** Living with it, what it is not for,
   before you order. The build refuses a catalogue where a line has no original copy, because
   the supplier's title is not a description.
2. **A photograph you own or are licensed to use.** The seller's image is theirs. Ask in
   writing, or shoot it — a £20 lightbox and a windowsill is enough for homeware.
3. **The `Origin` column is the promise.** `CN` gives 10–20 working days and a customs note;
   `UK` gives 2–4 days. Never type `UK` for a warehouse you have not seen a dispatch confirmation
   from.
4. **The pre-contract facts.** Who pays return postage, where the return goes, who is the
   importer — the five duties in §3b of the sourcing doc. They are yours even when the parcel
   is not.

## 7. After the first sale

Order it yourself, from the listing, at the retail price — the "order after the sale" model in
§3b. Keep the tracking, put the window on the page, and watch the delivery date against the
promise. One late line is a customer service email; a pattern is a promise you cannot keep.
