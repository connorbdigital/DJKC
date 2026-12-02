# If it were started again

Written 2026-11-20, after auditing sitebuildup.co.uk twice in one day, DJKC for the
first time, and after the Studio's own Atlas reached ten districts and twenty-four
pages. Each section answers the same question: **knowing what we know now, what
would you build, in what order, and what would you refuse to build again.**

The short answer for all three is the same, and it is not about design: **one
source per fact, and everything else derived.** Every problem found this week is a
fact written down in more than one place.

---

## sitebuildup.co.uk

**What it is:** 25 pages and 32 posts, six services, twenty-four packages, a
calculator, a comparison table, a portfolio, a blog — and an agency claim of 750+
projects next to an about page that says 200+.

### What I would build

One server-rendered Next.js app. Not because React is right for an agency site but
because the thing that keeps breaking is *generated* content — prices in tables,
prices in cards, prices in calculators, prices in schema — and static HTML written
by hand cannot keep four copies of a number in step.

```
content/
  pricing.ts      the only place a price exists
  claims.ts       every number with a `source` field that cannot be empty
  clients.ts      real ones, with a URL and a permission date
  services.ts     the six services, their pages, their schema
app/
  (marketing)/…   pages generated from content, never typed
```

**The rules I would enforce in tests, not in review:**

1. A price renders only through `price("website.starter")`. A literal `£` in a
   component fails the build.
2. A claim renders only through `claim("projects-delivered")`, and `claims.ts`
   entries require `source` and `asOf`. A number with no source does not compile.
3. A testimonial requires `client`, `url`, `quote`, `permissionOn`. Anything less
   is an illustrative example and is labelled as one — DMCC 2024 is not a style
   guide.
4. `sitemap.ts`, `llms.txt`, `llms-full.txt` and the JSON-LD are all generated from
   `content/`, with `<lastmod>` from git, so they cannot drift from the pages.

### What I would refuse to build again

- **Twenty-four packages on one page.** Three good ones, one comparison, one
  calculator. The current list is impressive for ten seconds and paralysing after
  that.
- **A calculator that starts from a different base than the table above it.** One
  calculator, reading `pricing.ts`, with the same numbers the table prints.
- **`/about` and `/team` as two pages.** One.
- **Stock photographs as clients.** A photograph of a stranger beside an invented
  company name is the single most expensive thing on the site, because it is the
  one thing a buyer checks.

### Order of work

1. `pricing.ts` + the rule that fails the build on a literal price — **one day**,
   fixes the three-way conflict on `/services/website-design`.
2. Counters print their final number, animation moves a copy — **an hour**, fixes
   "0+ Projects Delivered".
3. `claims.ts` with `source` required, and one real client to replace three stock
   case studies — **a week**, and the week that changes the close rate.
4. `llms.txt` + sitemap `lastmod` + non-www fix in robots — **half a day**.

---

## DJKC — kaysie.sitebuildup.co.uk

**What it is:** the best-written property in the estate. One artist, three packages,
nineteen pages, consistent prices, a real title, and a sitemap with dates on it.

### What is actually wrong

Not the content. The **navigation**: nineteen pages and a header made of a logo and
four social icons. `/prices`, `/shows`, `/coverage`, `/faq`, `/event-types` and
seven occasion pages are reachable only by scrolling or by Google. The site's best
asset — one page per occasion, each able to rank on its own — is unlinked from
itself.

The other two are mechanical: images are base64 inside the HTML (no caching, no
image search, no responsive sizing), and the proof counters read as negative
numbers without scripts (`-864% Promoters rebook`).

### What I would build

- **`pages.ts` as the only list.** Every page, its title, its nav label, its parent.
  The header, the footer, the sitemap and the internal links are all generated from
  it, so a page cannot exist and be unreachable.
- **A header that carries the money:** Prices · Shows · Coverage · FAQ · About, with
  the seven occasions in a menu and the price visible before the fold on mobile.
- **Images as files, three widths, lazy.** Alt text names the venue, because the
  photograph's job is to prove a night happened.
- **Counters that print the number.** `<span>1058+</span>` and an animation that
  animates a *copy* when it is in view. Non-JS is the baseline, not a fallback.
- **A booking flow that echoes the quote** on the confirmation, in the email, and in
  the calendar invite — from `pricing.ts`, the same one the page reads.

### Order of work

1. The menu — **half a day**, and it is the highest-return change in this document.
2. Counters — **an hour**.
3. Images out of base64 — **two hours**.
4. The booking echo — **a day**.

---

## The Studio and the Atlas

