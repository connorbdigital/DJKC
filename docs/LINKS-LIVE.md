# Every outside link, checked against the live internet

Taken 2026-12-15 11:57:10 UTC by `.github/workflows/links.yml`.

66 links outside the repository · 29 answered · 13 redirect · 23 refuse programs · 0 not reached · 1 declared down · nothing broken.

The offline audit (`npm run links`, `docs/LINKS.md`) checks every link against this repository and refuses to guess about other people's servers. This is that guess made properly: each address fetched once, with a polite user agent, ten seconds of patience and no retries.

A **403** here is not a broken link — it is a server telling a program to go away, which most of them do to every program. Only a **gone** (404/410) or an **error** (5xx, DNS, refused, timeout) means the promise is not kept.

Nothing is broken: every outside link answers, or asks a program to go away.

## Declared down, not counted against the run

- `https://www.dropshipforyou.co.uk/datafeed-downloads/` — checked 20 November 2026: the root answers 500, the feed page times out — Dropship For You

| link | verdict | status | where it goes |
| --- | --- | --- | --- |
| baymard.com/research/checkout-usability | ok | 200 | 2xx. |
| console.anthropic.com/settings/keys | redirected | 200 | platform.claude.com/keys/api-keys |
| dashboard.stripe.com/apikeys | redirected | 200 | dashboard.stripe.com/login?redirect=%2Fapikeys |
| docs.stripe.com/payments/checkout | ok | 200 | 2xx. |
| ecommerce-two-psi-13.vercel.app/ | ok | 200 | 2xx. |
| ecommerce-two-psi-13.vercel.app/department/home.html | ok | 200 | 2xx. |
| ecommerce-two-psi-13.vercel.app/pages/where-it-ships-from.html | ok | 200 | 2xx. |
| ecommerce-two-psi-13.vercel.app/product/bamboo-folding-shelf-rack.html | ok | 200 | 2xx. |
| ecommerce-two-psi-13.vercel.app/shop.html | ok | 200 | 2xx. |
| github.com/connorbdigital/A2 | ok | 200 | 2xx. |
| github.com/connorbdigital/DJKC | ok | 200 | 2xx. |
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
| partners.wayfair.com | redirected | 200 | partners.wayfair.com/auth/realms/Partner_Home/protocol/openid-connect/auth?client_id=partner-home-monolith&response_type=code&scope=openid&redirect_uri=https%3A%2F%2Fpartners.wayfair.com%2Fv%2Flogin%2Flogin&state=a4d8f5149eba91658d976ead52c99714 |
| platform.openai.com/api-keys | ok | 200 | 2xx. |
| resend.com/api-keys | redirected | 200 | resend.com/login |
| sell.amazon.co.uk | redirected | 200 | sell.amazon.co.uk/ |
| shopify.dev/docs/api/admin-graphql | redirected | 200 | shopify.dev/docs/api/admin-graphql/latest |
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
| www.sitebuildup.co.uk/ | ok | 200 | 2xx. |
| www.somethingdifferentwholesale.com/uk/ | ok | 200 | 2xx. |
| www.therange.co.uk/ | blocked | 403 | The server refused a program (403), which is not the same as refusing a person. |
| www.wayfair.co.uk/ | blocked | 429 | The server refused a program (429), which is not the same as refusing a person. |

