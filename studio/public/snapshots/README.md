# Saved copies of the three real sites

Written by `npm run snapshots` (and the **Snapshots** workflow, which is the only
place with the network access to do it), read by the AEO & GEO tab and by
`npm run answers`.

Why they are committed: a reading you can only do on a deployment is a reading
nobody can review. Here, a snapshot arrives in a pull request, the diff says what
changed on the site, and the analysis that follows works with the network
unplugged.

- `manifest.json` — when they were taken, and which page is in which file.
- `<site>/<page>.html` — the pages that decide the answers, one file each.

A page that is missing is a page the site refused to give (a 403, a bot wall, a
login) — it is left out rather than written as an empty file, because an empty
file reads as "this page says nothing", which is a different and more serious
claim.