**What it is:** 549 tests, ten districts, twenty-four pages, four site packs, a
tree, a reader, holograms, plates and a shelf of 34 todos. Genuinely useful, and
grown by addition one Tuesday at a time.

### What went wrong in the growing

1. **Three overlapping ideas of "a page."** `STUDIO_PAGES`, `/process/<id>.html` and
   the Atlas's own `capability` nodes describe the same fourteen things three ways.
   Every new page needs adding in two or three places.
2. **Districts are hand-placed.** `ARM_RADIUS`, `centre: [92, 10, 0]`, four columns
   at `20 + row * 10` — the shape of the space is arithmetic in the file that builds
   the nodes, so a new kind of thing means measuring by hand and hoping it does not
   land inside a project.
3. **Two renderers for one scene.** WebGL for stars, CSS3D for panels. It was the
   right call at ten panels; at a hundred it is two performance budgets, two layout
   models and two accessibility stories.
4. **The 3D came first.** The list view exists, but the space is the product and the
   list is the fallback. It should be the other way round: text is the product, the
   space is the map of it.

### How I would build it again

**1. A registry, and nothing else as truth.**

```
registry/
  artifacts.ts    every file, page, site, pack, todo, template — stable ids
  dates.ts        git dates, read at build, never typed
  queries.ts      rooms = queries over artifacts
```

Every surface is a view of that registry: the Atlas, the pages district, the tree,
`/process/index.txt`, `llms.txt`, the sitemap, the screenshots manifest. Adding a
page to the registry adds it to the room, the menu, the tree and the sitemap, and a
test asserts that every artifact in the registry is reachable and every reachable
thing is in the registry.

**2. Rooms are computed, not placed.**

```ts
const rooms = [
  { id: "library",  of: (a) => a.kind === "capability", layout: "shelf" },
  { id: "pages",    of: (a) => a.kind === "page",       layout: "wall" },
  { id: "packs",    of: (a) => a.kind === "pack",       layout: "ring" },
];
```

`layout` is a pure function — `(items, room) => positions` — unit-tested for
non-overlap and for staying inside the room's radius. The space becomes a
consequence of the data, and a new kind of thing gets a room by adding one line.

**3. One renderer: instanced meshes, DOM only for the selected thing.**

Stars become a single `InstancedMesh` with per-instance colour and a per-instance
hover index. Text becomes one SDF atlas or a single DOM overlay for the label under
the cursor — never a DOM element per node. The CSS3D site panels become textures on
planes. Budget: draw calls in single figures, 60fps on a phone, no second layout
model.

**4. Text is the product.**

The list view becomes the primary surface — a proper document: rooms as headings,
artifacts as rows, each row opening the reader, each row keyboard-reachable. The 3D
space is a *view* of the same document, like a map of a city you can also read
about. A feature is not done until it works with JavaScript off and a screen reader
on.

**5. The build emits the estate.**

One `npm run build` produces: the app, `/process/*.html`, `/process/index.html` +
`.txt`, `/templates/*`, `llms.txt`, `llms-full.txt`, `sitemap.xml` with `lastmod`,
`atlas.json`, and the screenshot manifest. Every one of those is a projection of the
registry, so none of them can disagree with each other.

### What I would keep, without hesitation

- **Dates from git.** The best decision in this codebase: a page cannot flatter its
  own age.
- **Tests as the contract.** `siteTemplates.test.ts` proves the seven businesses;
  `sitePacks.test.ts` proves a finding has evidence; `studioPages.test.ts` proves the
  district only lists pages that exist. That is why the audit can be trusted.
- **The rule that every suggestion goes in the todo**, reviewed against the chat.
- **The reader and the tree.** Reading at the size of the window, and a tree for
  "what is all of this?" — those two are the reason the space is more than a demo.

### Order of work, if it were restarted this week

| Day | What |
|---|---|
| 1 | `registry/artifacts.ts` — enumerate everything, ids and git dates, plus the "every artifact is reachable" test |
| 2 | Rooms as queries + pure layout functions, with non-overlap tests |
| 3–4 | Instanced stars, colour per kind, hover index, one label overlay |
| 5 | The list as a document: rooms, rows, reader, keyboard |
| 6 | The build emitting the estate: pages, tree, llms, sitemap, atlas.json |
| 7 | Delete: the second renderer, the hand-placed arms, the duplicate page lists |

A week, and afterwards adding a thing is one entry — which is the property this
codebase has never had.

---

## The one sentence

**sitebuildup needs its numbers in one place; DJKC needs a menu; the Studio needs a
registry and one renderer instead of three views of three lists.**
