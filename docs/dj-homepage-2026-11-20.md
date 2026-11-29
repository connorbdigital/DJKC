# The DJ KC homepage: house music first, and an answer before the scroll

*20 November 2026. What changed on `kaysie.sitebuildup.co.uk`, why each change was
made, and what is still placeholder. The measured state of the whole site is in
[`sitebuildup-audit-2026-11-20.md`](sitebuildup-audit-2026-11-20.md); the general
playbook this follows is in [`seo-aeo-geo-2026-11-20.md`](seo-aeo-geo-2026-11-20.md).*

---

## The instruction, in the words it arrived in

> "change the homepage and improve it for seo geo and aeo … and change the title where it
> says weapons to something better and be more on the house music as it's not love locals
> from her i believe its booking people in"

Three things were being said at once:

1. **The homepage is the wrong kind of page.** It read as a local hire business —
   "DJ hire in Manchester", wedding-first, testimonials about how lovely she is.
2. **A word has to go.** "One artist. Three weapons." is the section heading, and
   `weapons` appeared twice more in copy and once as a track tag.
3. **The positioning is wrong.** KC is a **house artist who gets booked in** — guest
   sets, festival stages, takeovers — not the resident everybody in the postcode loves.
   House music is the product; the room is the venue, not the neighbourhood.

The third is the one that mattered, and the first two follow from it.

---

## What changed

| Where | Before | After | Why |
| --- | --- | --- | --- |
| `<title>` | "DJ KC — DJ Hire Manchester & the North West · House DJ & Live Vocalist" | "DJ KC — House DJ & Live Vocalist · **DJ Hire Manchester** & the North West" | keeps the phrase people search (`DJ Hire Manchester` — the test that guards it still passes) but leads with the artist, which is what a promoter or an answer engine reads first |
| `meta description` | "…Club nights, weddings and parties from £650; weddings from £1,100." | house DJ, vocalist and producer; "booked in for club nights, festivals, weddings and parties"; both prices; 24-hour reply | it now says what she is, what she does and what it costs, in that order — the description is a search result and an answer-engine citation at once |
| Hero `<h1>` | "House that **moves** rooms." | "**House music.** **Live** vocals." | an artist statement instead of a slogan. "Moves rooms" is a claim; "house music, live vocals" is the thing being booked |
| Hero lede | "Available for club nights, weddings and parties across Manchester, Liverpool and the UK." | "booked in for club nights, festival stages and private events … Manchester and Liverpool first, then London, Cork, Dublin and Ibiza" | the booker's geography, not the postcode's |
| Hero CTA | "Book DJ KC" | "Enquire about a date" | a date is what a booker is buying |
| Hero secondary link | "See live dates" | "See where she's booked in" | same fact, the right frame |
| Hero badge | "North West, UK" | "Manchester · UK" | a base, not a territory |
| Section heading | "One artist. Three **weapons**." | "One artist. Three ways to **move a room**." | the word was doing cosplay; the three cards are a set, a voice and a catalogue |
| Card 3 copy | "Your night gets **weapons** nobody else has." | "Your night gets **records** nobody else has." | same promise, true words |
| Track tag | "Club weapon" | "Peak-time" | it is a 126 BPM club track |
| Occasions order | weddings, birthdays, corporate, Christmas, club, festival, prom | **club nights, festivals**, then weddings, then the rest | the list should be in the order she is actually booked |
| New block | — | `AnswerSummary.tsx`, `#answer-summary`, directly under the hero | see below |
| `index.html` JSON-LD | `PerformingGroup` + `WebSite` | adds a `WebPage` node with `dateModified`, `speakable` → `#answer-summary`, `about` → the artist; artist gains `slogan` and `knowsAbout` | the page becomes an entity, and the sentences worth reading aloud are named |
| Head extras | — | `og:image:alt`, `twitter:title/description`, `robots` with `max-image-preview:large`, `link rel=alternate` to `/llms.txt` | cheap, all read by something |
| `<noscript>` | "DJ hire in Manchester, Liverpool and the North West" | house DJ and live vocalist, booked across Manchester, the UK and Ireland | the fallback is what a JS-less crawler sees; it was the old positioning |

`weapons` no longer appears anywhere in the source, and a test now fails if it comes back.

---

## The part that is actually AEO

**The short version**, under the hero, in `src/components/AnswerSummary.tsx`. One
paragraph that answers, in order: who is she, what does she play, where is she booked,
what does it cost, how do you ask. Then a `<dl>` of the same facts.

