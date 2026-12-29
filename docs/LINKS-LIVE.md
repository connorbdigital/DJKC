# Every outside link, checked against the live internet

Taken 2026-12-28 16:54:01 UTC by `.github/workflows/links.yml`.

200 links outside the repository · 153 answered · 17 redirect · 27 refuse programs · 0 not reached · 1 declared down · **2 broken**.

The offline audit (`npm run links`, `docs/LINKS.md`) checks every link against this repository and refuses to guess about other people's servers. This is that guess made properly: each address fetched once, with a polite user agent, ten seconds of patience and no retries.

A **403** here is not a broken link — it is a server telling a program to go away, which most of them do to every program. Only a **gone** (404/410) or an **error** (5xx, DNS, refused, timeout) means the promise is not kept.

## Broken

- `https://business.google.com/create` — Gone: 404. — from atlas.ts · SiteBuildup — Google Business Profile, atlas.ts · SiteBuildup — the agency site → Google Business Profile
- `https://www.linkedin.com/company/sitebuildup` — Gone: 404. — from atlas.ts · SiteBuildup — LinkedIn — SiteBuildUp page, atlas.ts · SiteBuildup — the agency site → LinkedIn — SiteBuildUp page

## Declared down, not counted against the run

- `https://www.dropshipforyou.co.uk/datafeed-downloads/` — checked 20 November 2026: the root answers 500, the feed page times out — Dropship For You

