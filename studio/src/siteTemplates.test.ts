import { describe, expect, it } from "vitest";
import { PACKS } from "./packs";
import { SITE_TEMPLATES, TEMPLATE_TRADE_LABEL, templateSections, templatesByTrade } from "./siteTemplates";
import { buildAtlas, kindColour } from "./atlas";
import { templatesFromRepos } from "./templatesFromRepos";

/**
 * A template is a promise about a business, so the tests are commercial: every
 * one has pages with jobs, schema on the pages that need it, and the list of what
 * else it needs before it can trade — the part every theme leaves out.
 */
const atlas = buildAtlas();

describe("business templates", () => {
  it("covers several trades, because one template is a theme with a bigger ego", () => {
    expect(SITE_TEMPLATES.length).toBeGreaterThanOrEqual(6);
    expect(templatesByTrade().length).toBeGreaterThanOrEqual(5);
    for (const template of SITE_TEMPLATES) expect(TEMPLATE_TRADE_LABEL[template.trade]).toBeTruthy();
  });

  it("gives every page a job, and never two pages the same address", () => {
    for (const template of SITE_TEMPLATES) {
      const paths = template.pages.map((page) => page.path);
      expect(new Set(paths).size, template.id).toBe(paths.length);
      for (const page of template.pages) {
        expect(page.job.length, `${template.id} ${page.path}`).toBeGreaterThan(12);
        expect(page.title.length).toBeGreaterThan(3);
      }
      expect(template.pages.length, template.id).toBeGreaterThanOrEqual(5);
    }
  });

  it("puts schema on the pages that need it and nowhere else", () => {
    for (const template of SITE_TEMPLATES) {
      const paths = new Set(template.pages.map((page) => page.path));
      for (const entry of template.schema) {
        expect(paths.has(entry.path), `${template.id} ${entry.path}`).toBe(true);
        expect(entry.types.length).toBeGreaterThan(0);
      }
    }
  });

  it("says what else the business needs before it can trade", () => {
    for (const template of SITE_TEMPLATES) {
      expect(template.needs.length, template.id).toBeGreaterThanOrEqual(4);
      expect(template.needs.join(" ")).toMatch(/licen|insur|legal|policy|consent|register|VAT|return/i);
      expect(template.build).toMatch(/^£\d/);
    }
  });

  it("starts from a pack that exists, so the install is not a wish", () => {
    for (const template of SITE_TEMPLATES) {
      expect(PACKS.some((pack) => pack.id === template.pack), `${template.id} → ${template.pack}`).toBe(true);
    }
  });

  it("reads as sections a panel can render", () => {
    const sections = templateSections(SITE_TEMPLATES[0]!);
    expect(sections[0]!.title).toMatch(/^Pages/);
    expect(sections.at(3)!.title).toBe("What else it needs");
    for (const section of sections) expect(section.lines.length).toBeGreaterThan(0);
  });

  it("is in the space with its own colour, because a kind without a colour is invisible", () => {
    const nodes = atlas.nodes.filter((node) => node.kind === "template");
    /* The written templates plus the ones read off the account's repositories:
       both are templates, and both have to be visible in the space. */
    expect(nodes).toHaveLength(SITE_TEMPLATES.length + templatesFromRepos().templates.length);
    expect(kindColour.template).toMatch(/^#[0-9a-f]{6}$/i);
    for (const node of nodes) {
      expect(node.sections?.length, node.id).toBeGreaterThan(0);
      expect(node.parts?.length, node.id).toBeGreaterThan(0);
    }
  });
});

describe("project parts in the space", () => {
  it("gives every project something to open it with", () => {
    for (const node of atlas.nodes.filter((entry) => entry.kind === "project")) {
      expect(node.parts?.length, node.id).toBeGreaterThan(4);
      for (const part of node.parts!) {
        expect(part.label.length).toBeGreaterThan(0);
        expect(part.group.length).toBeGreaterThan(0);
      }
    }
  });

  it("groups the parts rather than listing thirty files flat", () => {
    for (const node of atlas.nodes.filter((entry) => entry.kind === "project")) {
      const groups = new Set(node.parts!.map((part) => part.group));
      expect(groups.size, node.id).toBeGreaterThanOrEqual(3);
      expect(groups.size).toBeLessThan(node.parts!.length);
    }
  });
});
