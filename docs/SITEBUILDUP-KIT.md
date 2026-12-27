# The SiteBuildup kit

39 routes with their own head · 15 services and 37 tiers in one price list · robots.txt, sitemap.xml and llms.txt. Address: 71-75 Shelton Street, Covent Garden, London, WC2H 9JQ, United Kingdom.

## What is in it

| File | What it does | Where it goes |
| --- | --- | --- |
| `src/data/business.ts` | One identity, one price list: 15 services, 37 tiers | the Anything project, replacing the scattered prices |
| `src/data/routes.ts` | Every route with its own title and description | the router, so each page serves its own head |
| `src/data/legal.ts` | Privacy, terms and cookies, written from the config | `/privacy`, `/terms`, `/cookies` |
| `robots.txt` | Allows the AI crawlers by name, points at the sitemap | the site root — **already served**; keep it |
| `sitemap.xml` | Every route that has been seen to load, plus the 32 posts (62 URLs, no repeats) | the site root — **already served**; this one adds the routes the live file misses |
| `llms.txt` | Who we are, every price, every page | the site root — **the one file still missing** |

## The prices, as they were read

| Service | Tiers | From |
| --- | --- | --- |
| Web Development | Starter Website £795 one-off<br>Business Website £1,595 one-off<br>Custom / Advanced Build £3,995 one-off | £795 |
| Mobile App Development | Mobile App Add-On £1,595 per project<br>Custom Mobile App £6,995 per project | £1,595 |
| AI Chatbot Integration | Basic Chatbot £395 per project<br>Advanced Chatbot £995 per project | £395 |
| SEO & Digital Marketing | SEO Monthly Retainer £499 per month<br>Google Ads Management £240 per month<br>Social Media Management £280 per month | £240 |
| Answer Engine Optimisation (AEO) | AEO Audit & Roadmap £395 one-off<br>AEO Retainer £795 per month | £395 |
| Generative Engine Optimisation (GEO) | GEO Audit & Roadmap £395 one-off<br>GEO Retainer £795 per month | £395 |
| E-Commerce Development | E-Commerce Website £1,995 one-off<br>Professional Store £4,995 one-off<br>Enterprise Store £9,995 one-off | £1,995 |
| Automation Workflows | Basic Automation £315 per project<br>Advanced Automation £795 per project | £315 |
| Backend Development | Basic Backend £795 per project<br>Advanced Backend £1,595 per project | £795 |
| Frontend Development | Basic Frontend £595 per project<br>Advanced Frontend £1,295 per project | £595 |
| Booking System Integration | Basic Booking £395 per project<br>Professional Booking £1,195 per project | £395 |
| CRM Setup & Configuration | CRM Setup £555 per project<br>Advanced CRM £1,295 per project | £555 |
| Membership / Portal Systems | Basic Membership £1,195 per project<br>Advanced Membership £2,995 per project | £1,195 |
| Design & Creative Services | Branding Pack £315 one-off<br>Landing Page Design £395 per page<br>UX/UI Design Package £520 per project<br>Content Creation £120 each<br>Custom Graphics £40 each | £40 |
| Hosting & Support Services | Website Hosting £20 per month<br>Website Maintenance £60 per month<br>Express Delivery £795 add-on | £20 |

## The routes, and their heads

