/**
 * Turning a template into pages.
 *
 * The data in `siteTemplates.ts` says what a plumber's site needs; this file
 * writes it out — real HTML, one page per page, with the schema the page carries
 * and a link that works. It exists so the claim "seven templates" can be checked
 * by opening one, and because a template you cannot look at is a spreadsheet.
 *
 * Nothing here is a build system: no CSS pipeline, no bundler, a shared
 * `style.css` and plain files. A business that outgrows it has outgrown the
 * template, which is the point.
 */
import type { SiteTemplate, TemplatePage } from "./siteTemplates";

/** The town the sample copy is written for: someone else's, replaced per install. */
export const SAMPLE_TOWN = "Leeds";

export interface BuiltPage {
  /** Path inside the template folder, e.g. `prices.html`. */
  file: string;
  title: string;
  html: string;
}

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** `/prices` → `prices.html`; `/` → `index.html`. */
export function fileFor(path: string): string {
  const clean = path.replace(/^\/+|\/+$/g, "");
  return clean ? `${clean.replace(/\//g, "-")}.html` : "index.html";
}

/** The sample title, with the town filled in rather than left as `{town}`. */
export function pageTitle(page: TemplatePage, town = SAMPLE_TOWN): string {
  return page.title.replace(/\{town\}/g, town);
}

/** A small, valid, honestly-generic object per schema type. */
function schemaFor(template: SiteTemplate, types: string[], town: string) {
  return types.map((type) => {
    const base: Record<string, unknown> = { "@context": "https://schema.org", "@type": type };
    if (/Business|Service|Store|Organization/i.test(type)) {
      base.name = `${template.name} — ${town}`;
      base.areaServed = town;
      base.description = template.line;
      base.url = `./${fileFor("/")}`;
    }
    if (/FAQPage/i.test(type)) base.mainEntity = [];
    if (/Offer|PriceSpecification/i.test(type)) {
      /* A price in schema is a number and a currency, never a formatted string. */
      base.price = template.build.replace(/[^0-9.]/g, "");
      base.priceCurrency = "GBP";
    }
    if (/Breadcrumb/i.test(type)) base.itemListElement = [];
    return base;
  });
}

/**
 * Where the template pages are served from, for the tags that have to be absolute.
 *
 * A canonical that is relative is not a canonical, and an `og:url` that is
 * relative is ignored — so the generator has to know the origin. It defaults to
 * the Studio's own address and can be overridden with `TEMPLATE_ORIGIN` when the
 * pages are served from somewhere else.
 */
export const TEMPLATE_ORIGIN = "https://studio-connorbdigital.vercel.app";

/** The absolute address of a generated page, with `index.html` folded to the folder. */
export function templateUrl(origin: string, file: string, folder = ""): string {
  const base = origin.replace(/\/+$/, "");
  const prefix = folder ? `/templates/${folder}` : "/templates";
  const clean = file === "index.html" ? "" : `/${file}`;
  return `${base}${prefix}${clean}`;
}