| link | verdict | status | where it goes |
| --- | --- | --- | --- |
| business.google.com/create | gone | 404 | Gone: 404. |
| www.linkedin.com/company/sitebuildup | gone | 404 | Gone: 404. |
| baymard.com/research/checkout-usability | ok | 200 | 2xx. |
| business.trustpilot.com | redirected | 200 | business.trustpilot.com/ |
| clutch.co/get-listed | blocked | 403 | The server refused a program (403), which is not the same as refusing a person. |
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
| partners.wayfair.com | redirected | 200 | partners.wayfair.com/auth/realms/Partner_Home/protocol/openid-connect/auth?client_id=partner-home-monolith&response_type=code&scope=openid&redirect_uri=https%3A%2F%2Fpartners.wayfair.com%2Fv%2Flogin%2Flogin&state=9ec0a9c7c378b34365269af0ee7db78e |
| platform.openai.com/api-keys | ok | 200 | 2xx. |
| resend.com/api-keys | redirected | 200 | resend.com/login |
| sell.amazon.co.uk | redirected | 200 | sell.amazon.co.uk/ |
| shopify.dev/docs/api/admin-graphql | redirected | 200 | shopify.dev/docs/api/admin-graphql/latest |
| sitebuildup.co.uk/ | ok | 200 | 2xx. |
| sitebuildup.co.uk/about | ok | 200 | 2xx. |
| sitebuildup.co.uk/accessibility | ok | 200 | 2xx. |
| sitebuildup.co.uk/account/logout | ok | 200 | 2xx. |
| sitebuildup.co.uk/account/signin | ok | 200 | 2xx. |
| sitebuildup.co.uk/account/signup | ok | 200 | 2xx. |
| sitebuildup.co.uk/admin | ok | 200 | 2xx. |
| sitebuildup.co.uk/admin/blog | ok | 200 | 2xx. |
| sitebuildup.co.uk/admin/bookings | ok | 200 | 2xx. |
| sitebuildup.co.uk/admin/chat-dashboard | ok | 200 | 2xx. |
| sitebuildup.co.uk/admin/invoices | ok | 200 | 2xx. |
| sitebuildup.co.uk/admin/leads | ok | 200 | 2xx. |
| sitebuildup.co.uk/admin/live-chat | ok | 200 | 2xx. |
| sitebuildup.co.uk/admin/projects | ok | 200 | 2xx. |
| sitebuildup.co.uk/admin/reviews | ok | 200 | 2xx. |
| sitebuildup.co.uk/ai-tools | ok | 200 | 2xx. |
| sitebuildup.co.uk/analytics | ok | 200 | 2xx. |
| sitebuildup.co.uk/analytics/enhanced | ok | 200 | 2xx. |
| sitebuildup.co.uk/app | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/ai-automation-cost-uk-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/ai-automation-guide-uk-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/ai-automation-tools-2025 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/ai-search-visibility-guide-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/business-automation-cost-uk-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/content-strategy-guide-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/conversion-rate-optimisation-guide-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/ecommerce-guide-uk-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/ecommerce-website-cost-uk-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/future-of-web-development-2025-beyond | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/how-much-does-custom-website-cost-uk-2025 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/how-to-build-a-website-step-by-step-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/increase-website-conversion-rate-2025 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/local-seo-guide-uk-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/mobile-app-development-cost-uk-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/mobile-app-guide-uk-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/mobile-app-vs-web-app-2025 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/page-speed-optimisation-guide-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/react-native-vs-flutter-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/react-vs-nextjs-guide | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/schema-markup-guide-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/secure-web-authentication | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/seo-guide-uk-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/seo-mistakes-killing-your-rankings-2025 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/seo-services-cost-uk-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/stripe-vs-paypal-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/technical-seo-guide-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/techstart-ai-case-study | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/web-accessibility-wcag-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/website-analytics-guide-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/website-design-cost-uk-2026 | ok | 200 | 2xx. |
| sitebuildup.co.uk/blog/why-your-business-needs-ai-automation-2025 | ok | 200 | 2xx. |
| sitebuildup.co.uk/book-consultation | ok | 200 | 2xx. |
| sitebuildup.co.uk/bundle-builder | ok | 200 | 2xx. |
| sitebuildup.co.uk/careers | ok | 200 | 2xx. |
| sitebuildup.co.uk/client-portal | ok | 200 | 2xx. |
| sitebuildup.co.uk/client-portal/projects/[id] | ok | 200 | 2xx. |
| sitebuildup.co.uk/comparison | ok | 200 | 2xx. |
| sitebuildup.co.uk/competitor-checker | ok | 200 | 2xx. |
| sitebuildup.co.uk/contact | ok | 200 | 2xx. |
| sitebuildup.co.uk/contracts/sign | ok | 200 | 2xx. |
| sitebuildup.co.uk/cookies | ok | 200 | 2xx. |
| sitebuildup.co.uk/customer-journey | ok | 200 | 2xx. |
| sitebuildup.co.uk/demo | ok | 200 | 2xx. |
| sitebuildup.co.uk/files | ok | 200 | 2xx. |
| sitebuildup.co.uk/hero-examples | ok | 200 | 2xx. |
| sitebuildup.co.uk/hero-examples/agency-proof | ok | 200 | 2xx. |
| sitebuildup.co.uk/hero-examples/demo | ok | 200 | 2xx. |
| sitebuildup.co.uk/hero-examples/personalisation | ok | 200 | 2xx. |
| sitebuildup.co.uk/hero-examples/results | ok | 200 | 2xx. |
| sitebuildup.co.uk/hero-examples/scroll-story | ok | 200 | 2xx. |
| sitebuildup.co.uk/hero-examples/social-proof-wall | ok | 200 | 2xx. |
| sitebuildup.co.uk/hero-examples/video-bg | ok | 200 | 2xx. |
| sitebuildup.co.uk/industries | ok | 200 | 2xx. |
| sitebuildup.co.uk/landing | ok | 200 | 2xx. |
| sitebuildup.co.uk/llms.txt | ok | 200 | 2xx. |
| sitebuildup.co.uk/messages | ok | 200 | 2xx. |
| sitebuildup.co.uk/mobile | ok | 200 | 2xx. |
| sitebuildup.co.uk/mobile-check | ok | 200 | 2xx. |
| sitebuildup.co.uk/notifications | ok | 200 | 2xx. |
| sitebuildup.co.uk/offline | ok | 200 | 2xx. |
| sitebuildup.co.uk/pathways-check | ok | 200 | 2xx. |
| sitebuildup.co.uk/payment-success | ok | 200 | 2xx. |
| sitebuildup.co.uk/performance-dashboard | ok | 200 | 2xx. |
| sitebuildup.co.uk/portfolio | ok | 200 | 2xx. |
| sitebuildup.co.uk/portfolio/[slug] | ok | 200 | 2xx. |
| sitebuildup.co.uk/price-comparison | ok | 200 | 2xx. |
| sitebuildup.co.uk/pricing | ok | 200 | 2xx. |
| sitebuildup.co.uk/pricing-pdf | ok | 200 | 2xx. |
| sitebuildup.co.uk/privacy | ok | 200 | 2xx. |
| sitebuildup.co.uk/projects | ok | 200 | 2xx. |
| sitebuildup.co.uk/proposals/[token] | ok | 200 | 2xx. |
| sitebuildup.co.uk/pwa-status | ok | 200 | 2xx. |
| sitebuildup.co.uk/quote-calculator | ok | 200 | 2xx. |
| sitebuildup.co.uk/referrals | ok | 200 | 2xx. |
| sitebuildup.co.uk/resources | ok | 200 | 2xx. |
| sitebuildup.co.uk/reviews/submit | ok | 200 | 2xx. |
| sitebuildup.co.uk/robots.txt | ok | 200 | 2xx. |
| sitebuildup.co.uk/seo-strategy | ok | 200 | 2xx. |
| sitebuildup.co.uk/services | ok | 200 | 2xx. |
| sitebuildup.co.uk/services/ai-automation | ok | 200 | 2xx. |
| sitebuildup.co.uk/services/answer-engine-optimisation | ok | 200 | 2xx. |
| sitebuildup.co.uk/services/backend-development | ok | 200 | 2xx. |
| sitebuildup.co.uk/services/booking-systems | ok | 200 | 2xx. |
| sitebuildup.co.uk/services/business-automation | ok | 200 | 2xx. |
| sitebuildup.co.uk/services/crm-setup | ok | 200 | 2xx. |
| sitebuildup.co.uk/services/design-services | ok | 200 | 2xx. |
| sitebuildup.co.uk/services/e-commerce | ok | 200 | 2xx. |
| sitebuildup.co.uk/services/frontend-development | ok | 200 | 2xx. |
| sitebuildup.co.uk/services/generative-engine-optimisation | ok | 200 | 2xx. |
| sitebuildup.co.uk/services/hosting-support | ok | 200 | 2xx. |
| sitebuildup.co.uk/services/membership-portals | ok | 200 | 2xx. |
| sitebuildup.co.uk/services/mobile-apps | ok | 200 | 2xx. |
| sitebuildup.co.uk/services/seo-marketing | ok | 200 | 2xx. |
| sitebuildup.co.uk/services/website-design | ok | 200 | 2xx. |
| sitebuildup.co.uk/sitemap.xml | ok | 200 | 2xx. |
| sitebuildup.co.uk/subscription | ok | 200 | 2xx. |
| sitebuildup.co.uk/team | ok | 200 | 2xx. |
| sitebuildup.co.uk/teams | ok | 200 | 2xx. |
| sitebuildup.co.uk/technology | ok | 200 | 2xx. |
| sitebuildup.co.uk/terms | ok | 200 | 2xx. |
| sitebuildup.co.uk/test | ok | 200 | 2xx. |
| sitebuildup.co.uk/test-stripe | ok | 200 | 2xx. |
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
| themanifest.com | blocked | 403 | The server refused a program (403), which is not the same as refusing a person. |
| vercel.com/docs/storage/vercel-kv | redirected | 200 | vercel.com/docs/redis |
| www.amazon.co.uk/ | ok | 200 | 2xx. |
| www.ancientwisdom.biz | redirected | 200 | www.ancientwisdom.biz/ |
| www.aosom.co.uk/page/business | blocked | 403 | The server refused a program (403), which is not the same as refusing a person. |
| www.argos.co.uk/ | blocked | 403 | The server refused a program (403), which is not the same as refusing a person. |
| www.avasam.com | redirected | 200 | www.avasam.com/ |
| www.bigbuy.eu | blocked | 403 | The server refused a program (403), which is not the same as refusing a person. |
| www.costway.co.uk/dropship-with-costway | ok | 200 | 2xx. |
| www.designrush.com | blocked | 403 | The server refused a program (403), which is not the same as refusing a person. |
| www.dropshipforyou.co.uk/datafeed-downloads/ | declared | — | checked 20 November 2026: the root answers 500, the feed page times out — Dropship For You |
| www.ebay.co.uk | redirected | 200 | www.ebay.co.uk/ |
| www.goodfirms.co | redirected | 200 | www.goodfirms.co/ |
| www.ikea.com/gb/en/ | ok | 200 | 2xx. |
| www.nngroup.com/articles/ | ok | 200 | 2xx. |
| www.onbuy.com | blocked | 403 | The server refused a program (403), which is not the same as refusing a person. |
| www.somethingdifferentwholesale.com/uk/ | ok | 200 | 2xx. |
| www.sortlist.com | redirected | 200 | www.sortlist.com/ |
| www.therange.co.uk/ | blocked | 403 | The server refused a program (403), which is not the same as refusing a person. |
| www.wayfair.co.uk/ | ok | 200 | 2xx. |
| www.yell.com | blocked | 403 | The server refused a program (403), which is not the same as refusing a person. |

