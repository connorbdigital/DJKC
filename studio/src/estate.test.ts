import { describe, expect, it } from "vitest";
import { STUDIO_ORIGIN, atlasJson, factsOf, llmsFullText, llmsText } from "./estate";
import { buildAtlas } from "./atlas";
import { STUDIO_PAGES } from "./studioPages";
import { SITE_TEMPLATES } from "./siteTemplates";
import { SITE_PACKS } from "./sitePacks";
import { TODOS } from "./resources";

/**
 * The estate files are the space for machines, so the rule is simple: they may not
 * say anything the space does not say, and they may not leave anything out.
 */
describe("the estate, published", () => {
  const atlas = buildAtlas();
  const facts = factsOf(atlas);

  it("counts what is really there, not what somebody remembered", () => {
    expect(facts.nodes).toBe(atlas.nodes.length);
    expect(facts.edges).toBe(atlas.edges.length);
    expect(facts.pages).toBe(STUDIO_PAGES.length);
    expect(facts.templates).toBe(SITE_TEMPLATES.length);
    expect(facts.packs).toBe(atlas.nodes.filter((node) => node.kind === "pack").length);
    expect(facts.todos).toBe(TODOS.length);
    expect(Object.values(facts.byKind).reduce((total, value) => total + value, 0)).toBe(facts.nodes);
  });

  it("lists every page, every template and every site in atlas.json", () => {
    const json = atlasJson(atlas);
    expect(json.pages).toHaveLength(STUDIO_PAGES.length);
    expect(json.templates).toHaveLength(SITE_TEMPLATES.length);
    expect(json.sites).toHaveLength(SITE_PACKS.length);
    expect(json.districts).toHaveLength(atlas.districts.length);
    for (const district of json.districts) expect(district.holds).toBeGreaterThan(0);
    for (const template of json.templates) expect(template.needs.length).toBeGreaterThan(3);
    for (const site of json.sites) expect(site.findings.length).toBeGreaterThan(0);
  });

  it("writes an llms.txt a reader can act on: the name, the pages, the data", () => {
    const text = llmsText(atlas);
    expect(text.startsWith("# ")).toBe(true);
    expect(text).toContain("atlas.json");
    for (const page of STUDIO_PAGES.filter((entry) => !entry.url.endsWith(".txt"))) {
      expect(text, page.url).toContain(page.url);
    }
    for (const template of SITE_TEMPLATES) expect(text).toContain(`/templates/${template.id}/`);
    /* No secrets and no placeholders: a file an agent reads must not leak a key. */
    expect(text).not.toMatch(/sk_live|ANTHROPIC|token=/i);
  });

  it("expands every page in llms-full.txt", () => {
    const full = llmsFullText(atlas);
    for (const page of STUDIO_PAGES) expect(full, page.url).toContain(page.url);
    expect(full.length).toBeGreaterThan(llmsText(atlas).length);
  });

  it("knows its own address, from one place", () => {
    expect(STUDIO_ORIGIN.startsWith("https://")).toBe(true);
    expect(STUDIO_ORIGIN.endsWith("/")).toBe(false);
  });
});
