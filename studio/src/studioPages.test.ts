import { describe, expect, it } from "vitest";
import { CAPABILITIES } from "./features";
import { SITE_TEMPLATES } from "./siteTemplates";
import { STUDIO_PAGES, pageAddress, pagesByGroup } from "./studioPages";
import { buildTemplateSite } from "./templateSites";

/**
 * This district promises that everything in it exists. The tests hold that
 * promise to the two things that actually write pages: the process writer and the
 * template writer.
 */
describe("the pages district", () => {
  it("has one page per process, at the address the writer uses", () => {
    /* Pages in /process/ that are not a process belong to the library notes and
       the tree; the rule here is only that every capability has its own page. */
    const processPages = STUDIO_PAGES.filter((page) =>
      CAPABILITIES.some((capability) => page.url === `/process/${capability.id}.html`)
    );
    expect(processPages).toHaveLength(CAPABILITIES.length);
    for (const capability of CAPABILITIES) {
      expect(processPages.some((page) => page.url === `/process/${capability.id}.html`), capability.id).toBe(true);
    }
  });

  it("has every template demo, because the build writes every one", () => {
    for (const template of SITE_TEMPLATES) {
      const page = STUDIO_PAGES.find((entry) => entry.url === `/templates/${template.id}/`);
      expect(page, template.id).toBeTruthy();
      expect(page!.line.length).toBeGreaterThan(20);
    }
    /* And the pages those demos claim to have are really written. */
    const written = buildTemplateSite(SITE_TEMPLATES[0]!).map((page) => page.file);
    expect(written).toContain("index.html");
  });

  it("never lists the same page twice, and never lists a page without a line", () => {
    const urls = STUDIO_PAGES.map((page) => page.url);
    expect(new Set(urls).size).toBe(urls.length);
    const ids = STUDIO_PAGES.map((page) => page.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const page of STUDIO_PAGES) {
      expect(page.label.length, page.id).toBeGreaterThan(3);
      expect(page.line.length, page.id).toBeGreaterThan(20);
    }
  });

  it("offers the library as a page and as plain text, because a tree is not a place", () => {
    expect(STUDIO_PAGES.some((page) => page.url === "/process/index.html")).toBe(true);
    expect(STUDIO_PAGES.some((page) => page.url === "/process/index.txt")).toBe(true);
  });

  it("groups them the way the panel prints them", () => {
    const groups = pagesByGroup();
    expect(groups.length).toBeGreaterThanOrEqual(2);
    expect(groups.reduce((total, group) => total + group.pages.length, 0)).toBe(STUDIO_PAGES.length);
    expect(groups[0]!.group).toBe("A page per process");
  });

  it("offers a plain address for a reader to copy", () => {
    expect(pageAddress("templates/")).toBe("/templates/");
    expect(pageAddress("/process/store-core.html")).toBe("/process/store-core.html");
  });
});
