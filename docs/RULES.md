# The rules

What this repository refuses to do, and how each refusal is enforced. A rule that
nobody can check is a preference, so every rule here says **how it is enforced** —
and "a test" means it fails the build, not that somebody remembers.

Written 2026-11-20, after an audit found the same class of bug three times: a fact
written down in two places, and the two copies disagreeing.

---

## 1. One source per fact

A price, a claim, a list of pages: one file owns it, everything else reads it.

**Why it earned a rule:** sitebuildup quotes one website at £795, £995 and £1,995 on
a single page, and DJKC had nineteen pages in its generator and five anchors in its
navbar.

**Enforced by**
- `studio/src/sitePacks.test.ts` — a finding must carry `seen` and `fix`.
- `tests/pages.test.ts` — the menu and the generator read `src/pages.ts`, and the
  test fails if a second list reappears.
- `studio/src/studioPages.test.ts` — the pages district only lists pages the build
  writes.

## 2. Nothing published and unlinked

If a page exists, something links it. A page nobody can reach is a page that was
never finished.

**Enforced by** `tests/pages.test.ts` (every occasion page in the menu, legal pages
in the footer), `studio/src/studioPages.test.ts`, and the Pages menu in the Studio.

## 3. Dates come from git, never from a person

A file's age is a fact, and a fact somebody types is a fact somebody flatters.

**Enforced by** `studio/scripts/write-dates.mts` + `dateFiles` in `atlas.ts`;
`latestDate()` returns `undefined` for a file git has never seen, and the UI says
"unknown" rather than "today".

## 4. A number without a source does not render

A testimonial needs a client, a URL and a permission date. A statistic needs a
source and an `asOf`. Anything less is an illustrative example and must be labelled
one.

**Status:** a rule for sitebuildup, not yet enforced — see `sitebuildup-proof` in
`docs/TODO.md`. Under DMCC 2024 this is a legal exposure, not a style question.

## 5. Counters print the number; the animation is a copy

A counter that counts *to* its value says zero whenever a script is slow, blocked or
absent — to crawlers, to readers, and to a phone on a bad train.

**Enforced by** `src/components/SocialProof.tsx` (starts at `value`) and the
sitebuildup audit finding. Proposed test: render the component and assert the
number is in the text without effects running.

## 6. Text first, space second

Every feature works as text before it works as a star: a list, a tree, a page. The
3D is a view of that document, not a replacement for it.

**Enforced by** `libraryTree.ts` (+ `/process/index.txt`), the reader, the pages
menu. **Not yet enforced:** nothing fails the build when a district has no text
view.

## 7. Rooms are computed, not eyeballed

A layout is a pure function — `(count, room) => positions` — so it can be tested for
overlap and bounds without a browser.

**Enforced by** `studio/src/rooms.ts` + `rooms.test.ts` (no two things in one place,
a wall inside its own footprint, the same answer twice).

## 8. A screenshot is a render, or it says it is waiting

Never show a picture and claim it is current. A plate that cannot be rendered says
which page it is waiting for.

**Enforced by** `blankPlate()` in `atlasEngine.ts`, `ownShot()` preferring files we
took in CI, and `scripts/shoot-homepages.mts` refusing to photograph a login wall.

## 9. Generated things are generated

If a file can be rebuilt from data, it is not committed — or if it is (a screenshot,
a date manifest) it is rebuilt by CI and the reason is written down.

**Enforced by** `.gitignore` (`public/templates/`), `shots.yml`, and the
`pages:templates` / `pages:processes` build steps.

## 10. Deletes are part of done

Three lists describing the same fourteen things is not thoroughness, it is three
places to forget. When a thing is replaced, the old thing is removed in the same
pull request.

**Enforced by** review, and by tests that would break if a duplicate returned.

## 11. Everything suggested goes in the todo

A suggestion that lives only in a chat message is a suggestion that was not made.
The todo is reviewed against the conversation, not against memory.

**Enforced by** `docs/TODO.md` being generated from `studio/src/resources.ts`, and
`resources.test.ts` holding its shape.

## 12. Secrets are scoped and never in the client

A credential is a scoped token with one job, held on the server, never in the
bundle, never in chat, never in `sessionStorage`.

**Enforced by** `studio/src/token.ts` and the handlers; review for scope.

---

## The rules we did not have, and now do

Each of these was a proposal in an earlier draft of this page and is now a test.

1. **No literal money in a component.** A `£` in JSX fails the build; prices come
   from `data.ts` or a template's own record. *Enforced by* `tests/rules.test.ts`
   and `studio/src/rules.test.ts`. It caught `Occasions.tsx` quoting "from £1,100"
   by hand, now derived from the tier the pricing block uses.
2. **A page has a job, or it does not ship.** Every page in a registry carries the
   one line that says what it is for — already true of the templates, not yet of the
   Studio's own pages.
3. **Every district has a text view.** A test that fails when a room cannot be
   rendered as a list.
4. **Every claim on a route has an owner.** Route → page → who asked for it, so a
   page can be deleted without a committee.
5. **No image without width, height and alt.** *Enforced* by both `rules.test.ts`
   files — it caught `SiteThumb.tsx` in the Studio, which had an alt and no
   dimensions, so every card jumped when the picture arrived.

Two more that came out of doing the above:

6. **No photograph inlined into the document.** The single-file build inlines the
   script and the stylesheet, not the pictures: `assetsInlineLimit: 0`, asserted in
   `tests/rules.test.ts`. DJKC's built page went from 780 KB to 420 KB, and the
   images became cacheable, indexable files.
7. **Every room has a text view.** *Enforced by* `roomsText()` in
   `studio/src/rooms.ts`, the test in `rules.test.ts`, and `/process/rooms.txt` —
   all ten districts, written out.
8. **The Anything bridge writes only where the decision says.** *Enforced by*
   `BRIDGE_SURFACE` and `anythingSurface.test.ts`: three reads and one prompt,
   with rename, duplicate, delete, publish, settings and secret-reading refused by
   name. A fifth call has to be argued for in the table first.

## Still only review

- **Every claim has an owner.** Route → page → who asked for it, so a page can be
  deleted without a committee. Needs a field, not a convention.
- **A page has a job, or it does not ship** is enforced in the Studio (every page
  carries a `line`) and in the templates, not yet in DJKC's own registry.
