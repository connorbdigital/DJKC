# Putting the shop on its own domain, and in its own name

Two things stand between this catalogue and a shop that may lawfully take a card:
the address it answers on, and the facts a UK distance seller has to publish. Neither
is a code change — they are a deploy setting and a file — and this page is the whole
of both.

The build already refuses to sell without the second one:

```
$ SELLING=on npm run build
Error: Selling was switched on with 5 seller details missing, so the build refused.
       Registered company name … Company number … Registered office …
       VAT number … Returns address …
```

## 1. The domain

The shop currently answers on `https://ecommerce-two-psi-13.vercel.app`. Every
canonical, sitemap entry, feed URL and structured-data `@id` is built from one
variable, so pointing a real domain at it is a setting rather than a rewrite:

```bash
SHOP_URL=https://hearthandgrain.co.uk npm run build
```

To make that address real:

1. **Buy the domain** — any registrar. The shop's brand is invented, so the name is a
   decision for the owner, not for the build.
2. **Add it to the Vercel project** (project `ecommerce`,
   `prj_Ugr91fZ4HzPcOMKzZVqHDt96ntgl`): *Settings → Domains → Add*, then either point
   the registrar's nameservers at Vercel or create the `A`/`CNAME` records Vercel
   shows. `www` should redirect to the apex, or the other way round — one canonical
   host, not two.
3. **Set `SHOP_URL`** in *Settings → Environment Variables* (Production and Preview)
   to the chosen host, with no trailing slash.
4. **Rebuild and redeploy.** The canonical links, the sitemap, the Google and OpenAI
   feeds and the `OnlineStore` markup all move with the variable; nothing else does.
5. **Check it**: `npm run verify` reads the deployed pages and reports the host every
   canonical actually names, which is how a half-migrated domain gets caught.

Until then the `vercel.app` address stays the canonical one, which is honest: it is
the address that works.

## 2. The seller's own facts

`src/seller.ts` holds the shape and the reason each fact exists. `seller.json` — which
is git-ignored, because company details belong to the owner and not to a repository —
holds the values, and the build merges them over the deliberately incomplete demo
seller.

```bash
npm run seller                      # what is still missing, and why it matters
npm run seller -- --legal "Hearth & Grain Ltd" \
                  --number 12345678 \
                  --address "1 Mill Lane, Leeds LS1 1AA" \
                  --returns "Returns, 1 Mill Lane, Leeds LS1 1AA" \
                  --vat none
```

`--vat none` is the honest answer for a shop that is not VAT registered, and it is
published as "Not VAT registered" rather than left blank: the reader is owed the fact
either way.

| Fact | Why the build asks for it |
| --- | --- |
| Registered company name | A complaint, a claim and a letter before action all need the name on the invoice. |
| Company number | Required by the Companies Act on every business page, and what a customer checks before trusting a new shop. |
| Registered office | The address a legal notice goes to, published by the same rule as the number. |
| VAT number (or "not registered") | If the shop is VAT registered it must be shown; if not, the page says so. |
| Returns address | A right of return with no address to return to is not a right. |
| Contact email | Somewhere a person answers, and the address a cancellation may be sent to. |
| Contact phone | The distance-selling rules ask for one of email or phone before an order. |

When all seven are set, the build prints

```
seller        all facts published — a card could be taken (seller.json set 5)
```

and `SELLING=on` stops being refused. The shop's seller page publishes each line in
the order a customer reads them, and the `OnlineStore` markup carries the same values,
so the page and the structured data cannot drift apart.

## 3. What is still true afterwards

The brand, the catalogue and the prices are invented, and the demo notice on every
page says so. Switching the domain on does not make the products real; it makes the
address and the seller real. The two are separate decisions and this page keeps them
separate.