Why a paragraph *and* a list:

- **A passage, not a page.** Answer engines quote a passage. A paragraph that stands on
  its own — subject, verb, price, geography, response time — is the unit that gets
  lifted. "A floor that stays full" is not.
- **A definition list is machine-legible prose.** `<dt>`/`<dd>` pairs are read as
  term/detail by Google's own result features and announced as terms and definitions by
  a screen reader. Tables of facts are also what a language model parses most reliably.
- **Nothing is claimed in schema that is not on the page.** `speakable` in `index.html`
  points at `#answer-summary`, so the JSON-LD and the HTML are the same claim. That is
  the difference between structured data and structured fiction, and Google's spam
  policy treats it as such.
- **It is above the fold for a reason.** The most-repeated fact about generative
  engines is that they reward content that answers early and completely; burying the
  price under six sections of vibes is the opposite of that.

The prices in it are read from `TIERS`, so the block cannot drift from the pricing
section, and a test asserts the two figures are present.

## The part that is GEO

Generative engines cite what looks *sourced, specific and maintained*. This homepage can
be specific — genres, rooms, prices, response time, a trading identity in the footer — so
it is. It cannot honestly be sourced: there are no statistics on this page worth citing,
and inventing one ("+38% bar spend") is how a site teaches a model to distrust it. That
claim already exists in the copy from an earlier draft and is flagged below.

The `dateModified` on the `WebPage` node is real and matches the day the copy changed.
When the prices change, it changes with them, or it starts lying.

---

## What is still placeholder, and must not ship as fact

This is the honest half of the page, and the reason it is written down:

1. **The testimonials are drafts.** `src/data.ts` says so in a comment on the first
   one — "confirm this draft quote and attribution with KC before launch". Six quotes,
   six named people at six named venues. Replace with real ones, or remove the section.
2. **The stats are unverified** — 120+ club shows, 250K streams, "98% of promoters
   rebook", "+38% average bar spend". None of these has a source in this repository.
   They are the most quotable and least defensible sentences on the site.
3. **The live dates are invented**, as are the venue logos in the trust strip
   (Freight Island, Egg, Pikes, Edison…). A diary is only credible when it is the diary.
4. **No GTIN-grade identifiers, no reviews schema, no aggregateRating.** Deliberate: a
   fake rating is a manual action, and a fake barcode attaches you to someone else's
   product.

Every one of those is a content edit in `src/data.ts`, not a rebuild. When KC confirms
the real dates, quotes and numbers, they go in the same file and every page beneath
them updates — including the JSON-LD, the static pages and `llms.txt`.

---

## What to check when it is deployed

```bash
cd /home/user/DJKC && npm run build && npm test
```

The build prints its own numbers and should keep printing the page list and
`+ sitemap.xml + llms.txt`. Then, on the live site:

- [Google Rich Results Test](https://search.google.com/test/rich-results) — paste
  <https://kaysie.sitebuildup.co.uk/> and expect `PerformingGroup` + `WebPage`, no errors.
- View source on the homepage and confirm `<title>`, the description and the JSON-LD are
  the new ones (the page is a single-file build, so all three are in the served HTML).
- `/llms.txt` and `/sitemap.xml` still resolve.
- Resubmit the sitemap in Search Console — the title changed, so the SERP snippet will too.

**One caveat about this repository.** The React app is the homepage and the static pages
are generated by `scripts/build-static-pages.mts`; both were changed, but the deployment
is Vercel's, and it is blocked. Checked through the Vercel API on the day this was written:

- `djkc` production (`kaysie.sitebuildup.co.uk`) is still serving the deployment from
  **PR #78** — `dpl_Asxk1mqJXPsxbn8BLkhUiJaaKUWn`, main at `b7a9270`.
- A new deployment of this branch was refused: `402 Resource is limited — more than 100
  deployments in a day (api-deployments-free-per-day)`. That is the **team-wide Hobby
  cap**, not this project's settings, and it is why every `Vercel – …` check on the PRs
  shows a red 0s.

So the copy in this document is merged and tested but **not yet visible to anyone**.
It goes live on the first successful build after the daily cap resets (Vercel resets it
24 hours after the window opened), or immediately if the account moves to Pro. Until
then, `npm run build && npx vite preview` locally is the only way to see it — which is
what the live preview attached to this session is showing.
