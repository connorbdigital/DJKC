# SiteBuildUp — brand and voice, written down

The short version of how the site sounds, and how it stays honest. The rules
below are not decoration: most of them are enforced at build time
(`scripts/check-proof.mjs`, `scripts/check-prices.mjs` in
`app/apps/web`), so the voice and the facts cannot drift apart quietly.

## How it sounds

- Short, plain sentences. If a sentence needs a semicolon and a subordinate
  clause, it is probably hiding a missing fact.
- Answer the awkward question first: the price, the timescale, who replies,
  what happens next. Headings are the questions visitors actually ask.
- One voice, whoever is writing: practical, specific, no hype words doing
  the work of evidence ("cutting-edge", "revolutionary", "game-changing"
  are not in the vocabulary).
- British English, UK spelling, money in pounds.

## What is never said

- No invented proof. No client names we did not have, no star ratings, no
  review counts, no "trusted by N businesses", no success-rate percentages.
  Under the DMCCA 2024 a review nobody gave is a banned commercial
  practice, and `check-proof.mjs` fails the build if one appears. Real
  reviews go on the profiles listed in `APP.md`, with names and dates.
- No stat-strip numbers ("projects delivered", satisfaction percentages)
  unless they are counted from a real record — see the banned-labels list
  in `check-proof.mjs`.

## One fact, one source

- Prices and tiers come only from `src/data/priceList.ts` (15 services,
  37 tiers). Pages render from it; `check-prices.mjs` proves every surface
  agrees. A price is never typed twice.
- Contact facts (phone, email, address, hours, complaints route) come only
  from `src/data/business.ts` (`BUSINESS`).
- The guarantee, the payment schedule, the cancellation terms and the
  liability cap are stated once in `BUSINESS` and rendered wherever they
  are quoted — including `/terms`. Change the fact in one place and every
  surface changes with it.
- Company registration details are stated only when they exist. Until then
  the terms say what is true and do not invent a company number.

## Trust lines that stay true

- "Replies within 1 working day" — only because the enquiry route is
  answered by a person the next working day.
- The late-delivery guarantee (10% of the fee per week late, up to 50%)
  and the cancellation terms ("pay only for completed work", deposits
  refundable pro-rata) — published on `/terms`, rendered from `BUSINESS`.
- Accessibility: WCAG 2.2 AA is the aim, stated on `/accessibility` with
  the known limits named. We say "aim" because a full audit is a person
  with a screen reader, not a claim.

## Measurement, named honestly

- First-party analytics (page views, CTA clicks, booking steps, searches
  that found nothing, Core Web Vitals) are recorded in our own database
  only with the visitor's analytics consent, with no identifier generated.
  The privacy page says so in those words.
- Google Analytics and the social pixel load only behind env keys and the
  same consent. Until the keys are set, nothing is measured by them, and
  no copy claims otherwise.
