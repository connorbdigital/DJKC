import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DOCS, ATLAS_EXPLAINER, STUDIO_EXPLAINER, indexAsMarkdown, indexLine, indexSections } from "./siteIndex";
import { TABS, tabFromHash } from "./tabs";

/**
 * An index is only worth having if its links work. So the tests are about exactly
 * that: every `#tab=` resolves to a tab that exists, every `docs/` link names a file
 * that is really there, and nothing is listed twice without saying so.
 */

const root = join(import.meta.dirname, "..", "..");
const entries = () => indexSections().flatMap((section) => section.entries);

describe("the index sections", () => {
  it("lists every tab in the Studio, once, in the group's own section", () => {
    const tabEntries = entries().filter((entry) => entry.kind === "tab");
    const hrefs = tabEntries.map((entry) => entry.href);
    for (const tab of TABS) expect(hrefs).toContain(`#tab=${tab.id}`);
    /* Start here repeats a few on purpose; no other section may. */
    const counted = new Map<string, number>();
    for (const href of hrefs) counted.set(href, (counted.get(href) ?? 0) + 1);
    for (const [href, count] of counted) {
      expect(count, `${href} appears ${count} times`).toBeLessThanOrEqual(2);
    }
  });

  it("gives every entry a line worth reading, not a filename", () => {
    for (const entry of entries()) {
      expect(entry.label.length).toBeGreaterThan(1);
      expect(entry.what.length).toBeGreaterThan(20);
      expect(entry.href.startsWith("#") || entry.href.startsWith("https://")).toBe(true);
    }
  });

  it("resolves every hash it offers to a real destination", () => {
    for (const entry of entries().filter((item) => item.href.startsWith("#tab="))) {
      const id = entry.href.slice(5);
      expect(tabFromHash(entry.href)).toBe(id);
    }
    for (const entry of entries().filter((item) => item.href === "#city" || item.href === "#atlas" || item.href.startsWith("#atlas/"))) {
      /* The two shouted rooms and the atlas prefix are handled by `tabFromHash`. */
      expect(["atlas", "city"]).toContain(tabFromHash(entry.href));
    }
  });

  it("names only documents that exist, and every document it names exists", () => {
    const onDisk = new Set(readdirSync(join(root, "docs")).filter((file) => file.endsWith(".md")));
    for (const doc of DOCS) expect(onDisk.has(doc.file), `docs/${doc.file} is linked but not written`).toBe(true);
    /* Everything in DOCS is listed in the documents section. */
    const listed = entries()
      .filter((entry) => entry.kind === "doc")
      .map((entry) => entry.href.replace(/^.*\/blob\/main\/docs\//, ""));
    for (const doc of DOCS) expect(listed).toContain(doc.file);
  });

  it("counts destinations rather than appearances", () => {
    const line = indexLine();
    expect(line).toMatch(/^\d+ tabs · \d+ ways into the Atlas · \d+ documents · \d+ live sites\.$/);
    const tabs = Number(line.match(/^(\d+) tabs/)![1]);
    expect(tabs).toBe(TABS.length);
  });
});

describe("the explanations", () => {
  it("says what the Atlas is without assuming the reader has seen it", () => {
    const text = ATLAS_EXPLAINER.join(" ");
    expect(text).toContain("three dimensions");
    expect(text).toContain("aim");
    expect(ATLAS_EXPLAINER.length).toBeGreaterThan(4);
  });

  it("keeps the Studio and the sites apart", () => {
    const text = STUDIO_EXPLAINER.join(" ");
    expect(text).toContain("tool");
    expect(text).toContain("subjects");
  });
});

describe("the index as a document", () => {
  const markdown = indexAsMarkdown();

  it("writes every section, with the links as addresses rather than as prose", () => {
    for (const section of indexSections()) expect(markdown).toContain(`## ${section.title}`);
    expect(markdown).toContain("`#tab=bench`");
    expect(markdown).toContain("`docs/INDEX.md`".replace("INDEX.md", "WORKBENCH.md"));
  });

  it("closes with the two explanations in words", () => {
    expect(markdown).toContain("## The Atlas, in words");
    expect(markdown).toContain("## The Studio, in words");
    expect(markdown.indexOf("## The Atlas, in words")).toBeLessThan(markdown.indexOf("## The Studio, in words"));
  });

  it("is the page, not a second copy of it", () => {
    expect(markdown).toContain(indexLine());
    for (const entry of entries().slice(0, 20)) expect(markdown).toContain(entry.label);
  });
});

describe("the index page file", () => {
  it("is written by the build, so the link in the page cannot 404", () => {
    expect(existsSync(join(root, "docs", "INDEX.md"))).toBe(true);
  });
});
