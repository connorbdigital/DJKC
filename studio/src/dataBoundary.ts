/**
 * What in this project is public, what is private, and the guards that keep it that way.
 *
 * Written after a real mistake: the CRM's lead list — 118 names and phone numbers —
 * was committed to this repository in `3d2fd0f`, gzipped and split six ways and
 * therefore not protected at all. `gunzip` undid it in one line.
 *
 * Two lessons, and this file is both of them made load-bearing:
 *
 *   1. **Compression is not encryption.** A blob in a public repository is public,
 *      whatever it looks like.
 *   2. **A guard that is not written down is a hope.** Each entry in `GUARDS` names
 *      the file that enforces it, so the page cannot claim a protection that does
 *      not exist — a test holds every guard to a real file.
 *
 * The page built from this is not decoration. It is the answer to "is it safe to put
 * this here?", in the place somebody would look before putting it there.
 */

export type Exposure = "public" | "private" | "secret";

export const EXPOSURE_LABEL: Record<Exposure, string> = {
  public: "Public",
  private: "Private",
  secret: "Secret",
};

export const EXPOSURE_NOTE: Record<Exposure, string> = {
  public: "In the repository, on the internet, for good. Fine for code and documents.",
  private: "Real people's data or somebody's commercial material. Never in this repository.",
  secret: "A credential. Never in the repository, never in a page, never in a screenshot.",
};

/** The four places a piece of data can end up. The distinction that matters is
 *  between the first (public for good) and the last (private, and only for as long
 *  as the key is). */
export type Surface = "repo" | "build" | "browser" | "store";

export const SURFACES: { id: Surface; label: string; who: string }[] = [
  { id: "repo", label: "This repository", who: "anyone with the URL — and its history, forever" },
  { id: "build", label: "Build logs and deploy output", who: "Vercel, and everyone on the team" },
  { id: "browser", label: "A page in a browser", who: "whoever can open the page" },
  { id: "store", label: "A private store", who: "the deployment, holding a key" },
];

export type Verdict = "fine" | "care" | "never";

export const VERDICT_LABEL: Record<Verdict, string> = {
  fine: "Belongs here",
  care: "Only with care",
  never: "Never",
};

export const VERDICT_NOTE: Record<Verdict, string> = {
  fine: "This is what the surface is for.",
  care: "Allowable in some form, and the form is the whole argument.",
  never: "Not in any form, not even briefly, not even packed.",
};

export interface BoundaryEntry {
  what: string;
  /** Where it lives, or where it deliberately does not. */
  where: string;
  exposure: Exposure;
  /** What it actually contains, in plain words. */
  holds: string;
  /** Why it sits where it sits. */
  why: string;
  /** The same answer surface by surface: the question people actually ask is not
   *  "is this private" but "may it go *here*". */
  surfaces: Record<Surface, { verdict: Verdict; note: string }>;
}

