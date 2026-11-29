# Selling Prodigi's prints: catalogue in, orders out

You asked what was "already available" from Prodigi. The honest answer was: the ability
to **place an order**, and nothing that told the shop **what to sell**. That gap is now
closed, and this is how to use it.

Two halves, and they are separate on purpose:

| Half | What it does | Where it lives |
| --- | --- | --- |
| **Catalogue** (new) | Reads `GET /v4.0/products` and turns it into rows the shop can import | `commerce/src/prodigiCatalog.ts`, run by `npm run catalogue:prodigi` |
| **Orders** (already there) | Sends a priced basket to `POST /Orders`, reads the status back | `commerce/src/suppliers/prodigi.ts`, checked by `npm run smoke:prodigi` |

Neither one can do the other's job: a catalogue without the order adapter gets you
products you cannot fulfil, and the adapter without a catalogue gets you a checkout
nobody can buy from.

---

## 1. What Prodigi returns, and why it needed code

`GET /v4.0/products` returns, per product, a `sku`, a `description`, and a list of
variants — but **the variants are not always in the same place**:

```jsonc
{ "products": [
  { "sku": "GLOBAL-CAN-16X20", "description": "Framed canvas",
    "variants": [ { "sku": "…", "attributes": { "size": "16x20" },
                    "prices": [ { "currency": "GBP", "price": "28.50" } ] } ] },

  { "sku": "GLOBAL-PHO", "description": "Photo print",
    "printAreas": [ { "variants": [ /* same shape, one level down */ ] } ] }
] }
```

Both shapes turn up in real responses, so `variantsOf()` reads the product's own
`variants`, and — when there are none — walks `printAreas[].variants`. A product with
neither is not silently dropped: it is reported with its SKU and the reason.

Three further things the feed does not give you, each of which would be easy to fake
and is therefore refused:

| Missing | What the code does instead | Why not the obvious thing |
| --- | --- | --- |
| **GTIN / EAN** | Leaves `EAN` blank | Prodigi publishes no barcodes. A made-up 13-digit number is worse than none: it will collide with a real product somewhere and mis-route a Google Shopping feed |
| **Stock** | `Stock` blank, `Stock Status` = "Made to order" | A printed item is produced after it is bought. Writing `0` means *sold out* to every feed reader, and the site would hide its own products |
| **Photographs** | `Image URL` = `images/placeholder-art.svg` | The feed has no imagery. The shop's own placeholder is honest; a stock photo of someone else's cushion is not |

The made-to-order wording is read by the importer as **orderable but not stocked**,
which becomes `schema.org/BackOrder` on the page. That is a one-line change in
`commerce/src/importProducts.ts` (`stockFrom`), covered by a test so it cannot quietly
regress into "sold out" later.

---

## 2. Run it

### With a key

```bash
cd commerce
PRODIGI_API_KEY=your_live_key npm run catalogue:prodigi
```

It calls `https://api.prodigi.com/v4.0/products` and writes
`catalogue/prodigi-catalogue.csv`. Note the host: **the live API, not the sandbox** —
the sandbox has no product list of its own, so a sandbox key will not work here even
though it works for `smoke:prodigi`.

### Without a key, or from a saved response

```bash
curl -s -H "X-API-Key: $PRODIGI_API_KEY" https://api.prodigi.com/v4.0/products > prodigi-products.json
cd commerce
npm run catalogue:prodigi -- --from ../prodigi-products.json --out catalogue/prodigi-catalogue.csv
```

Useful flags: `--from <file>`, `--out <file>`, `--markup 2.2`, `--base <url>`.

### What it prints

```
catalogue
  products      2
  variants      4
  priced        2 (cost × 2.2, rounded up to .99)
  cheapest      £28.50 at cost
  dearest       £49.00 at cost
  not sold      3

not carried over
  barcode       none — Prodigi publishes no GTINs, so EAN is blank rather than guessed
  stock         none — made to order, so schema.org availability is BackOrder
  image         placeholder art — the feed has no photographs, and none were invented
  file          catalogue/prodigi-catalogue.csv

skipped or repaired (3):
  skipped  GLOBAL-CAN-8X10          margin: at 2.2× the cost of £2.10 the margin is £2.89, under the £6.00 floor
  skipped  GLOBAL-CAN-USD           price: no GBP price in this variant, so it cannot be sold at a price we can defend
  skipped  GLOBAL-PHO               variants: no variants in this product, so there is no SKU to order and no price to sell at

It reads back. Next, in order:
  1. open catalogue/prodigi-catalogue.csv and read the titles and prices — they are machine-written
  2. copy only the rows you want into catalogue/products.csv, keeping its header
  3. npm test && npm run site
  4. npm run smoke:prodigi with a real SKU before taking money for a print
```