function head(title: string, description: string, schema: unknown[], canonical: string, image = "") {
  /* A share card with no picture is a grey rectangle in every timeline, which is
     the quietest way to lose a click. The picture is the site's own screenshot,
     served from the same origin, and it is absolute because a relative og:image
     is ignored by every crawler. */
  const shot = image ? new URL(image, canonical).href : "";
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<link rel="canonical" href="${escape(canonical)}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${escape(canonical)}">
<meta property="og:site_name" content="The Studio's templates">
${shot ? `<meta property="og:image" content="${escape(shot)}">\n<meta name="twitter:image" content="${escape(shot)}">` : ""}
<meta name="twitter:card" content="${shot ? "summary_large_image" : "summary"}">
<meta name="theme-color" content="#0b0910">
<link rel="stylesheet" href="../style.css">
${schema.map((entry) => `<script type="application/ld+json">${JSON.stringify(entry)}</script>`).join("\n")}
</head>`;
}

function nav(template: SiteTemplate, current: string) {
  const links = template.pages.map((page) => {
    const file = fileFor(page.path);
    const active = file === current ? ' aria-current="page"' : "";
    return `<a href="./${file}"${active}>${escape(pageTitle(page))}</a>`;
  });
  links.push(`<a href="./privacy.html">Privacy</a>`, `<a href="./terms.html">Terms</a>`);
  return `<nav>${links.join("")}</nav>`;
}

function foot(template: SiteTemplate) {
  return `<footer>
<p><strong>${escape(template.name)}</strong> — ${escape(template.line)}</p>
<p class="note">A template from the Studio, built from <code>${escape(template.pack)}</code>, from ${escape(
    template.build
  )}. The copy here is sample copy for ${SAMPLE_TOWN}: a real install replaces every line with the business's own, and the list of what else it needs is in the brief.</p>
</footer>`;
}

/**
 * Every page of one template, ready to write.
 *
 * Two pages come free: privacy and terms, because a template that ships a
 * booking form and no cancellation wording is a template that has done half a
 * job. Their text is drawn from the template's own `needs`, so the legal page
 * and the brief cannot drift apart.
 */
export function buildTemplateSite(template: SiteTemplate, origin: string = TEMPLATE_ORIGIN): BuiltPage[] {
  const town = SAMPLE_TOWN;
  const pages: BuiltPage[] = template.pages.map((page) => {
    const file = fileFor(page.path);
    const types = template.schema.find((entry) => entry.path === page.path)?.types ?? [];
    const isHome = file === "index.html";
    const sections = isHome
      ? [
          `<section><h2>What this page is for</h2><p>${escape(page.job)}.</p></section>`,
          `<section><h2>Before we trade</h2><ul>${template.needs
            .map((need) => `<li>${escape(need)}</li>`)
            .join("")}</ul></section>`,
          `<section><h2>What it plugs into</h2><ul>${template.integrations
            .map((entry) => `<li>${escape(entry)}</li>`)
            .join("")}</ul></section>`,
        ]
      : [
          `<section><h2>${escape(pageTitle(page))}</h2><p>${escape(page.job)}.</p></section>`,
          `<section><h2>The copy this page needs</h2><p>Written for: ${template.keywords
            .map((keyword) => `<em>${escape(keyword.replace(/\{town\}/g, town))}</em>`)
            .join(", ")}.</p></section>`,
        ];

    return {
      file,
      title: pageTitle(page),
      html: `${head(`${pageTitle(page)} — ${template.name}`, page.job, schemaFor(template, types, town), templateUrl(origin, file, template.id), `/shots/template-${template.id}.jpg`)}
<body>
<header>${nav(template, file)}</header>
<main>
<h1>${escape(pageTitle(page))}</h1>
<p class="lede">${escape(template.line)}</p>
${sections.join("\n")}
</main>
${foot(template)}
</body>
</html>
`,
    };
  });

  const needs = template.needs.map((need) => `<li>${escape(need)}</li>`).join("");
  pages.push({
    file: "privacy.html",
    title: "Privacy",
    html: `${head(`Privacy — ${template.name}`, "What is collected, why, and for how long.", [], templateUrl(origin, "privacy.html", template.id), `/shots/template-${template.id}.jpg`)}
<body>
<header>${nav(template, "privacy.html")}</header>
<main>
<h1>Privacy</h1>
<p class="lede">What this site collects, why, and how long it keeps it. Sample wording — a real install names the business, its address and its contact.</p>
<h2>What is collected</h2>
<p>Only what a form asks for. Name, contact, and whatever an enquiry needs to be answered; nothing else, and no analytics beyond a count of visits.</p>
<h2>What this business must settle before it trades</h2>
<ul>
${needs}
</ul>
<h2>Keeping it</h2>
<p>Enquiries for as long as the job is live, then in the accounts for as long as the law says. A request to delete is answered in a month.</p>
</main>
${foot(template)}
</body>
</html>
`,
  });

  pages.push({
    file: "terms.html",
    title: "Terms",
    html: `${head(`Terms — ${template.name}`, "Cancellation, deposits and what happens when plans change.", [], templateUrl(origin, "terms.html", template.id), `/shots/template-${template.id}.jpg`)}
<body>
<header>${nav(template, "terms.html")}</header>
<main>
<h1>Terms</h1>
<p class="lede">Cancellation, deposits, and the parts of this trade that are not optional. Sample wording — every line here is one the business has to own.</p>
<h2>Booking and deposit</h2>
<p>A date is held when the deposit is paid, and the deposit is taken off the final price. Nothing is held by an enquiry alone.</p>
<h2>Cancellation</h2>
<p>Cancel with more than the notice period and the deposit moves to another date or comes back; inside it, the deposit covers the work already done. The notice period is stated on the page that takes the booking, not only in these terms.</p>
<h2>What else this business needs before it trades</h2>
<ul>
${needs}
</ul>
</main>
${foot(template)}
</body>
</html>
`,
  });

  return pages;
}

/** The page listing the templates: an index you can actually visit. */
export function buildTemplateIndex(templates: SiteTemplate[], origin: string = TEMPLATE_ORIGIN): BuiltPage {
  const cards = templates
    .map(
      (template) => `<article>
<h2><a href="./${template.id}/index.html">${escape(template.name)}</a></h2>
<p>${escape(template.line)}</p>
<p class="note">${escape(template.forWho)} · ${template.pages.length} pages · from ${escape(template.build)}</p>
</article>`
    )
    .join("\n");

  return {
    file: "index.html",
    title: "Business templates",
    html: `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Business templates</title>
<meta name="description" content="Seven businesses, each with the pages it needs and the list a theme never gives you.">
<link rel="canonical" href="${escape(templateUrl(origin, "index.html"))}">
<meta property="og:title" content="Business templates">
<meta property="og:description" content="Seven businesses, each with the pages it needs and the list a theme never gives you.">
<meta property="og:type" content="website">
<meta property="og:url" content="${escape(templateUrl(origin, "index.html"))}">
<meta name="twitter:card" content="summary">
<link rel="stylesheet" href="./style.css">
</head>
<body>
<header><a href="./index.html" aria-current="page">Templates</a></header>
<main>
<h1>Seven businesses</h1>
<p class="lede">Each one is a business, not a theme: the pages it needs, the schema on them, what it plugs into, and what else it needs before it can trade.</p>
${cards}
</main>
<footer><p class="note">Built from <code>siteTemplates.ts</code> by <code>npm run pages:templates</code>. Open any one — they are real pages.</p></footer>
</body>
</html>
`,
  };
}

/** The one stylesheet all of them share. */
export const TEMPLATE_STYLE = `:root { color-scheme: dark; --ink: #f6f2fb; --dim: #a99cc0; --accent: #7dd3fc; --bg: #0b0910; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 16px/1.6 Manrope, system-ui, sans-serif; }
header { display: flex; gap: 1rem; flex-wrap: wrap; padding: 1rem 1.25rem; border-bottom: 1px solid #ffffff14; position: sticky; top: 0; background: #0b0910f2; }
header a, nav a { color: var(--dim); text-decoration: none; font-size: .9rem; }
nav { display: flex; gap: 1rem; flex-wrap: wrap; }
nav a[aria-current="page"], header a[aria-current="page"] { color: var(--accent); }
main { max-width: 46rem; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
h1 { font-size: clamp(1.9rem, 4vw, 2.9rem); line-height: 1.1; margin: 0 0 .6rem; letter-spacing: -.02em; }
h2 { font-size: 1.15rem; margin: 2.2rem 0 .5rem; }
.lede { font-size: 1.1rem; color: var(--dim); margin-top: 0; }
ul { padding-left: 1.1rem; }
li { margin: .3rem 0; }
article { border-top: 1px solid #ffffff14; padding: 1.2rem 0; }
a { color: var(--accent); }
code { font-family: "IBM Plex Mono", ui-monospace, monospace; font-size: .85em; color: var(--dim); }
footer { border-top: 1px solid #ffffff14; padding: 2rem 1.25rem 3rem; max-width: 46rem; margin: 0 auto; }
.note { color: var(--dim); font-size: .85rem; }
`;