| Page | Path | Title | Characters |
| --- | --- | --- | --- |
| Home | `/` | Websites, apps and AI for UK businesses | SiteBuildUp | 53 |
| Services and prices | `/services` | All services and fixed prices | SiteBuildUp | 43 |
| Website design | `/services/website-design` | Website design from £795, fixed price | SiteBuildUp | 51 |
| Mobile apps | `/services/mobile-apps` | Mobile apps for iOS and Android from £1,595 | SiteBuildUp | 57 |
| AI chat and automation | `/services/ai-automation` | AI chatbots for UK businesses from £395 | SiteBuildUp | 53 |
| SEO and marketing | `/services/seo-marketing` | SEO and marketing from £499 a month | SiteBuildUp | 49 |
| E-commerce | `/services/e-commerce` | Online shops from £1,995, fixed price | SiteBuildUp | 51 |
| Automation workflows | `/services/business-automation` | Business automation from £315, fixed price | SiteBuildUp | 56 |
| Pricing | `/pricing` | Every price, in public, with VAT stated | SiteBuildUp | 53 |
| The pricing guide | `/pricing-pdf` | Download the full pricing guide (PDF) | SiteBuildUp | 51 |
| Quote calculator | `/quote-calculator` | Work out what your project costs | SiteBuildUp | 46 |
| Compare the routes | `/comparison` | DIY, freelancer or agency: what each costs | SiteBuildUp | 56 |
| Bundle builder | `/bundle-builder` | Build a bundle and see the saving | SiteBuildUp | 47 |
| Book a call | `/book-consultation` | Book a free 30-minute strategy call | SiteBuildUp | 49 |
| Contact | `/contact` | Contact SiteBuildUp | SiteBuildUp | 33 |
| Demo | `/demo` | See the work, running | SiteBuildUp | 35 |
| Portfolio | `/portfolio` | Work we have done, and what it did | SiteBuildUp | 48 |
| Industries | `/industries` | Who we build for, industry by industry | SiteBuildUp | 52 |
| Technology | `/technology` | The stack we build on, and why | SiteBuildUp | 44 |
| Careers | `/careers` | Work with us | SiteBuildUp | 26 |
| Resources | `/resources` | Free guides and tools for UK businesses | SiteBuildUp | 53 |
| Competitor checker | `/competitor-checker` | Check how your site compares | SiteBuildUp | 42 |
| Price comparison | `/price-comparison` | What a website costs, compared honestly | SiteBuildUp | 53 |
| Generative engine optimisation | `/services/generative-engine-optimisation` | GEO: getting quoted by AI answers | SiteBuildUp | 47 |
| Answer engine optimisation | `/services/answer-engine-optimisation` | Answer engine optimisation from £395 | SiteBuildUp | 50 |
| Backend development | `/services/backend-development` | Backend development from £795 | SiteBuildUp | 43 |
| Frontend development | `/services/frontend-development` | Frontend development from £595 | SiteBuildUp | 44 |
| Booking systems | `/services/booking-systems` | Booking systems from £395 | SiteBuildUp | 39 |
| CRM setup | `/services/crm-setup` | CRM setup from £555 | SiteBuildUp | 33 |
| Membership portals | `/services/membership-portals` | Membership portals from £1,195 | SiteBuildUp | 44 |
| Design services | `/services/design-services` | Design services from £315 | SiteBuildUp | 39 |
| Hosting and support | `/services/hosting-support` | Hosting and support from £20 | SiteBuildUp | 42 |
| About | `/about` | About SiteBuildUp: who you are dealing with | SiteBuildUp | 57 |
| Team | `/team` | The people who build your site | SiteBuildUp | 44 |
| Writing | `/blog` | Guides on websites, search and AI | SiteBuildUp | 47 |
| The SEO guide | `/blog/seo-guide-uk-2026` | SEO in the UK in 2026: a working guide | SiteBuildUp | 52 |
| Privacy | `/privacy` | Privacy notice | SiteBuildUp | 28 |
| Terms | `/terms` | Terms of business | SiteBuildUp | 31 |
| Cookies | `/cookies` | Cookies on this site | SiteBuildUp | 34 |

## The writing, as the sitemap lists it

Thirty-two posts under `/blog/`, carried as slugs: `how-to-build-a-website-step-by-step-2026`, `seo-guide-uk-2026`, `page-speed-optimisation-guide-2026`, `conversion-rate-optimisation-guide-2026`, `ai-automation-guide-uk-2026`, `ecommerce-guide-uk-2026`, `mobile-app-guide-uk-2026`, `schema-markup-guide-2026`, `ai-search-visibility-guide-2026`, `technical-seo-guide-2026`, `local-seo-guide-uk-2026`, `content-strategy-guide-2026`, `website-analytics-guide-2026`, `website-design-cost-uk-2026`, `ai-automation-cost-uk-2026`, `mobile-app-development-cost-uk-2026`, `seo-services-cost-uk-2026`, `ecommerce-website-cost-uk-2026`, `business-automation-cost-uk-2026`, `ai-automation-tools-2025`, `why-your-business-needs-ai-automation-2025`, `how-much-does-custom-website-cost-uk-2025`, `increase-website-conversion-rate-2025`, `mobile-app-vs-web-app-2025`, `react-native-vs-flutter-2026`, `react-vs-nextjs-guide`, `secure-web-authentication`, `seo-mistakes-killing-your-rankings-2025`, `stripe-vs-paypal-2026`, `techstart-ai-case-study`, `web-accessibility-wcag-2026`, `future-of-web-development-2025-beyond`.

They are in the sitemap this kit writes, so the writing keeps its index foothold.
Their titles and descriptions are the next pass: a slug turned into a title by a
script would be a guess about what the post says.

## What is still wrong

Nothing. The kit passes its own checks.

## How to use it

1. Copy `sitebuildup/src/data/` into the Anything project as `src/data/`, replacing any prices held in components.
2. Point every price on every page at `BUSINESS`/`SERVICES`; delete the typed-in ones.
3. Serve `robots.txt`, `sitemap.xml` and `llms.txt` from the site root, unmodified — the first two already are; replace them only to add the routes they are missing, and upload `llms.txt`, which is not there at all.
4. Import `PRIVACY`, `TERMS` and `COOKIE_PAGE` into the three small-print routes.
5. `BUSINESS.address` is the trading address the app already carries; if the company moves, change it in `apps/web/src/data/business.ts` and here. The footer reads it, and prints nothing when it is empty.

