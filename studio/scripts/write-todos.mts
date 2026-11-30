import { writeFileSync } from "node:fs";
import path from "node:path";
import { todoMarkdown } from "../src/resources";

/**
 * Writes `docs/TODO.md` from the Studio's own todo data. Run: `npm run todos`.
 *
 * The Shelf tab, the Atlas's shelf district and this file read the same array, so
 * a task added in the Studio appears on the page and a task ticked off here was
 * never really a separate list. Two lists of the same work drift within a week.
 */
const root = path.join(import.meta.dirname ?? path.dirname(new URL(import.meta.url).pathname), "..", "..");
const target = path.join(root, "docs", "TODO.md");
writeFileSync(target, todoMarkdown(), "utf8");
console.log(`wrote ${path.relative(process.cwd(), target)}`);
