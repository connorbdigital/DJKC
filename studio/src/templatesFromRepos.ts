/**
 * Templates taken from the other repositories on the account.
 *
 * The eight templates in `siteTemplates.ts` were written from the trades the Studio
 * is aimed at. These are different in kind: each one is *read off a site that
 * already exists* in the account — the sections its author actually built, in the
 * order they appear in its source, the services its data file lists, the phone
 * number it publishes. So installing one is not starting from a guess about a
 * locksmith; it is starting from the locksmith site that is already written.
 *
 * The facts are checked in as `repoTemplates.json`, read once by
 * `scripts/read-repo-templates.mts` and dated, because a build cannot call GitHub.
 * Nothing here invents a section: if a repository has no components to read, it is
 * listed as unreadable rather than filled in.
 */
/* The attribute is for plain Node: the deployed functions load this module
   outside Vite, and Node refuses a JSON module that does not declare itself. */
import facts from "./repoTemplates.json" with { type: "json" };

export interface RepoTemplate {
  /** `from-<repo>`, so it cannot collide with the eight written templates. */
  id: string;
  /** The repository it came from — the whole point of the template. */
  repo: string;
  name: string;
  /** What the site is, in one line, from its own title. */
  line: string;
  /** The sections its author built, as they were built. */
  sections: string[];
  /** The pages a site of this shape needs, derived from those sections. */
  pages: { path: string; title: string; because: string }[];
  /** Services the data file names, where there is a data file. */
  services: string[];
  /** The number the site publishes, if it publishes one. */
  phone: string | null;
  /** What a section name tells you the builder cared about. */
  cares: string[];
  /** What the build has that the template still needs before it can trade. */
  needs: string[];
}

interface SiteFacts {
  repo: string;
  title: string;
  sections: string[];
  dataFile: string | null;
  services: string[];
  phone: string;
}

