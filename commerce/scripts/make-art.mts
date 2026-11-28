/**
 * npm run art
 *
 * Renders the placeholder art to PNG, once, and commits the result. Three
 * reasons it is a script and not part of the build:
 *
 *  - The output only changes when the catalogue or the design changes, so
 *    re-rendering it on every deploy is work nobody asked for.
 *  - Rasterising text depends on which fonts the machine has. Committing the
 *    PNGs means the shop looks identical whether it is built here, on a laptop
 *    with a different font set, or on a build machine with none.
 *  - The build stays dependency-light: `npm run site` copies files, it does not
 *    need a native renderer to make a catalogue.
 *
 * Run it after adding or renaming a product, then commit `catalogue/art/`.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { importCsv } from "../src/importProducts";
import { BRAND } from "../catalogue/site";
import { iconSvg, ogSvg, placeholderSvg } from "../catalogue/artwork";

const ART = path.resolve("catalogue/art");
const CSV = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve("catalogue/products.csv");

const png = (svg: string, width: number): Buffer => {
  const renderer = new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    font: { loadSystemFonts: true, defaultFontFamily: "Georgia" },
    background: "rgba(0,0,0,0)",
  });
  return renderer.render().asPng();
};

const main = async (): Promise<void> => {
  const csv = await readFile(CSV, "utf8");
  const imported = importCsv(csv, { currency: "GBP", defaultBrand: BRAND.name });
  if (imported.products.length === 0) throw new Error(`no products in ${CSV}`);

  await mkdir(ART, { recursive: true });
  let bytes = 0;
  const write = async (file: string, buffer: Buffer) => {
    await writeFile(path.join(ART, file), buffer);
    bytes += buffer.length;
  };

  for (const product of imported.products) {
    const buffer = png(placeholderSvg(product.title, product.slug), 600);
    await write(`${product.slug}.png`, buffer);
    console.log(`  ${product.slug}.png  ${(buffer.length / 1024).toFixed(1)}kB`);
  }

  /* Social cards are 1200x630 everywhere that matters: Twitter wants 1.91:1,
     Facebook takes it, and both refuse SVG outright. */
  const og = png(ogSvg(BRAND.name, BRAND.tagline), 1200);
  await write("og.png", og);

  /* Home-screen icons. iOS ignores SVG and ignores `sizes: any`, so these are
     raster and exact: 180 for the touch icon, 192 and 512 for the manifest. */
  for (const [file, size] of [
    ["icon-180.png", 180],
    ["icon-192.png", 192],
    ["icon-512.png", 512],
  ] as const) {
    await write(file, png(iconSvg(BRAND.name), size));
  }

  console.log(`\nart           ${imported.products.length + 4} files, ${(bytes / 1024).toFixed(0)}kB, in catalogue/art/`);
  console.log("              commit them: the build copies these, it does not render them.");
};

await main();