export const BOUNDARY: BoundaryEntry[] = [
  {
    what: "The CRM's lead list",
    where: "crm/**/data*.js — not committed; written into dist/ at deploy time",
    exposure: "private",
    holds: "118 records: business names, contact names and phone numbers of people we ring.",
    why: "It is other people's personal data, and it has been committed to this public repository twice — as `crm/data1–6.js`, then again as `crm/static/data.js` after the first removal. Gzipped and split six ways is an inconvenience for a reader, not a protection: `gunzip` undoes it in one line. It belongs in a private store — Vercel KV, a private repository, or an encrypted file the page opens with a passphrase.",

    surfaces: {
      repo: { verdict: "never", note: "118 names and numbers went in this way twice: 3d2fd0f, then e821c60 under another name. History is not a place that forgets." },
      build: { verdict: "never", note: "A build that prints the data to prove it loaded has published it, with a timestamp." },
      browser: { verdict: "care", note: "Only inside the CRM, behind its login. Never in this Studio, and never in a screenshot." },
      store: { verdict: "fine", note: "This is what the store is for: the page asks for it at load, and the answer is not cached anywhere public." },
    },  },
  {
    what: "Supplier feeds",
    where: "commerce/feeds/* — git-ignored, keep the README",
    exposure: "private",
    holds: "Supplier price lists and stock files, normally keyed to an account email.",
    why: "Commercial terms under an account, and a feed URL with an email in it is a credential in disguise. The manifest records a redacted URL and a SHA-256, which is enough to prove what was imported without republishing it.",

    surfaces: {
      repo: { verdict: "never", note: "A feed URL carries the account email in it: the address is the credential." },
      build: { verdict: "care", note: "A redacted URL and a SHA-256 prove what was imported without republishing it." },
      browser: { verdict: "care", note: "Prices are the commercial terms. The catalogue page shows the shop's prices, not the supplier's." },
      store: { verdict: "fine", note: "The raw file lives with the key that reads it, and the manifest records only its hash." },
    },  },
  {
    what: "Keys and tokens",
    where: ".env* — git-ignored, verified in Vercel's environment settings",
    exposure: "secret",
    holds: "Stripe, Resend, KV, the Vercel token, the admin and chat tokens.",
    why: "A committed key is a key that has to be rotated, not deleted. The Studio lists the *names* it reads and never the values — a page that showed a value would be the leak.",

    surfaces: {
      repo: { verdict: "never", note: "A key in git is a key in every clone and every fork, and rotation is the only repair." },
      build: { verdict: "never", note: "Vercel's environment settings, not a printed line. A key in a log is a key in a log's archive." },
      browser: { verdict: "never", note: "Anything shipped to a browser is public the moment somebody opens the network tab." },
      store: { verdict: "fine", note: "Encrypted at rest, scoped to the project, rotated when a person leaves." },
    },  },
  {
    what: "The Studio and the sites",
    where: "studio/, commerce/, src/, api/, docs/",
    exposure: "public",
    holds: "Source, generated documents, and the pages the sites serve.",
    why: "This is the work. Public is the point: the documents argue for themselves, and a link audit you cannot read is a link audit you cannot check.",

    surfaces: {
      repo: { verdict: "fine", note: "The repository is the portfolio: the documents argue for themselves." },
      build: { verdict: "fine", note: "The build log of public code is public code with timings." },
      browser: { verdict: "fine", note: "Every page here is meant to be read by a stranger." },
      store: { verdict: "care", note: "Nothing to store — and a copy taken 'just in case' is a copy to keep an eye on." },
    },  },
  {
    what: "Screenshots and snapshots",
    where: "studio/public/shots/, studio/public/snapshots/",
    exposure: "public",
    holds: "Rendered pages of the projects, taken by a scheduled job.",
    why: "Pictures of public pages. The only rule is the one above it: a snapshot of a page showing private data is private data.",

    surfaces: {
      repo: { verdict: "fine", note: "Pictures of public pages, taken by a scheduled job that only visits public URLs." },
      build: { verdict: "care", note: "A screenshot of a page showing private data is private data with a border." },
      browser: { verdict: "fine", note: "They illustrate the Studio, which is the point of taking them." },
      store: { verdict: "care", note: "Kept only long enough to be committed or discarded; an old shot of a private page is still that page." },
    },  },
  {
    what: "The customer data in the shop",
    where: "Vercel KV, at runtime — never in a file",
    exposure: "private",
    holds: "Orders, enquiries, subscribers, mailing records.",
    why: "It arrives after the build and belongs to the person who sent it. The repository can hold the schema and the tests; it cannot hold the rows.",

    surfaces: {
      repo: { verdict: "never", note: "The repository holds the schema and the tests; it cannot hold the rows." },
      build: { verdict: "never", note: "An order in a log line is an order, and build logs are kept for a year." },
      browser: { verdict: "care", note: "Shown to the person who sent it, and to the owner behind a login. Not in a URL." },
      store: { verdict: "fine", note: "Vercel KV, written once, read by the page that needs it, with a retention answer." },
    },  },
];

/** The guard's file, on GitHub, so the claim can be opened instead of believed. */
export function guardHref(where: string): string {
  return `https://github.com/connorbdigital/DJKC/blob/main/${where}`;
}

export interface Guard {
  id: string;
  name: string;
  /** The file that enforces it. A test checks this file exists. */
  where: string;
  checks: string;
  /** What it would have caught, or does catch. */
  catches: string;
}

export const GUARDS: Guard[] = [
  {
    id: "guard",
    name: "Nothing that looks like the lead list",
    where: ".github/workflows/guard.yml",
    checks:
      "Every push and pull request: fails if any data file is tracked anywhere under crm/ — matched by shape, not by name — if any file carries an embedded base64 payload of 200 characters or more, or if a large incompressible blob appears under crm/.",
    catches: "Exactly the mistake that put 118 names in a public repository, before it reaches main.",
  },
  {
    id: "gitignore",
    name: "Named, so `git add -A` cannot help",
    where: "crm/.gitignore",
    checks: "The six data files are ignored by name and by pattern, with an example file kept deliberately.",
    catches: "The accidental commit — the one nobody chose to make.",
  },
  {
    id: "links",
    name: "Every link, checked",
    where: ".github/workflows/links.yml",
    checks:
      "The offline audit on every build, and every outside address fetched weekly against the live internet; a broken one fails the run and opens an issue.",
    catches: "A dead link, and — since the shop's route was wrong — a promise made by a page that did not exist.",
  },
  {
    id: "scrub",
    name: "The rewrite, when it is too late",
    where: ".github/workflows/scrub-history.yml",
    checks:
      "A manual button: strips a committed data file from every commit that ever held it, verifies it is unreachable, and force-pushes main.",
    catches: "The case where deleting the file is not enough, because the blob stays in history.",
  },
];

