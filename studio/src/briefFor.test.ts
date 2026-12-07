import { describe, expect, it } from "vitest";
import { BRIEF_MAX } from "./anythingAudit";
import { briefForProject } from "./briefFor";

const facts = (modules: string[], overrides: { name?: string; url?: string } = {}) => ({
  name: overrides.name ?? "sitebuildup",
  modules,
  ...(overrides.url ? { url: overrides.url } : {}),
});

describe("a brief for one project, not for everybody", () => {
  it("names the parts the project actually has", () => {
    const result = briefForProject(facts(["Home", "Booking", "Prices"]));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    for (const part of ["Home", "Booking", "Prices"]) expect(result.brief.prompt).toContain(`- ${part}`);
    expect(result.brief.named).toBe(3);
    expect(result.brief.prompt).toContain('"sitebuildup"');
  });

  it("says which shelves are empty, and does not pretend one is missing when it is not", () => {
    const result = briefForProject(facts(["Home", "Booking form", "Shop", "Checkout", "Blog"]));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.brief.gaps.length).toBeGreaterThan(0);
    expect(result.brief.gaps).not.toContain("bookings");
    expect(result.brief.gaps).not.toContain("store");
    expect(result.brief.prompt).toContain("has nothing on");
  });

  it("says so when every shelf is covered, rather than asking for a box to be ticked", () => {
    const parts = [
      "Booking",
      "Appointments",
      "Calendar",
      "Team rota",
      "Pricing",
      "Blog",
      "Product page",
      "Checkout",
      "Theme",
      "Footer",
      "Search",
      "Login",
      "About",
    ];
    const result = briefForProject(facts(parts));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.brief.gaps).toEqual([]);
    expect(result.brief.prompt).toContain("Do not add a section to tick a box");
  });

  it("refuses an empty project instead of inventing one", () => {
    const result = briefForProject(facts([]));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toContain("no parts");
    expect(result.reason).toContain("Anything");
  });

  it("keeps the prompt inside the bridge's ceiling whatever the project's size", () => {
    const many = Array.from({ length: 400 }, (_, index) => `A very long part name number ${index} with padding`);
    const result = briefForProject(facts(many));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.brief.prompt.length).toBeLessThanOrEqual(BRIEF_MAX);
    expect(result.brief.named).toBeLessThan(many.length);
    expect(result.brief.prompt).toMatch(/and \d+ more not listed here/);
    /* The instruction to keep every part means the count has to be true. */
    expect(result.brief.prompt).toContain("It has 400 parts");
  });

  it("cuts a 400-character name down to a name", () => {
    const result = briefForProject(facts(["x".repeat(400)]));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.brief.prompt).not.toContain("x".repeat(61));
  });

  it("says where it is published, or that it is not", () => {
    const published = briefForProject(facts(["Home"], { url: "https://kaysie.sitebuildup.co.uk" }));
    expect(published.ok && published.brief.prompt).toContain("https://kaysie.sitebuildup.co.uk");
    const unpublished = briefForProject(facts(["Home"]));
    expect(unpublished.ok && unpublished.brief.prompt).toContain("not published yet");
  });

  it("keeps the rules that make it safe to send", () => {
    const result = briefForProject(facts(["Home"]));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    for (const rule of ["Do not rebuild the project", "DO NOT invent", "ACCEPTANCE BEFORE YOU STOP", "one h1"]) {
      expect(result.brief.prompt).toContain(rule);
    }
    /* It never claims to know what is inside a part, because the API does not say. */
    expect(result.brief.prompt).not.toContain("the code currently");
  });
});
