import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Rules that are cheap to check and expensive to break, enforced over the source
 * rather than remembered in review. See docs/RULES.md.
 */
function componentFiles(dir = "src/components"): { path: string; source: string }[] {
  return readdirSync(dir)
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => ({ path: join(dir, file), source: readFileSync(join(dir, file), "utf8") }));
}

describe("the rules", () => {
  it("keeps money out of the components: prices come from data", () => {
    /* A literal price in a component is a price that will not change when the
       price changes. The wedding card quoted £1,100 by hand while the tier said
       the same number for a different reason. */
    const offenders = componentFiles()
      .filter(({ source }) => /£\s?\d/.test(source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "")))
      .map(({ path }) => path);
    expect(offenders).toEqual([]);
  });

  it("gives every image an alt, a width and a height", () => {
    for (const { path, source } of componentFiles()) {
      for (const tag of source.matchAll(/<img[\s\S]*?\/>/g)) {
        const markup = tag[0];
        expect(markup, `${path}: alt`).toMatch(/\balt=/);
        expect(markup, `${path}: width`).toMatch(/\bwidth=/);
        expect(markup, `${path}: height`).toMatch(/\bheight=/);
      }
    }
  });

  it("never inlines a photograph into the document", () => {
    /* The single-file build inlines the script and the stylesheet; it must not
       inline the pictures, or they cannot be cached, indexed or resized. */
    const config = readFileSync("vite.config.ts", "utf8");
    expect(config).toMatch(/assetsInlineLimit:\s*0/);
  });
});
