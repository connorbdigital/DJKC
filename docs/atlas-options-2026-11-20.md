# The Atlas: six things worth doing to it, and which two I would do first

Read of the code as it stands (2026-11-20): `studio/src/atlas.ts` (layout and wording, 1,365
lines), `atlasEngine.ts` (the three.js engine, 2,667), `components/Atlas.tsx` (1,926),
`atlasSpace.ts` (a project's own pages as stars), `atlasBriefs.ts`.

**Status, end of 2026-11-20:** options **2 (the todo lane), 3 (routes) and 4 (time)** have shipped —
the Work panel, `routeBetween()`, and every node dated from git. Option **1** is half done (dates are
generated, the facts beside them are still typed) and **5** and **6** are in `docs/TODO.md` as
`atlas-json` and `atlas-instancing`. What follows is the reasoning as it was written, kept because
the reasons are the part worth checking the work against.

## What it is now, fairly

A deterministic 3D space — same inputs, same places, because a space you cannot learn is a space
you cannot use twice — with nine districts, eleven node kinds, and three edge kinds (`installs`,
`proves`, `contains`). Around it: search, a six-stop tour, stars that open a project's own pages
and its real links as streams, a local notes pad, an Audit panel, a district map, a full-screen
mode, WebXR, and a list view that carries everything when WebGL does not start.

That is a lot of surface. The weaknesses are not features it lacks — they are places where it is
**not yet as honest as its own idea**.

---

## 1. Stop typing the facts in — make them live

**Now:** the DJKC and commerce nodes carry hand-written bullets: *"386 tests"*, *"150 tests"*,
*"119 tests"*, *"npm run site → 50 pages"*. The shop has 498 tests. A space whose whole premise is
proving what is true is the worst possible place to keep a number only a person remembers to
update.

**Do:** a `npm run facts` that writes `src/generated/facts.ts` (the folder already exists) — test
counts from each package's run, generated page counts from the build, the date it was measured —
and have `atlas.ts` read it. Every fact then carries the day it was true, and the node shows its
age. If a number is older than a week, say so on the node.

**Cost:** S–M. Counts from `vitest run --reporter=json`, page counts from `catalogue/dist`. The
only design question is what to do when a feed is unavailable: the answer has to be *"unknown"*,
never *"missing"* — the same rule the site audit already follows.

**Unlocks:** the Atlas can be trusted as evidence, which is what it is for.

## 2. A todo lane you can work in

**Now:** all 33 todos are nodes in the shelf district, sitting in a circle. You can fly to one and
read it. You cannot filter, sort, tick one off, or start anything from it.

**Do:** a lane — a straight avenue through the shelf with the todos ordered by state, effort and
where, filterable by the three dimensions already in the data (`state`, `effort`, `where`), with
`now` nearest the entrance. Selecting one opens **Draft this change**, which is the Studio's
existing agent flow, prefilled with the todo's title and why. Ticking one off writes its entry into
`LANDED` and regenerates `docs/TODO.md`.

**Cost:** M. The data is already typed; the work is the interaction and the write path, and the
write path is the honest problem — the Atlas runs in a browser, so this either becomes a PR (safe,
already built) or a stored mutation (needs the KV that the provisioning todo covers).

**Unlocks:** the Atlas stops describing the work and starts being where the work is chosen.

## 3. A route between two nodes

**Now:** edges are drawn, but there is no answer to *"how do I get from the commerce project to
the Stripe capability"* — the question a space with connections exists to answer.

**Do:** BFS over the existing edges from the selected node to a target, drawn as a lit path with
the first hop labelled in plain English. Pick the target by searching: *route to →* a node. Six
hops is a fraction of a millisecond at this size, so the cost is entirely in the drawing and the
wording.

**Cost:** M. The hard part is not the algorithm; it is that half the interesting relationships
are not edges yet (`requires`, `blocks`, `is the same idea as`), and adding edge kinds without a
reason is how a graph becomes a mess.

**Unlocks:** the metaphor earns itself — a space you navigate *towards* something.

## 4. Time as a fourth axis

**Now:** every node is timeless. The space cannot answer *"what changed since I last looked"*,
which is the first question anyone asks of a dashboard.

**Do:** a commit date on every node from `git log`, a *since your last visit* mode that dims
everything older and rings what is new, and a scrubber along the bottom that ages the space from
30, 90, 365 days. Cheap version: a "recent" district ordered by date.

**Cost:** M. `git log --name-only` at build time, mapped onto paths; the design question is what a
node's date means when it is a *capability* (many files) rather than a file.

**Unlocks:** the space becomes a record, not a photograph.

## 5. Publish the space as data

**Now:** everything in the Atlas is typed data, and all of it is behind a canvas. An agent asking
*"what can this repo do"* has to read `PROCESSES.md` and guess the rest.

**Do:** `atlas.json` and `llms.txt` written by the same generator that writes `PROCESSES.md`:
every node with its line, detail, district, and href; every process with its files. Then the shop's
own `llms.txt` can point at it, and the two things this repo is best at — being legible to a
machine and honest to a person — meet in one file.

**Cost:** S. The data is already there; this is a serializer and a route.

**Unlocks:** the Studio becomes citable, which is the 2026 version of being findable.

## 6. Instance the geometry, before the catalogue lands

**Now:** the engine draws nodes individually and there is no `InstancedMesh`. At 300 nodes that is
invisible; at 5,000 — where the Atlas ends up if the shop's catalogue ever becomes product nodes —
it is a slideshow.

**Do:** nothing yet. When the node count crosses about a thousand, merge same-kind nodes into
instanced meshes with a shared material. It is a day's work done early and a week's work done
late, but doing it now is optimising a space that is not yet big.

**Cost:** L. Deliberately last.

**Unlocks:** the shop's catalogue as a walkable space — which is a demo nobody else has.

---

## Which first

| Option | Effort | Why now | Why not yet |
| --- | --- | --- | --- |
| 1. Live facts | S–M | It currently lies about a number, which is the one thing this space cannot afford | — |
| 5. Publish as data | S | Cheap, and it makes the Studio readable to machines as well as people | Nothing, it is just smaller |
| 2. Todo lane | M | The question you asked is "where does the work live", and the answer should be here | Needs a decision: PR-based or storage-based writes |
| 3. Routes | M | Makes the 3D earn its keep | Needs edge semantics decided first |
| 4. Time | M | Answers "what changed" | Less urgent than the three above |
| 6. Instancing | L | — | Premature until the space is big |

**1 and 5 this week** — both small, both about the Atlas telling the truth and being readable.
**2 next**, because it turns the space into the place the work is chosen, and it is the natural
pair for `docs/TODO.md`. **3 or 4** after that, not both.

Three of these are already in the todo (`atlas-live-facts`, `atlas-todo-lane`, `atlas-json`).
Say which of the others you want and it gets scoped properly rather than guessed at.
