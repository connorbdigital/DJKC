/**
 * Site search matching, shared by the search route.
 *
 * The rules are the shop's, learned the same way: a search box that only
 * understands exact words fails the person who typed the word slightly wrong
 * or the word the site does not use ("shop" for "e-commerce"). So matching is
 * forgiving about typos and knows a short list of synonyms, and strict in one
 * way that matters: every word the visitor typed must land somewhere, in the
 * title or the description, before the item is offered.
 */

export interface SearchItem {
  title: string;
  description: string;
  href: string;
  type: string;
}

const SYNONYM_GROUPS: string[][] = [
  ["web", "website", "site", "webpage"],
  ["shop", "store", "ecommerce", "commerce"],
  ["app", "application", "mobile", "ios", "android"],
  ["price", "pricing", "cost", "quote", "fee", "fees"],
  ["book", "booking", "consultation", "call", "appointment"],
  ["seo", "search", "visibility", "google", "ranking", "rank"],
  ["blog", "article", "articles", "news", "guide", "guides"],
  ["work", "portfolio", "examples", "projects", "project", "case"],
  ["contact", "email", "phone", "talk", "speak"],
  ["ai", "automation", "automate", "chatbot"],
  ["design", "designer", "designing"],
  ["build", "built", "building", "develop", "development"],
];

const SYNONYM_MAP = new Map<string, Set<string>>();
for (const group of SYNONYM_GROUPS) {
  const set = new Set(group);
  for (const word of group) SYNONYM_MAP.set(word, set);
}

const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "for", "of", "to", "in", "on", "with",
  "our", "your", "we", "you", "from", "by", "at", "is", "are",
  "service", "services",
]);

/** A light stem: "websites" and "website" are one word to a searcher. */
function stem(word: string): string {
  if (word.length > 3 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 3 && word.endsWith("es")) return word.slice(0, -2);
  if (word.length > 2 && word.endsWith("s")) return word.slice(0, -1);
  return word;
}

function wordsOf(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1);
}

/**
 * Edit distance with transposition costing one ("webiste" is one slip from
 * "website", and most typos are exactly that).
 */
function editDistance(a: string, b: string): number {
  let prevPrev: number[] | null = null;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const curr = [i];
    for (let j = 1; j <= b.length; j += 1) {
      let best = Math.min(
        prev[j]! + 1,
        curr[j - 1]! + 1,
        prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      if (
        prevPrev !== null &&
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        best = Math.min(best, prevPrev[j - 2]! + 1);
      }
      curr[j] = best;
    }
    prevPrev = prev;
    prev = curr;
  }
  return prev[b.length]!;
}

function tokenMatches(token: string, word: string): boolean {
  if (word === token || stem(word) === stem(token)) return true;
  const alternatives = SYNONYM_MAP.get(token) ?? SYNONYM_MAP.get(stem(token));
  if (alternatives?.has(word)) return true;
  if (token.length >= 3 && word.startsWith(token)) return true;
  /* Short words are exact or synonym only: "app" forgiving "apps" is stem's
     job, and forgiving "web" towards "wed" would answer the wrong question. */
  const allowed = token.length >= 8 ? 2 : token.length >= 5 ? 1 : 0;
  if (!allowed) return false;
  return (
    editDistance(token, word) <= allowed ||
    editDistance(token, stem(word)) <= allowed
  );
}

function scoreTokens(
  tokens: string[],
  titleWords: string[],
  descriptionWords: string[],
): number {
  let score = 0;
  for (const token of tokens) {
    if (titleWords.includes(token)) score += 4;
    else if (titleWords.some((word) => tokenMatches(token, word))) score += 3;
    else if (descriptionWords.includes(token)) score += 2;
    else if (descriptionWords.some((word) => tokenMatches(token, word)))
      score += 1;
    else return -1;
  }
  return score;
}

/**
 * Ranked matches for a query: every word must land (title beats description,
 * exact beats forgiven), best first.
 */
export function searchItems(
  items: SearchItem[],
  query: string,
  limit = 8,
): SearchItem[] {
  const tokens = wordsOf(query).filter((word) => !STOP_WORDS.has(word));
  if (tokens.length === 0) return [];
  const scored: { item: SearchItem; score: number }[] = [];
  for (const item of items) {
    const score = scoreTokens(
      tokens,
      wordsOf(item.title),
      wordsOf(item.description),
    );
    if (score >= 0) scored.push({ item, score });
  }
  scored.sort((x, y) => y.score - x.score);
  return scored.slice(0, limit).map((entry) => entry.item);
}
