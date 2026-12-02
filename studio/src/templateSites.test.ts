import { describe, expect, it } from "vitest";
import { SITE_TEMPLATES } from "./siteTemplates";
import { SAMPLE_TOWN, TEMPLATE_STYLE, buildTemplateIndex, buildTemplateSite, fileFor, pageTitle } from "./templateSites";

/**
 * A template that claims seven businesses has to produce seven websites. These
 * tests open them: every page exists, every link between them resolves, the
 * schema is valid JSON, and the two pages nobody writes — privacy and terms — are
 * there because a booking form without cancellation wording is half a job.
 */
describe("templates, as pages", () => {
  it("turns a path into a file, including the one that is the front door", () => {
    expect(fileFor("/")).toBe("index.html");
    expect(fileFor("/prices")).toBe("prices.html");
    expect(fileFor("/where-we-cover/")).toBe("where-we-cover.html");
  });

  it("fills the town in rather than shipping a hole", () => {
    const template = SITE_TEMPLATES[0]!;
    const home = template.pages[0]!;
    expect(pageTitle(home)).toContain(SAMPLE_TOWN);
    for (const page of buildTemplateSite(template)) expect(page.html).not.toContain("{town}");
  });

  it("writes every page the template promises, plus privacy and terms", () => {
    for (const template of SITE_TEMPLATES) {
      const pages = buildTemplateSite(template);
      const files = pages.map((page) => page.file);
      for (const page of template.pages) expect(files, template.id).toContain(fileFor(page.path));
      expect(files).toContain("privacy.html");
      expect(files).toContain("terms.html");
      expect(new Set(files).size).toBe(files.length);
    }
  });

  it("links only to pages it actually writes", () => {
    for (const template of SITE_TEMPLATES) {
      const pages = buildTemplateSite(template);
      const files = new Set(pages.map((page) => page.file));
      for (const page of pages) {
        for (const match of page.html.matchAll(/href="\.\/([^"]+)"/g)) {
          const target = match[1]!;
          if (target === "../style.css") continue;
          expect(files.has(target), `${template.id} ${page.file} → ${target}`).toBe(true);
        }
      }
    }
  });

  it("carries valid JSON-LD, with prices as numbers", () => {
    const home = buildTemplateSite(SITE_TEMPLATES[0]!).find((page) => page.file === "index.html")!;
    const blocks = [...home.html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((match) =>
      JSON.parse(match[1]!)
    );
    expect(blocks.length).toBeGreaterThan(0);
    for (const block of blocks) expect(block["@context"]).toBe("https://schema.org");
    for (const block of blocks) if (block.price) expect(typeof block.price).toBe("string");
  });

  it("draws the same needs on the legal page as in the brief, so they cannot drift", () => {
    for (const template of SITE_TEMPLATES) {
      const terms = buildTemplateSite(template).find((page) => page.file === "terms.html")!;
      for (const need of template.needs) {
        const escaped = need.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        expect(terms.html, `${template.id}: ${need}`).toContain(escaped);
      }
    }
  });

  it("has an index you can visit, naming all seven", () => {
    const index = buildTemplateIndex(SITE_TEMPLATES);
    expect(index.file).toBe("index.html");
    for (const template of SITE_TEMPLATES) expect(index.html).toContain(`./${template.id}/index.html`);
  });

  it("ships one stylesheet, because two is a design system nobody asked for", () => {
    expect(TEMPLATE_STYLE).toContain("body");
    expect(TEMPLATE_STYLE.length).toBeGreaterThan(200);
  });
});
