# Every outside link, checked against the live internet

Taken 2026-12-25 13:27:39 UTC by `.github/workflows/links.yml`.

102 links outside the repository · 30 answered · 39 redirect · 23 refuse programs · 0 not reached · 1 declared down · **9 broken**.

The offline audit (`npm run links`, `docs/LINKS.md`) checks every link against this repository and refuses to guess about other people's servers. This is that guess made properly: each address fetched once, with a polite user agent, ten seconds of patience and no retries.

A **403** here is not a broken link — it is a server telling a program to go away, which most of them do to every program. Only a **gone** (404/410) or an **error** (5xx, DNS, refused, timeout) means the promise is not kept.

## Broken

- `https://sitebuildup.co.uk/llms.txt` — Gone: 404. — from atlas.ts · SiteBuildup — the agency site → llms.txt
- `https://sitebuildup.co.uk/services/answer-engine-optimisation` — Gone: 404. — from atlas.ts · SiteBuildup — the agency site → Answer engine optimisation
- `https://sitebuildup.co.uk/services/backend-development` — Gone: 404. — from atlas.ts · SiteBuildup — the agency site → Backend development
- `https://sitebuildup.co.uk/services/booking-systems` — Gone: 404. — from atlas.ts · SiteBuildup — the agency site → Booking systems
- `https://sitebuildup.co.uk/services/crm-setup` — Gone: 404. — from atlas.ts · SiteBuildup — the agency site → CRM setup
- `https://sitebuildup.co.uk/services/design-services` — Gone: 404. — from atlas.ts · SiteBuildup — the agency site → Design services
- `https://sitebuildup.co.uk/services/frontend-development` — Gone: 404. — from atlas.ts · SiteBuildup — the agency site → Frontend development
- `https://sitebuildup.co.uk/services/hosting-support` — Gone: 404. — from atlas.ts · SiteBuildup — the agency site → Hosting and support
- `https://sitebuildup.co.uk/services/membership-portals` — Gone: 404. — from atlas.ts · SiteBuildup — the agency site → Membership portals

## Declared down, not counted against the run

- `https://www.dropshipforyou.co.uk/datafeed-downloads/` — checked 20 November 2026: the root answers 500, the feed page times out — Dropship For You