/** Section names, read as English: `PricingSection` is "pricing". */
export function sectionWord(section: string): string {
  return section
    .replace(/(Section|And|Grid|Map|Modal|Bar|Showcase|Breakdown)$/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b(Faq|Cta|Qa)\b/g, (word) => word.toUpperCase())
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** The section a page exists because of, if any. */
const PAGE_FROM: { match: RegExp; path: string; title: string; because: string }[] = [
  { match: /pricing/i, path: "/prices", title: "Prices", because: "The site has a pricing section, so the price is a page rather than a paragraph." },
  { match: /calculator/i, path: "/quote", title: "Get a quote", because: "A calculator is a quote in disguise: give it a page of its own and the answer can be linked to." },
  { match: /faq/i, path: "/questions", title: "Questions", because: "The site answers questions already; a page with the questions as headings is what an answer engine can lift." },
  { match: /coverage|areas/i, path: "/areas", title: "Where we work", because: "A coverage map needs a page listing the places by name, or a search engine has nothing to match." },
  { match: /booking|quote/i, path: "/book", title: "Book", because: "The site takes bookings in a modal; a page means the booking survives a slow phone." },
  { match: /testimonial|socialproof/i, path: "/reviews", title: "Reviews", because: "Social proof exists on the page, and reviews are the thing a buyer checks before calling." },
  { match: /service|product|aggregate/i, path: "/services", title: "Services", because: "The services are the business; each one deserves a heading a person can find." },
  { match: /hero/i, path: "/", title: "Home", because: "Every site has a front page; this is the one its author built first." },
];

const CARES: { match: RegExp; care: string }[] = [
  { match: /calculator/i, care: "The buyer should be able to price it themselves before speaking to anyone." },
  { match: /sticky|actionbar|mobile/i, care: "The phone is the first screen: the call button follows the thumb." },
  { match: /faq/i, care: "The objections are answered on the page, not held back for the phone call." },
  { match: /coverage/i, care: "Distance is a question, so the map is a section rather than a footnote." },
  { match: /emergency/i, care: "Speed is the product, so the emergency line is above everything else." },
  { match: /audit|reality|benefit/i, care: "It explains the risk before it sells the fix." },
  { match: /testimonial|socialproof/i, care: "It shows other people's words rather than its own." },
  { match: /pricing/i, care: "It puts a number on the page." },
];

const NEEDS = [
  "A real business name and company number in the footer — the sites this is taken from carry a trading name and a phone number, and a distance seller needs more than that.",
  "Prices with a unit: a call-out, an hour, a load. The pricing section has numbers; the page needs what they are for.",
  "An address the business can be written to, and one it can be complained to.",
  "Photography you have the rights to use, replacing whatever the source repository shipped.",
];

/** Build one template per readable repository, and say which ones could not be read. */
export function templatesFromRepos(data = facts): { templates: RepoTemplate[]; unreadable: string[] } {
  const templates: RepoTemplate[] = [];
  const unreadable: string[] = [];

  for (const [repo, site] of Object.entries((data as { sites: Record<string, SiteFacts> }).sites)) {
    if (!site.sections.length) {
      /* nw-locksmiths and True North are static HTML with no components to read.
         Saying so is better than inventing a recipe for them. */
      unreadable.push(repo);
      continue;
    }
    const pages: RepoTemplate["pages"] = [];
    for (const entry of PAGE_FROM) {
      if (!site.sections.some((section) => entry.match.test(section))) continue;
      if (pages.some((page) => page.path === entry.path)) continue;
      pages.push({ path: entry.path, title: entry.title, because: entry.because });
    }
    /* A site with no front page in its components still needs one. */
    if (!pages.some((page) => page.path === "/")) {
      pages.unshift({ path: "/", title: "Home", because: "Every site has a front page; this one's hero section is where it starts." });
    }
    const cares = CARES.filter((entry) => site.sections.some((section) => entry.match.test(section))).map((entry) => entry.care);
    templates.push({
      id: `from-${repo.toLowerCase()}`,
      repo,
      name: repo.replace(/-/g, " "),
      line: site.title || `${repo} — read from the repository`,
      sections: site.sections.map(sectionWord),
      pages,
      services: site.services,
      phone: site.phone || null,
      cares: cares.length ? cares : ["It exists, which is more than a mood board."],
      needs: NEEDS,
    });
  }

  return { templates, unreadable };
}

/** The line under the templates: how many were read, and how many could not be. */
export function repoTemplateLine(result = templatesFromRepos()): string {
  return `${result.templates.length} templates read off the account's own sites${result.unreadable.length ? `, ${result.unreadable.length} unreadable (${result.unreadable.join(", ")})` : ""}.`;
}

/** The templates as markdown, with their sections quoted rather than paraphrased. */
export function repoTemplatesAsMarkdown(result = templatesFromRepos()): string {
  const lines = [
    "# Templates taken from the other repositories",
    "",
    `Read on ${(facts as { read: string }).read} from ${(facts as { source: string }).source}. ${repoTemplateLine(result)}`,
    "",
    "Each template is the section list of a site that already exists on the account, with the pages those",
    "sections imply. Nothing is invented: where a repository had no components to read, it is named as",
    "unreadable rather than filled in.",
    "",
  ];
  for (const template of result.templates) {
    lines.push(`## ${template.name}`, "", `Repository: \`${template.repo}\`. ${template.line}`, "");
    lines.push(`- Sections: ${template.sections.map((section) => `\`${section}\``).join(", ")}`);
    if (template.services.length) lines.push(`- Services in its data file: ${template.services.slice(0, 8).join("; ")}`);
    if (template.phone) lines.push(`- Number it publishes: ${template.phone}`);
    lines.push("", "| page | why |", "| --- | --- |");
    for (const page of template.pages) lines.push(`| ${page.title} (\`${page.path}\`) | ${page.because} |`);
    lines.push("", "What the source site cares about:", "");
    for (const care of template.cares) lines.push(`- ${care}`);
    lines.push("", "Still needed before it can trade:", "");
    for (const need of template.needs) lines.push(`- ${need}`);
    lines.push("");
  }
  if (result.unreadable.length) {
    lines.push("## Unreadable", "", `${result.unreadable.join(", ")} — static HTML with no components to read, or an empty repository. Listed rather than guessed at.`, "");
  }
  return lines.join("\n");
}
