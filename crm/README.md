# The CRM

The Wigan Leads & Client Calling CRM: `index.html`, `style.css`, the two loaders
(`shim.b64.js`, `app.b64.js`) and the data it shows.

## Why the data is not here

The lead list — 118 records, names and phone numbers of people and businesses we
actually ring — lives in one file at deploy time. It has been committed to this
public repository **twice**: once as `crm/data1.js … data6.js` in `3d2fd0f`, and
again, after being removed, as `crm/static/data.js` in `e821c60`. Both are gone from
the tree, and the guard now matches the shape rather than the six names.

The files are gzipped and split six ways, which is an inconvenience for a reader and
not a protection: `gunzip` undoes it in one line. Compression is not encryption and
never was.

Where it belongs instead: a private store — Vercel KV, the private
`wigan-leads-crm` repository, or an encrypted file opened by the page with a
passphrase. Whichever it is, the deploy writes `static/data.js` into `dist/` at
build time and the repository never learns its contents.

## The shape the page expects

`index.html` loads `static/data.js` — one file holding `window.__DATA_PART1__ …
__DATA_PART6__` — then `static/shim.b64.js`, which concatenates the six parts and
inflates them, then `static/app.b64.js`. A
build without the data files still serves, and shows an empty CRM — which is the
honest failure: no data, rather than somebody else's.

`data.example.js` shows the shape without the contents.
