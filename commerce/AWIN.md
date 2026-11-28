# Earning commission: Awin, and the links that make it work

The only revenue route here that needs no Stripe account, no stock and no
supplier. You send somebody to a shop that already has the thing, and if they buy,
that shop pays you a share. It is not a business on its own — it is what you do
while a shop is being built, and what tells you which products people want before
you buy any.

`COMMISSION.md` has the arithmetic; this is how to switch it on.

## Why bother, in one line

On the shop's own £49.99 shelf: **reselling nets £3.71 and you carry the stock,
the returns and the refunds. Aosom's affiliate programme pays about £4.00 and you
carry none of it.** At a bigger basket the resale margin wins; at a small one the
commission does. `routeFor()` in `src/affiliate.ts` is that decision as code.

## Joining (about ten minutes, free)

1. Sign up as a **publisher** at <https://www.awin.com> — the publisher side is
   free; the monthly fees Awin advertises are what *advertisers* pay.
2. There is a refundable $5/£5 deposit, returned with the first payout. Payout
   threshold is £20, terms net-30.
3. In your dashboard, apply to individual programmes. Approval is per advertiser,
   typically 7–14 days, and a shop with real content and a real domain is approved
   more often than an empty one.
4. Note your **publisher id** (`awinaffid`) — a number, not a login.

## What to set

| Variable | What it is | Where it comes from |
| --- | --- | --- |
| `AWIN_PUBLISHER_ID` | your publisher id | the Awin dashboard, top right |
| `AWIN_AOSOM_MERCHANT_ID` | Aosom's advertiser id | the programme page; `17151` is the published one and is the default |

Set both as `sensitive`, targets production + preview, on the project that serves
the site. Nothing else is needed.

## The links

Every outbound affiliate link goes through one endpoint, so that attribution,
counting and the destination check all exist in one place:

```
GET /api/go?r=aosom&p=HG-1001&page=shop
→ 302 to https://www.awin1.com/cread.php?awinmid=17151&awinaffid=<you>&clickref=shop-hg-1001&ued=https%3A%2F%2Faosom.co.uk
```

- **`clickref`** is built from the page and the product, which is what turns "some
  sales" into "this page sells that product". It is sanitised to letters, digits
  and hyphens, because a sub-id that needs encoding is a sub-id that arrives
  mangled.
- **The destination is checked against the retailer's own hosts.** `aosom.co.uk`
  and its subdomains are allowed; `aosom.co.uk.evil.example` is not, and neither
  is plain `http`. That is the difference between a tracked link and an open
  redirect, and there is a test for each of those cases.
- **The hop is `no-store`, `no-referrer`, `noindex`**: a logged-out click is not
  content, and the retailer does not need to know which page you were reading.
- **Clicks are counted** in the same KV as the orders, keyed
  `clicks:<month>:<retailer>:<page>`. If the counter is down the visitor is still
  sent on — a failed count must never fail the click.

### Building the links

```bash
# every product in the catalogue → Aosom, one tracked URL each
AWIN_PUBLISHER_ID=your-id npm run links

# one product, a real product page, with the markup and the disclosure
AWIN_PUBLISHER_ID=your-id npm run links -- \
  --retailer=aosom \
  --to="https://www.aosom.co.uk/product/1234" \
  --p=HG-1001 --markup=shop
```

It refuses rather than guessing: no publisher id, no advertiser id, or a
destination that is not the retailer's own host all stop with the exact variable
to set. **A link that cannot be attributed is worse than no link**, because it
looks like one.

### The disclosure is not optional

UK affiliate marketing has to be identifiable as advertising (CAP Code, enforced
by the ASA; the CMA treats undisclosed paid placement as misleading). So:

- the disclosure sentence travels with the link markup (`DISCLOSURE` in
  `src/affiliateLinks.ts`), and `npm run links --markup` prints it;
- put it **beside the links**, not in the footer — a reader has to know before
  they click, not after;
- links carry `rel="sponsored nofollow noopener"`, which tells Google it is paid
  and that it is not a ranking vote. Do not hide it to "protect" the site's SEO:
  that is the thing that gets a site penalised.

## Where the traffic actually comes from

Affiliate income is a function of readers, not of links. The pages that earn are
the ones `SEO-AEO.md` describes as missing: "how to store firewood indoors",
"what fits on a rented kitchen shelf", "best housewarming gifts under £50". A
product page with an outbound link earns nothing, because the reader was already
going to buy.

## What to check, monthly

- Clicks per page (`clicks:<month>:...` in KV) — which pages people actually leave on.
- Approved programmes vs rejected ones: a rejection usually means the site did not
  look established, which is a content problem, not an Awin problem.
- Validated vs pending transactions: Awin holds commission for 30–60 days, and a
  returned order is clawed back. Do not spend it in the month it appears.
