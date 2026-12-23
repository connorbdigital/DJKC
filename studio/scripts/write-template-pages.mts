/**
 * Writes the seven template sites into `public/templates/`.
 *
 * They are generated, not committed: the data is the source, and a page in the
 * repo that nobody can regenerate is a page that drifts. Run by `npm run build`.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_TEMPLATES } from "../src/siteTemplates";
import { TEMPLATE_ORIGIN, TEMPLATE_STYLE, buildTemplateIndex, buildTemplateSite } from "../src/templateSites";

/* The canonical and og:url tags have to be absolute, so the origin is a fact the
   build has to be told. It defaults to the Studio's own address. */
const origin = process.env.TEMPLATE_ORIGIN || TEMPLATE_ORIGIN;

/* Written twice on purpose. `public/` is the source vite copies; `dist/` is what
   is actually served, and the build writes these pages *after* vite has run — so
   a run that wrote only `public/` would serve the previous build's templates while
   the sweep read them. One page, two places, same bytes. */
const roots = [join(process.cwd(), "public", "templates"), join(process.cwd(), "dist", "templates")];
let written = 0;
for (const root of roots) {
  await mkdir(root, { recursive: true });
  await writeFile(join(root, "style.css"), TEMPLATE_STYLE, "utf8");
  const index = buildTemplateIndex(SITE_TEMPLATES, origin);
  await writeFile(join(root, index.file), index.html, "utf8");
  written = 1;
  for (const template of SITE_TEMPLATES) {
    const folder = join(root, template.id);
    await mkdir(folder, { recursive: true });
    for (const page of buildTemplateSite(template, origin)) {
      await writeFile(join(folder, page.file), page.html, "utf8");
      written += 1;
    }
  }
}

console.log(`template pages written: ${written} → public/templates/${SITE_TEMPLATES.length} sites`);
