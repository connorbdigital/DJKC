# The CRM

The Wigan Leads & Client Calling CRM: `index.html`, `style.css`, the two loaders
(`shim.b64.js`, `app.b64.js`) and the data it shows.

## Why the data is not here

`data1.js … data6.js` are the lead list — 118 records, names and phone numbers of
people and businesses we actually ring. They were committed once, in `3d2fd0f`,
into a public repository. They are not committed again.

The files are gzipped and split six ways, which is an inconvenience for a reader and
not a protection: `gunzip` undoes it in one line. Compression is not encryption and
never was.

Where they belong instead: a private store — Vercel KV, the private
`wigan-leads-crm` repository, or an encrypted file opened by the page with a
passphrase. Whichever it is, the deploy injects the six files into `dist/` and the
repository never learns their contents.

## The shape the page expects

`index.html` loads `data1.js` … `data6.js`, then `shim.b64.js` (which concatenates
`window.__DATA_PART1__ … __DATA_PART6__` and inflates them), then `app.b64.js`. A
build without the data files still serves, and shows an empty CRM — which is the
honest failure: no data, rather than somebody else's.

`data.example.js` shows the shape without the contents.
