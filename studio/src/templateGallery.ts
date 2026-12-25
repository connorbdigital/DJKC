/**
 * The seven business templates, as cards you can look at.
 *
 * `siteTemplates.ts` holds what a template *is*; this holds how it is shown — the
 * picture, the address of the demo, and the totals that let one line at the top of
 * a page be true. Keeping the two apart matters: the template record is what the
 * build reads to generate the demo, and the card is what a person reads to decide
 * whether to start from it. If they disagreed, the page would be selling something
 * other than what the build makes.
 *
 * The pictures are ours: `scripts/shoot-homepages.mts` takes them in a real browser
 * and `public/shots/template-<id>.jpg` is committed. A card with no picture says so
 * rather than asking somebody else's server for a render — a template page whose
 * thumbnails depend on a third party is a page that breaks quietly.
 */

import { SITE_TEMPLATES, TEMPLATE_TRADE_LABEL, type SiteTemplate, type TemplateTrade } from "./siteTemplates";

/** The shots manifest, written by the screenshot job. Absent is a state, not an error. */
let manifest: Record<string, { file?: string; takenAt?: string }> = {};
try {
  const files = import.meta.glob("./generated/shots.json", { eager: true, import: "default" }) as Record<
    string,
    Record<string, { file?: string; takenAt?: string }>
  >;
  manifest = files["./generated/shots.json"] ?? {};
} catch {
  manifest = {};
}

/** Our own picture of a template's demo, if one was taken. */
export function templateShot(id: string): { file: string; takenAt: string } | null {
  const entry = manifest[`template-${id}`];
  return entry && typeof entry.file === "string"
    ? { file: entry.file, takenAt: entry.takenAt ?? "" }
    : null;
}

export interface TemplateCard {
  /** `template-<id>`, the same id the Atlas uses for the star. */
  id: string;
  template: SiteTemplate;
  tradeLabel: string;
  /** The generated demo, which the build writes from this same record. */
  demo: string;
  /** Our picture of that demo, or null when none has been taken. */
  shot: { file: string; takenAt: string } | null;
  /** The page count without having to read `template.pages` at every call site. */
  pageCount: number;
  /** How many of those pages carry schema. */
  schemaPages: number;
}

export const TEMPLATE_CARDS: TemplateCard[] = SITE_TEMPLATES.map((template) => ({
  id: `template-${template.id}`,
  template,
  tradeLabel: TEMPLATE_TRADE_LABEL[template.trade],
  demo: `/templates/${template.id}/`,
  shot: templateShot(template.id),
  pageCount: template.pages.length,
  schemaPages: template.schema.filter((entry) => entry.types.length > 0).length,
}));

export interface TemplateTotals {
  templates: number;
  pages: number;
  schemaPages: number;
  schemaTypes: number;
  integrations: number;
  needs: number;
}

export function templateTotals(cards: TemplateCard[] = TEMPLATE_CARDS): TemplateTotals {
  return {
    templates: cards.length,
    pages: cards.reduce((total, card) => total + card.pageCount, 0),
    schemaPages: cards.reduce((total, card) => total + card.schemaPages, 0),
    schemaTypes: new Set(cards.flatMap((card) => card.template.schema.flatMap((entry) => entry.types))).size,
    integrations: new Set(cards.flatMap((card) => card.template.integrations)).size,
    needs: cards.reduce((total, card) => total + card.template.needs.length, 0),
  };
}

/** One line for the top of the page, counted rather than claimed. */
export function templateGalleryLine(cards: TemplateCard[] = TEMPLATE_CARDS): string {
  const totals = templateTotals(cards);
  return `${totals.templates} templates · ${totals.pages} pages between them, ${totals.schemaPages} carrying schema · ${totals.integrations} integrations named · ${totals.needs} things a business still needs before it can trade.`;
}

/** The trades that actually have a template, with how many each has. */
export function tradesWithTemplates(cards: TemplateCard[] = TEMPLATE_CARDS): {
  trade: TemplateTrade;
  label: string;
  count: number;
}[] {
  const order: TemplateTrade[] = [];
  for (const card of cards) if (!order.includes(card.template.trade)) order.push(card.template.trade);
  return order.map((trade) => ({
    trade,
    label: TEMPLATE_TRADE_LABEL[trade],
    count: cards.filter((card) => card.template.trade === trade).length,
  }));
}

export interface TemplatePageRow {
  templateId: string;
  templateName: string;
  path: string;
  title: string;
  job: string;
  demo: string;
}

/** Every page every template ships, in one list — the answer to "how many pages?" */
export function allTemplatePages(cards: TemplateCard[] = TEMPLATE_CARDS): TemplatePageRow[] {
  return cards.flatMap((card) =>
    card.template.pages.map((page) => ({
      templateId: card.template.id,
      templateName: card.template.name,
      path: page.path,
      title: page.title,
      job: page.job,
      demo: card.demo,
    }))
  );
}

/** What all seven have in common, for the section that says what a template is. */
export const TEMPLATE_COMMON = [
  "A home page, a price or services page, and privacy and terms written from what the business actually does.",
  "Schema on the pages that need it — LocalBusiness, Service or Product — generated from the same record as the page.",
  "The trades a build cannot invent: the number, the postcodes, the capacity, the deposit.",
];