export interface Incident {
  /** `YYYY-MM-DD`, so the incident can be put on the same rail as a commit. */
  iso: string;
  /** The same day, written the way a person says it. */
  date: string;
  /** The commits this incident is about: what caused it, or what answered it.
   *  Deliberately optional — an incident nobody has pinned to a commit says so. */
  commits?: string[];
  what: string;
  found: string;
  did: string;
  open: string;
}

/** Things that went wrong, kept where they can teach something. */
export const INCIDENTS: Incident[] = [
  {
    iso: "2026-12-17",
    date: "17 December 2026",
    commits: ["3d2fd0f"],
    what: "The CRM's lead list was committed to this repository — 118 records, names and phone numbers, in public.",
    found:
      "By decoding what was committed: `base64 -d` then `gunzip` produced JSON with 118 name keys and 106 phone fields. It also showed the committed copy was truncated and could not inflate — the bundle was broken as well as exposed.",
    did: "Removed from the tree, ignored by name, added to the guard, and a rewrite workflow written behind a typed confirmation.",
    open: "The history rewrite itself: until `main` is rewritten and force-pushed, the old blobs are still reachable by anyone who knows the commit.",
  },
  {
    iso: "2026-12-18",
    date: "18 December 2026",
    commits: ["e821c60"],
    what: "The lead list came back under a second name: crm/static/data.js, days after being removed.",
    found:
      "By the guard failing a pull request. The payload step matched a base64 blob assigned to `window.__DATA_PART1__`; the first step, which only looked for `crm/dataN.js`, had never checked a file called `static/data.js`. The same six parts and the same 41,638 characters, packed again.",
    did: "Removed again, and the check rewritten to match the shape: any `data*.js` anywhere under `crm/`, with `data.example.js` the only exception. The rewrite filter now matches by shape too.",
    open: "Both copies are still in history until the rewrite runs; the button now strips both names.",
  },
  {
    iso: "2026-12-15",
    date: "15 December 2026",
    commits: ["914610d"],
    what: "Three links outside the repository were broken and nothing could see it, because the offline audit has no network.",
    found: "By fetching every outside address on a runner: the shop's page was 404 because the route is `/pages/…`, two supplier sites had gone.",
    did: "Routes fixed, one supplier relinked, one recorded as declared down with the date, and a weekly workflow that fails when a new one breaks.",
    open: "Nothing — but the first thing it found was a route the offline audit structurally could not.",
  },
];

/** One line for the top of the page. */
export function boundaryLine(): string {
  const count = (exposure: Exposure) => BOUNDARY.filter((entry) => entry.exposure === exposure).length;
  return `${BOUNDARY.length} kinds of thing · ${count("public")} public · ${count("private")} private · ${count("secret")} secret · ${GUARDS.length} guards, each one a file that exists.`;
}

/** How one column reads: how many kinds of thing belong there, and how many never do. */
export function columnCounts(surface: Surface): { fine: number; care: number; never: number } {
  const counts = { fine: 0, care: 0, never: 0 };
  for (const entry of BOUNDARY) counts[entry.surfaces[surface].verdict] += 1;
  return counts;
}

/** One line about the column that matters most, because it is the one that cannot be undone. */
export function matrixLine(): string {
  const repo = columnCounts("repo");
  return `${BOUNDARY.length} kinds of thing × 4 surfaces: ${repo.never} of them may never touch the repository, ${repo.care} with care, ${repo.fine} because that is what it is for.`;
}

/** A question somebody would actually ask, with the answer taken from the entries. */
export const QUESTIONS: { question: string; answer: string }[] = [
  {
    question: "Is it safe to commit this?",
    answer:
      "If it contains a name, a phone number, an email, an order, a supplier's prices or a key: no. If it is code, a document, or a picture of a public page: yes.",
  },
  {
    question: "It is zipped, or base64, or both. Does that help?",
    answer:
      "No. Base64 is an alphabet and gzip is a convenience; both undo themselves in one command. Only encryption with a key that is not in the repository helps, and then only until the key is in the repository.",
  },
  {
    question: "I deleted it. Is it gone?",
    answer:
      "No. A commit is a promise that the bytes stay where they are. Deleting removes it from the current tree only; `git log -- <path>` still finds it, and github.com still serves it by SHA. That is what the rewrite workflow is for.",
  },
  {
    question: "The repository is private. Does that change anything?",
    answer:
      "It changes who can read it, not whether it is a good idea. Everybody with access still has it, and a private repository becomes public by accident more often than anyone plans.",
  },
];
