/**
 * Write the Aosom answers to a file somebody can send.
 *
 * The Supplier tab holds the email as data. This puts the same thing where an
 * inbox can use it: the questions with the answer to send, the four conditions,
 * the checklist, the channels, and the reply — one Markdown file, regenerated so
 * the document and the tab can never drift.
 *
 *   docs/SUPPLIER-AOSOM.md
 *
 * Run it alone with `npm run supplier`; the build runs it too.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { readinessOf, replyDraft, supplierAsMarkdown } from "../src/supplier.ts";
import { buildStateAsMarkdown, projectStates, whereLine } from "../src/buildState.ts";
import { paymentsAsMarkdown, paymentLine } from "../src/paymentOptions.ts";
import { studioAtlasAsMarkdown, studioAtlasLine } from "../src/studioAtlas.ts";
import { chalkboard, chalkboardAsMarkdown } from "../src/atlasBoard.ts";
import { carAsMarkdown } from "../src/car.ts";
import { blueprintAsMarkdown, blueprintSheet } from "../src/blueprint.ts";
import { atlasMenu, menuAsMarkdown, studioEverything } from "../src/everything.ts";
import { spaceAsMarkdown } from "../src/atlasStructure.ts";
import { buildAtlas } from "../src/atlas.ts";
import { tourAsMarkdown } from "../src/studioTour.ts";
import { repoTemplateLine, repoTemplatesAsMarkdown } from "../src/templatesFromRepos.ts";
import { flightAsMarkdown } from "../src/flight.ts";
import { indexAsMarkdown, indexLine } from "../src/siteIndex.ts";
import { studioPartsAsMarkdown, studioPartsLine } from "../src/studioParts.ts";
import { buildAtlas as blueprintAtlas } from "../src/atlas.ts";
import { TODOS } from "../src/resources.ts";

const root = new URL("..", import.meta.url).pathname;
const docs = join(root, "..", "docs");
mkdirSync(docs, { recursive: true });

const markdown = [
  supplierAsMarkdown(),
  "",
  "---",
  "",
  "## The reply, as sent",
  "",
  "```text",
  replyDraft(),
  "```",
  "",
  readinessOf().line,
  "",
].join("\n");

writeFileSync(join(docs, "SUPPLIER-AOSOM.md"), markdown);

/* The other two documents the Studio already has a tab for. Written here, in the
   same run, so a document and a tab cannot disagree about the same eight options
   or the same six stages. */
writeFileSync(join(docs, "WHERE-EACH-IS.md"), `${buildStateAsMarkdown()}\n`);
writeFileSync(join(docs, "PAYMENTS-SITEBUILDUP.md"), `${paymentsAsMarkdown()}\n`);
writeFileSync(join(docs, "STUDIO-ATLAS.md"), `${studioAtlasAsMarkdown()}\n`);
/* Every part of the Studio, by category: the same list the Atlas draws as suns. */
writeFileSync(join(docs, "STUDIO-PARTS.md"), `${studioPartsAsMarkdown()}\n`);
/* The space itself: what the Atlas draws, in the order it draws it — the forms, the
   paths and each project's room. Generated from the same grammar the engine uses. */
writeFileSync(join(docs, "THE-SPACE.md"), `${spaceAsMarkdown(buildAtlas())}\n`);

/* The board as it stands in the room, held-back counts included: the same layout
   the engine paints, written down so a board with eleven notes held back is a
   documented decision rather than a thing somebody noticed. */
const board = chalkboard(TODOS);
writeFileSync(join(docs, "CHALKBOARD-3D.md"), `${chalkboardAsMarkdown(board)}\n`);
/* The car's credit, written by the build so the licence cannot drift from the file. */
writeFileSync(join(docs, "CAR.md"), carAsMarkdown());
/* The blueprint, as the table a person can read rather than the sheet they can fly. */
const sheet = blueprintSheet(blueprintAtlas());
writeFileSync(join(docs, "BLUEPRINT.md"), blueprintAsMarkdown(sheet));
/* The two menus as text: everything in the Atlas, everything in the Studio, with
   the destination written beside each entry so the list is usable without a browser. */
const menuAtlas = blueprintAtlas();
writeFileSync(join(docs, "MENU-ATLAS.md"), `${menuAsMarkdown(atlasMenu(menuAtlas), "Everything in the Atlas")}\n`);
writeFileSync(join(docs, "MENU-STUDIO.md"), `${menuAsMarkdown(studioEverything(menuAtlas), "Everything in the Studio")}\n`);
/* The walk, written down: the route through the rooms, in order. */
writeFileSync(join(docs, "STUDIO-WALK.md"), tourAsMarkdown());
/* The templates read off the account's own repositories, with the sections quoted. */
writeFileSync(join(docs, "TEMPLATES-FROM-REPOS.md"), repoTemplatesAsMarkdown());
/* The flying controls, so the axes are written down as well as drawn. */
writeFileSync(join(docs, "FLIGHT.md"), flightAsMarkdown());
/* The index: the one page that links to every part, and explains the Atlas and the
   Studio in words a newcomer can use. Same data as the Index tab. */
writeFileSync(join(docs, "INDEX.md"), `${indexAsMarkdown()}\n`);

console.log(`docs/INDEX.md — ${indexLine()}`);
console.log(`docs/SUPPLIER-AOSOM.md — ${markdown.split("\n").length} lines, ${readinessOf().line.toLowerCase()}`);
console.log(`docs/WHERE-EACH-IS.md — ${whereLine()}`);
console.log(`docs/PAYMENTS-SITEBUILDUP.md — ${paymentLine()}`);
console.log(`docs/STUDIO-ATLAS.md — ${studioAtlasLine()}`);
console.log(`docs/STUDIO-PARTS.md — ${studioPartsLine()}`);
console.log(`docs/CHALKBOARD-3D.md — ${board.line}`);
console.log(`  ${projectStates().length} properties placed, ${projectStates().reduce((total, state) => total + state.needs.length, 0)} next actions`);
