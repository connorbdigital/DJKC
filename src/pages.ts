/**
 * Every page on the site, in one list.
 *
 * The audit's finding was blunt: nineteen pages exist and the header is a logo and
 * four social icons, so most of them are reachable only by scrolling or by Google.
 * The cause was not laziness — it was that the list of pages lived twice: once in
 * the generator that writes them, and once, five anchor links deep, in the navbar.
 *
 * This is the third and only list. The generator writes a page per entry, the
 * navbar offers one, the footer links one, and a test fails if the two ever
 * disagree. A page cannot exist and be unreachable, because there is nothing to
 * disagree with.
 */
import { EVENT_HUB, EVENT_TYPES } from "./eventTypes.ts";

export type PageGroup = "book" | "money" | "the-act" | "occasions" | "legal";

export interface SitePage {
  /** The URL, relative and with its extension: `/prices.html`. */
  href: string;
  /** What the link says. */
  label: string;
  group: PageGroup;
  /** Where it sits in the menu; lower first. */
  order: number;
  /** Not in the header menu, but still linked — from the footer. */
  footerOnly?: boolean;
}

/** The pages the generator writes beyond the registry: the home page and the hub. */
export const OCCASION_PAGES: SitePage[] = EVENT_TYPES.map((entry, index) => ({
  href: `/${entry.id}.html`,
  label: entry.nav,
  group: "occasions",
  order: index,
}));

export const PAGES: SitePage[] = [
  { href: "/book.html", label: "Book", group: "book", order: 0 },
  { href: "/prices.html", label: "Prices", group: "money", order: 0 },
  { href: "/how-much-does-a-dj-cost.html", label: "What a DJ costs", group: "money", order: 1 },
  { href: "/dj-hire-manchester.html", label: "DJ hire", group: "the-act", order: 0 },
  { href: "/wedding-dj.html", label: "Weddings", group: "the-act", order: 1 },
  { href: "/shows.html", label: "Live dates", group: "the-act", order: 2 },
  { href: "/coverage.html", label: "Where KC plays", group: "the-act", order: 3 },
  { href: "/about.html", label: "About", group: "the-act", order: 4 },
  { href: "/faq.html", label: "Questions", group: "the-act", order: 5 },
  { href: `/${EVENT_HUB.id}.html`, label: EVENT_HUB.nav, group: "occasions", order: -1 },
  ...OCCASION_PAGES,
  { href: "/terms.html", label: "Terms", group: "legal", order: 0, footerOnly: true },
  { href: "/privacy.html", label: "Privacy", group: "legal", order: 1, footerOnly: true },
];

/** The header menu: everything worth a link, in the order a buyer needs it. */
export const MENU_PAGES: SitePage[] = PAGES.filter((page) => !page.footerOnly).sort(
  (a, b) => groupRank(a.group) - groupRank(b.group) || a.order - b.order
);

/** The footer: the legal pages, which belong at the bottom and nowhere else. */
export const FOOTER_PAGES: SitePage[] = PAGES.filter((page) => page.footerOnly);

/** The occasion pages on their own, for the sub-menu. */
export const OCCASION_MENU: SitePage[] = OCCASION_PAGES;

function groupRank(group: PageGroup): number {
  return { book: 0, money: 1, "the-act": 2, occasions: 3, legal: 4 }[group];
}

/** `prices.html` → `Prices`, for a page that is not in the registry (a guard). */
export function labelFor(href: string): string {
  return PAGES.find((page) => page.href === href)?.label ?? href.replace(/^\/|\.html$/g, "");
}
