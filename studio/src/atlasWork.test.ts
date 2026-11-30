import { describe, expect, it } from "vitest";
import { todoBrief } from "./components/AtlasWork";

/** The brief is what leaves this panel, so it is the part worth testing. */
describe("the brief a todo hands to the Agent", () => {
  it("carries the ask, the reason, the area and the size, in that order", () => {
    const brief = todoBrief({
      title: "Write the four legal pages",
      why: "A shop without them cannot lawfully take an email.",
      where: "site",
      effort: "S",
    });
    expect(brief).toContain("Write the four legal pages");
    expect(brief).toContain("cannot lawfully take an email");
    expect(brief).toContain("Area: site");
    expect(brief).toContain("Effort: a day");
    expect(brief.indexOf("Write the four")).toBe(0);
  });

  it("says a month when it is a month, because the estimate is the estimate", () => {
    expect(todoBrief({ title: "t", why: "w", where: "ops", effort: "L" })).toContain("a month or more");
  });
});
