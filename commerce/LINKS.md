# Every link, in one place

Clickable, grouped by what you are doing, with one line saying why it is there. If
you are sending this to somebody else — an agent, a developer, a supplier — send the
whole file; nothing in it needs a secret.

**The two documents these links belong to:** [RUNBOOK.md](RUNBOOK.md) (the seven
steps) and [SITEBUILDUP-AUDIT-2026-11-20.md](SITEBUILDUP-AUDIT-2026-11-20.md) (the
audit). Both are on the web here, so you can send a link instead of a file:

- <https://github.com/connorbdigital/DJKC/blob/main/commerce/RUNBOOK.md>
- <https://github.com/connorbdigital/DJKC/blob/main/commerce/SITEBUILDUP-AUDIT-2026-11-20.md>

---

## 1. The shop, live right now

> **One caveat, checked rather than assumed.** The production deployment on Vercel
> is still the build from PR #72. Everything merged since — the cited guides, the
> OpenAI feed, the UCP profile and `/api/referrer` — is in `main` and tested, but
> Vercel's free plan hit its cap of 100 deployments a day, so no deploy has been
> promoted since. The first successful production deploy after the cap resets
> publishes all four. Until then the three links marked **(next deploy)** will 404,
> and the rest work.

| Link | What it tells you |
| --- | --- |
| <https://ecommerce-two-psi-13.vercel.app/> | The shop as a customer sees it |
| <https://ecommerce-two-psi-13.vercel.app/api/readiness> | What is configured and the one next step (JSON) |
| <https://ecommerce-two-psi-13.vercel.app/api/checkout> | `key`, `webhook`, `orders` — three words, and you know where you are |
| <https://ecommerce-two-psi-13.vercel.app/api/referrer> | The last seven days of AI referrals, by assistant **(next deploy)** |
| <https://ecommerce-two-psi-13.vercel.app/sitemap.xml> | Every page, with the guides' check dates |
| <https://ecommerce-two-psi-13.vercel.app/robots.txt> | Which crawlers are welcomed by name |
| <https://ecommerce-two-psi-13.vercel.app/llms.txt> | The shop's facts, for answer engines |
| <https://ecommerce-two-psi-13.vercel.app/google-feed.csv> | The Merchant Center feed |
| <https://ecommerce-two-psi-13.vercel.app/openai-feed.csv> | The OpenAI Agentic Commerce feed **(next deploy)** |
| <https://ecommerce-two-psi-13.vercel.app/.well-known/ucp> | The UCP profile **(next deploy)** |
| <https://ecommerce-two-psi-13.vercel.app/products.json> | The catalogue as data |
| <https://ecommerce-two-psi-13.vercel.app/guides/index.html> | The five guides, which now cite their sources |

---

## 2. Step 1 — Stripe key

| Link | What you do there |
| --- | --- |
| <https://dashboard.stripe.com/register> | Create the account, if you have not |
| <https://dashboard.stripe.com/apikeys> | Reveal the secret key → `STRIPE_SECRET_KEY` |
| <https://dashboard.stripe.com/test/payments> | Watch the test payments arrive |
| <https://docs.stripe.com/testing> | The test card numbers (`4242 4242 4242 4242`) |

## 3. Step 2 — the webhook

| Link | What you do there |
| --- | --- |
| <https://dashboard.stripe.com/webhooks> | Add endpoint `https://your-domain/api/stripe-webhook`, then copy `whsec_…` → `STRIPE_WEBHOOK_SECRET` |
| <https://dashboard.stripe.com/webhooks> | **Send test event** → `checkout.session.completed` |

## 4. Step 3 — the KV store

| Link | What you do there |
| --- | --- |
| <https://vercel.com/connorbdigital/~/stores> | Your database lives here. Creating it is not connecting it — open it and **Connect Project → ecommerce → production + preview + development** |
| <https://vercel.com/connorbdigital/ecommerce/stores> | The same connection from inside the project (Storage tab) |
| <https://console.upstash.com/> | The database's REST URL and token, if you would rather paste `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` by hand |
| <https://vercel.com/connorbdigital/ecommerce/settings/environment-variables> | Where every variable goes |

## 5. Step 4 — a supplier

| Link | What you do there |
| --- | --- |
| <https://www.aosom.co.uk/page/business> | Aosom trade/dropship enquiry — the one this catalogue's shape matches |
| <https://www.bigbuy.eu/en/register> | BigBuy, the other route (needs a VAT number and resale certificate) |
| <https://www.prodigi.com/print-api/> | Prodigi sandbox, only if you sell prints |
| <https://dashboard.prodigi.com/> | Where the Prodigi API key lives |

## 6. Step 5 — a domain

| Link | What you do there |
| --- | --- |
| <https://dash.cloudflare.com/> | Cloudflare Registrar — at-cost `.co.uk`, good default |
| <https://www.namecheap.com/> | Alternative registrar |
| <https://vercel.com/connorbdigital/ecommerce/settings/domains> | Add the domain, add both apex and `www`, 308 one to the other |

