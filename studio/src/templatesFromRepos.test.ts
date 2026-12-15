import { describe, expect, it } from "vitest";
import facts from "./repoTemplates.json";
import { repoTemplateLine, repoTemplatesAsMarkdown, sectionWord, templatesFromRepos } from "./templatesFromRepos";

const result = templatesFromRepos();

describe("templates read off the account's own repositories", () => {
  it("makes one template per readable repository, and names the rest", () => {
    const repos = Object.keys((facts as { sites: Record<string, unknown> }).sites);
    expect(result.templates.length + result.unreadable.length).toBe(repos.length);
    expect(result.unreadable).toEqual(["nw-locksmiths", "True-North"]);
  });

  it("keeps the repository name, so the template can be traced back", () => {
    for (const template of result.templates) {
      expect(template.repo.length).toBeGreaterThan(1);
      expect(template.name.length).toBeGreaterThanOrEqual(2);
      expect(template.id).toBe(`from-${template.repo.toLowerCase()}`);
      expect(Object.keys((facts as { sites: Record<string, unknown> }).sites)).toContain(template.repo);
    }
  });

  it("quotes the sections its author actually built", () => {
    for (const template of result.templates) {
      expect(template.sections.length).toBeGreaterThan(0);
      /* The words are the component names, lowercased and spaced — not a rewrite. */
      for (const section of template.sections) expect(section).toBe(section.toLowerCase());
    }
    const locksmith = result.templates.find((template) => template.repo === "Emergency-Locksmiths")!;
    expect(locksmith.sections).toContain("pricing");
    expect(locksmith.sections).toContain("faq");
    expect(locksmith.phone).toBe("0151 678 0124");
  });

  it("derives the pages from the sections, and every page says why it exists", () => {
    for (const template of result.templates) {
      expect(template.pages.some((page) => page.path === "/")).toBe(true);
      expect(new Set(template.pages.map((page) => page.path)).size).toBe(template.pages.length);
      for (const page of template.pages) expect(page.because.length).toBeGreaterThan(20);
    }
    /* A site with a calculator gets a quote page; one without does not. */
    expect(result.templates.find((template) => template.repo === "wigan-grab-hire")!.pages.some((page) => page.path === "/quote")).toBe(true);
    expect(result.templates.find((template) => template.repo === "A2")!.pages.some((page) => page.path === "/quote")).toBe(false);
  });

  it("says what each site cares about, from the sections that give it away", () => {
    const grab = result.templates.find((template) => template.repo === "wigan-grab-hire")!;
    expect(grab.cares.join(" ")).toMatch(/price it themselves/i);
    const locksmith = result.templates.find((template) => template.repo === "Emergency-Locksmiths")!;
    expect(locksmith.cares.join(" ")).toMatch(/phone is the first screen/i);
  });

  it("still lists what a template cannot give a business", () => {
    for (const template of result.templates) expect(template.needs.length).toBeGreaterThanOrEqual(3);
  });

  it("reads a section name as English", () => {
    expect(sectionWord("PricingSection")).toBe("pricing");
    expect(sectionWord("GrabVsSkipCalculator")).toBe("grab vs skip calculator");
    expect(sectionWord("FAQSection")).toBe("faq");
    expect(sectionWord("SocialProofBar")).toBe("social proof");
  });

  it("counts what it read", () => {
    const line = repoTemplateLine(result);
    expect(line).toContain("5 templates");
    expect(line).toContain("2 unreadable");
    expect(line).toContain("True-North");
  });

  it("writes the templates down with their repository names", () => {
    const md = repoTemplatesAsMarkdown(result);
    for (const template of result.templates) expect(md).toContain(template.repo);
    expect(md).toContain("## Unreadable");
    expect(md).toContain("0151 678 0124");
  });
});
