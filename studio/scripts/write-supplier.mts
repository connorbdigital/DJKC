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
console.log(`docs/SUPPLIER-AOSOM.md — ${markdown.split("\n").length} lines, ${readinessOf().line.toLowerCase()}`);