| link | verdict | status | where it goes |
| --- | --- | --- | --- |
| sitebuildup.co.uk/llms.txt | gone | 404 | Gone: 404. |
| sitebuildup.co.uk/services/answer-engine-optimisation | gone | 404 | Gone: 404. |
| sitebuildup.co.uk/services/backend-development | gone | 404 | Gone: 404. |
| sitebuildup.co.uk/services/booking-systems | gone | 404 | Gone: 404. |
| sitebuildup.co.uk/services/crm-setup | gone | 404 | Gone: 404. |
| sitebuildup.co.uk/services/design-services | gone | 404 | Gone: 404. |
| sitebuildup.co.uk/services/frontend-development | gone | 404 | Gone: 404. |
| sitebuildup.co.uk/services/hosting-support | gone | 404 | Gone: 404. |
| sitebuildup.co.uk/services/membership-portals | gone | 404 | Gone: 404. |
| baymard.com/research/checkout-usability | ok | 200 | 2xx. |
| console.anthropic.com/settings/keys | redirected | 200 | platform.claude.com/keys/api-keys |
| crm-connorbdigital.vercel.app | blocked | 401 | The server refused a program (401), which is not the same as refusing a person. |
| crm-navy-nine-69.vercel.app | redirected | 200 | crm-navy-nine-69.vercel.app/ |
| dashboard.stripe.com/apikeys | redirected | 200 | dashboard.stripe.com/login?redirect=%2Fapikeys |
| docs.stripe.com/payments/checkout | ok | 200 | 2xx. |
| ecommerce-two-psi-13.vercel.app/ | ok | 200 | 2xx. |
| ecommerce-two-psi-13.vercel.app/department/home.html | ok | 200 | 2xx. |
| ecommerce-two-psi-13.vercel.app/pages/where-it-ships-from.html | ok | 200 | 2xx. |
| ecommerce-two-psi-13.vercel.app/product/bamboo-folding-shelf-rack.html | ok | 200 | 2xx. |
| ecommerce-two-psi-13.vercel.app/shop.html | ok | 200 | 2xx. |
| github.com/connorbdigital/A2 | ok | 200 | 2xx. |
| github.com/connorbdigital/DJKC | ok | 200 | 2xx. |
| github.com/connorbdigital/DJKC/actions/workflows/guard.yml | ok | 200 | 2xx. |
| github.com/connorbdigital/Emergency-Locksmiths | ok | 200 | 2xx. |
| github.com/connorbdigital/Mintrs | ok | 200 | 2xx. |
| github.com/connorbdigital/NW-Security | ok | 200 | 2xx. |
| github.com/connorbdigital/wigan-grab-hire | ok | 200 | 2xx. |
| github.com/settings/personal-access-tokens | redirected | 200 | github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fsettings%2Fpersonal-access-tokens |
| kaysie.sitebuildup.co.uk | redirected | 200 | kaysie.sitebuildup.co.uk/ |
| kaysie.sitebuildup.co.uk/ | ok | 200 | 2xx. |
| kaysie.sitebuildup.co.uk/about.html | ok | 200 | 2xx. |
| kaysie.sitebuildup.co.uk/coverage.html | ok | 200 | 2xx. |
| kaysie.sitebuildup.co.uk/dj-hire-manchester.html | ok | 200 | 2xx. |
| kaysie.sitebuildup.co.uk/faq.html | ok | 200 | 2xx. |
| kaysie.sitebuildup.co.uk/how-much-does-a-dj-cost.html | ok | 200 | 2xx. |
| kaysie.sitebuildup.co.uk/index.html#booking | redirected | 200 | kaysie.sitebuildup.co.uk/index.html |
| kaysie.sitebuildup.co.uk/prices.html | ok | 200 | 2xx. |
| kaysie.sitebuildup.co.uk/shows.html | ok | 200 | 2xx. |
| kaysie.sitebuildup.co.uk/wedding-dj.html | ok | 200 | 2xx. |
| marketplace.therange.co.uk/ | blocked | 403 | The server refused a program (403), which is not the same as refusing a person. |
| partners.wayfair.com | redirected | 200 | partners.wayfair.com/auth/realms/Partner_Home/protocol/openid-connect/auth?client_id=partner-home-monolith&response_type=code&scope=openid&redirect_uri=https%3A%2F%2Fpartners.wayfair.com%2Fv%2Flogin%2Flogin&state=228b2f42ae4c519ca3d21e78f40224ff |
| platform.openai.com/api-keys | ok | 200 | 2xx. |
| resend.com/api-keys | redirected | 200 | resend.com/login |
| sell.amazon.co.uk | redirected | 200 | sell.amazon.co.uk/ |
| shopify.dev/docs/api/admin-graphql | redirected | 200 | shopify.dev/docs/api/admin-graphql/latest |
| sitebuildup.co.uk/ | redirected | 200 | www.sitebuildup.co.uk/ |
| sitebuildup.co.uk/about | redirected | 200 | www.sitebuildup.co.uk/about |
| sitebuildup.co.uk/blog | redirected | 200 | www.sitebuildup.co.uk/blog |
| sitebuildup.co.uk/blog/seo-guide-uk-2026 | redirected | 200 | www.sitebuildup.co.uk/blog/seo-guide-uk-2026 |
| sitebuildup.co.uk/book-consultation | redirected | 200 | www.sitebuildup.co.uk/book-consultation |
| sitebuildup.co.uk/bundle-builder | redirected | 200 | www.sitebuildup.co.uk/bundle-builder |
| sitebuildup.co.uk/comparison | redirected | 200 | www.sitebuildup.co.uk/comparison |
| sitebuildup.co.uk/contact | redirected | 200 | www.sitebuildup.co.uk/contact |
| sitebuildup.co.uk/cookies | redirected | 200 | www.sitebuildup.co.uk/cookies |
| sitebuildup.co.uk/demo | redirected | 200 | www.sitebuildup.co.uk/demo |
| sitebuildup.co.uk/pricing | redirected | 200 | www.sitebuildup.co.uk/pricing |
| sitebuildup.co.uk/privacy | redirected | 200 | www.sitebuildup.co.uk/privacy |
| sitebuildup.co.uk/quote-calculator | redirected | 200 | www.sitebuildup.co.uk/quote-calculator |
| sitebuildup.co.uk/robots.txt | redirected | 200 | www.sitebuildup.co.uk/robots.txt |
| sitebuildup.co.uk/services | redirected | 200 | www.sitebuildup.co.uk/services |
| sitebuildup.co.uk/services/ai-automation | redirected | 200 | www.sitebuildup.co.uk/services/ai-automation |
| sitebuildup.co.uk/services/business-automation | redirected | 200 | www.sitebuildup.co.uk/services/business-automation |
| sitebuildup.co.uk/services/e-commerce | redirected | 200 | www.sitebuildup.co.uk/services/e-commerce |
| sitebuildup.co.uk/services/generative-engine-optimisation | redirected | 200 | www.sitebuildup.co.uk/services/generative-engine-optimisation |
| sitebuildup.co.uk/services/mobile-apps | redirected | 200 | www.sitebuildup.co.uk/services/mobile-apps |
| sitebuildup.co.uk/services/seo-marketing | redirected | 200 | www.sitebuildup.co.uk/services/seo-marketing |
| sitebuildup.co.uk/services/website-design | redirected | 200 | www.sitebuildup.co.uk/services/website-design |
| sitebuildup.co.uk/sitemap.xml | redirected | 200 | www.sitebuildup.co.uk/sitemap.xml |
| sitebuildup.co.uk/team | redirected | 200 | www.sitebuildup.co.uk/team |
| sitebuildup.co.uk/terms | redirected | 200 | www.sitebuildup.co.uk/terms |
| studio-connorbdigital.vercel.app | blocked | 401 | The server refused a program (401), which is not the same as refusing a person. |
| studio-connorbdigital.vercel.app/ | blocked | 401 | The server refused a program (401), which is not the same as refusing a person. |
| studio-connorbdigital.vercel.app/#tab=anything | blocked | 401 | The server refused a program (401), which is not the same as refusing a person. |
| studio-connorbdigital.vercel.app/#tab=atlas | blocked | 401 | The server refused a program (401), which is not the same as refusing a person. |
| studio-connorbdigital.vercel.app/#tab=audit | blocked | 401 | The server refused a program (401), which is not the same as refusing a person. |
| studio-connorbdigital.vercel.app/#tab=builder | blocked | 401 | The server refused a program (401), which is not the same as refusing a person. |
| studio-connorbdigital.vercel.app/#tab=draft | blocked | 401 | The server refused a program (401), which is not the same as refusing a person. |
| studio-connorbdigital.vercel.app/#tab=features | blocked | 401 | The server refused a program (401), which is not the same as refusing a person. |
| studio-connorbdigital.vercel.app/#tab=packs | blocked | 401 | The server refused a program (401), which is not the same as refusing a person. |
| studio-connorbdigital.vercel.app/#tab=pitch | blocked | 401 | The server refused a program (401), which is not the same as refusing a person. |
| studio-connorbdigital.vercel.app/#tab=projects | blocked | 401 | The server refused a program (401), which is not the same as refusing a person. |
| studio-connorbdigital.vercel.app/#tab=resources | blocked | 401 | The server refused a program (401), which is not the same as refusing a person. |
| studio-connorbdigital.vercel.app/#tab=search | blocked | 401 | The server refused a program (401), which is not the same as refusing a person. |
| studio-connorbdigital.vercel.app/#tab=seo | blocked | 401 | The server refused a program (401), which is not the same as refusing a person. |
| studio-connorbdigital.vercel.app/#tab=standards | blocked | 401 | The server refused a program (401), which is not the same as refusing a person. |
| studio-connorbdigital.vercel.app/#tab=universal | blocked | 401 | The server refused a program (401), which is not the same as refusing a person. |
| vercel.com/docs/storage/vercel-kv | redirected | 200 | vercel.com/docs/redis |
| www.amazon.co.uk/ | ok | 200 | 2xx. |
| www.ancientwisdom.biz | redirected | 200 | www.ancientwisdom.biz/ |
| www.aosom.co.uk/page/business | blocked | 403 | The server refused a program (403), which is not the same as refusing a person. |
| www.argos.co.uk/ | blocked | 403 | The server refused a program (403), which is not the same as refusing a person. |
| www.avasam.com | redirected | 200 | www.avasam.com/ |
| www.bigbuy.eu | blocked | 403 | The server refused a program (403), which is not the same as refusing a person. |
| www.costway.co.uk/dropship-with-costway | ok | 200 | 2xx. |
| www.dropshipforyou.co.uk/datafeed-downloads/ | declared | — | checked 20 November 2026: the root answers 500, the feed page times out — Dropship For You |
| www.ebay.co.uk | redirected | 200 | www.ebay.co.uk/ |
| www.ikea.com/gb/en/ | ok | 200 | 2xx. |
| www.nngroup.com/articles/ | ok | 200 | 2xx. |
| www.onbuy.com | blocked | 403 | The server refused a program (403), which is not the same as refusing a person. |
| www.somethingdifferentwholesale.com/uk/ | ok | 200 | 2xx. |
| www.therange.co.uk/ | blocked | 403 | The server refused a program (403), which is not the same as refusing a person. |
| www.wayfair.co.uk/ | ok | 200 | 2xx. |