## 7. Step 6 — Search Console, then Merchant Center

| Link | What you do there |
| --- | --- |
| <https://search.google.com/search-console> | Add a **Domain** property, paste the TXT record, submit `sitemap.xml` |
| <https://search.google.com/search-console/performance> | Queries with impressions and no clicks — the fastest wins |
| <https://merchants.google.com> | Create the account, verify via Search Console, add the feed |
| <https://merchants.google.com/mc/overview> | **Diagnostics** is the scoreboard after the first fetch |
| <https://chatgpt.com/merchants> | The ACP waitlist — nothing to paste anywhere yet |

## 8. Step 7 — Awin

| Link | What you do there |
| --- | --- |
| <https://www.awin.com/gb> | Sign up as a **Publisher** (not an advertiser) |
| <https://ui.awin.com/publisher-home> | Publisher dashboard → Sites → add the shop |
| <https://ui.awin.com/awin/affiliate/17151/merchant-profile> | Aosom's programme page (advertiser `17151`) |
| <https://ui.awin.com/awin/login> | Reports → click performance, once links are live |

---

## 9. sitebuildup.co.uk — the pages the audit quotes

| Link | What to look at |
| --- | --- |
| <https://www.sitebuildup.co.uk/> | The star ratings, the counters reading 0 without JavaScript, "from £795" against "from £995" |
| <https://www.sitebuildup.co.uk/team> | **"Your Name Here"**, under "Real people. Real results." |
| <https://www.sitebuildup.co.uk/about> | Four named staff, "200+ projects", "5+ years" |
| <https://www.sitebuildup.co.uk/services/seo-marketing> | Three case studies over Unsplash photographs, "100% guarantee" |
| <https://www.sitebuildup.co.uk/services> | 33 tiers, "Per per page", "Purchase Now" |
| <https://www.sitebuildup.co.uk/blog/seo-guide-uk-2026> | The article serving the blog hub's title, citing nobody |
| <https://www.sitebuildup.co.uk/contact> | `hello@sitebuildup.com` — the other domain — and no postal address |
| <https://www.sitebuildup.co.uk/robots.txt> | Fine: AI crawlers welcomed by name |
| <https://www.sitebuildup.co.uk/sitemap.xml> | Apex URLs while the site serves `www`, and no `lastmod` |
| <https://www.sitebuildup.co.uk/llms.txt> | The article says it exists. It does not resolve. |

## 10. The five checks the audit could not run

Each takes two minutes and each can contradict the audit, which is the point.

| Link | What it answers |
| --- | --- |
| <https://pagespeed.web.dev/> | Core Web Vitals on mobile, and the opportunities list |
| <https://search.google.com/test/rich-results> | Which schema parses — and whether the stars are marked up as `AggregateRating` |
| <https://securityheaders.com/?q=www.sitebuildup.co.uk> | HSTS, CSP, `X-Content-Type-Options` |
| <https://validator.w3.org/nu/?doc=https%3A%2F%2Fwww.sitebuildup.co.uk%2F> | Duplicate IDs, heading order |
| <https://www.whatsmydns.net/#TXT/sitebuildup.co.uk> | Whether the Search Console TXT record has propagated |

## 11. The law and the evidence behind the audit

| Link | Why it is here |
| --- | --- |
| <https://www.gov.uk/government/publications/fake-reviews-cma208> | CMA208 — the CMA's fake reviews guidance, which defines what a review publisher must do |
| <https://www.gov.uk/government/publications/unfair-commercial-practices-cma207> | CMA207, the wider unfair-practices guidance the review rules sit inside |
| <https://www.legislation.gov.uk/ukpga/2024/13/contents> | The Digital Markets, Competition and Consumers Act 2024 — Schedule 20 is the banned-practices list |
| <https://www.legislation.gov.uk/uksi/2002/2013/contents> | The E-Commerce Regulations 2002 — the address and email duty |
| <https://www.legislation.gov.uk/uksi/2007/3495/contents> | The Companies (Website) Regulations 2007 — company name, number, registered office |
| <https://find-and-update.company-information.service.gov.uk/> | Companies House — where the company number you must publish comes from |
| <https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/cookies-and-similar-technologies/> | The cookie rules, if you add GA4 and a banner |

## 12. If you are sending this to an agent

Paste this, then the file:

> You are picking up a shop that is built and tested but cannot yet take money.
> Read `commerce/RUNBOOK.md` for the seven steps that need a human with accounts,
> and `commerce/SITEBUILDUP-AUDIT-2026-11-20.md` for the audit of the agency site.
> Do not invent metrics, reviews, GTINs or traffic figures, and do not claim a step
> is done because a variable exists — `GET /api/readiness` is the only source of
> truth about what is configured.