**Those numbers are from a fixture, not from Prodigi's live catalogue.** No live key
was available in the session that wrote this, so nothing here is presented as their
real prices. The shape is theirs (v4.0, verified against their API documentation and
their sandbox host), the prices are made up to exercise the rules. The first thing to
do with a real key is read the output and check the arithmetic against their site.

---

## 3. The pricing rule, stated plainly

```
retail = ceil(cost × 2.2 / 100) × 100 − 1     →  £18.40 → £40.99
floor:  a variant whose margin at that multiple is under £6.00 is not sold
```

- **2.2×** is not a guess at Prodigi's margin — it is the room the shop needs for
  payment fees (~1.5% + 20p), delivery, VAT on the difference, and refunds.
- **`−1`** is so the price ends in `.99` without pretending it is a statistical
  finding.
- **The £6.00 floor** exists because a £2.10 print selling at £4.99 earns £2.89 before
  fees: it costs more to support than it makes. Those variants are reported as
  skipped, with the arithmetic shown, rather than quietly priced at a loss.
- **GBP only.** A variant with only USD is skipped and named. Guessing a conversion
  rate into a price a customer pays is how a shop loses money on every order.

The markup is an argument (`--markup`) and the floor is an option on
`readProdigiCatalogue` (`minimumMarginPence`, default 600), not a number buried in a
template literal — a second supplier will want different ones.

---

## 4. Getting the rows into the shop

The output file has the same 20 columns as `commerce/catalogue/products.csv`, in the
same order, and the script checks that by parsing its own output back with the
importer's own parser before it finishes. If that check fails, it exits non-zero.

It does **not** touch `products.csv` for you. Merging a supplier feed into a
hand-written catalogue is a decision, not a side effect:

1. Open `commerce/catalogue/prodigi-catalogue.csv`.
2. Read the titles and prices. They are machine-written and will read like it — a
   person has to fix the prose before a customer sees it.
3. Copy the rows you want into `commerce/catalogue/products.csv`, keeping that file's
   header and its existing rows.
4. `npm test && npm run site`, then look at the page.

---

## 5. Before you take money for a print

Two separate proofs, and neither substitutes for the other:

1. **The row is sellable** — the product page renders, the price is right, and the
   stock line says *made to order* rather than *out of stock*.
2. **Prodigi will actually print it** — `npm run smoke:prodigi` with a real SKU:

```bash
cd commerce
PRODIGI_API_KEY=sandbox_key \
PRODIGI_SMOKE_SKU=GLOBAL-CAN-16X20 \
PRODIGI_SMOKE_ASSET=https://your-host/art/print.png \
npm run smoke:prodigi
```

That quotes a basket, places an order the sandbox will never print, and asks for the
status back. It prints exactly what Prodigi said. If the SKU is invented, Prodigi
rejects it — the script will not paper over that.

---

## 6. What this does not do

- **No art.** Nothing here decides what the print looks like. The order adapter needs a
  public https URL of a print-ready PNG or JPEG (`PRODIGI_SMOKE_ASSET`, and the
  `items` map in `prodigiAdapter`), and that file has to exist.
- **No automatic re-pricing.** Prodigi changes its costs; this reads a snapshot. Re-run
  the script and diff before trusting a price from last month.
- **No variants you can order separately.** Everything is one SKU per row, which is
  what the order adapter takes. A size selector on a single product page would need
  the importer to support variant matrices, which it does not yet.
- **No reviews, ratings or "was" prices.** None of those exist for these products, and
  inventing them is the one thing the shop is built not to do.

---

*Checked 20 November 2026. The v4.0 product shape, the sandbox host and the order
endpoints come from `commerce/src/suppliers/prodigi.ts` and
`commerce/scripts/prodigi-sandbox.mts`, which were written against Prodigi's API
documentation. The prices in §2 are a fixture. `readProdigiCatalogue` has 14 tests
(`commerce/src/prodigiCatalog.test.ts`) including a full CSV → `importCsv` round trip,
and the made-to-order reading has its own test in `commerce/src/importProducts.test.ts`.*
