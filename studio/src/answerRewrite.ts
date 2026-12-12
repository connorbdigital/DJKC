/**
 * The opening paragraph, rewritten from the page's own facts.
 *
 * Flagging "your first paragraph is 210 words and starts with Welcome to" is a
 * score. The thing a person can use is the replacement, and the honest way to
 * produce one without a model call is to **rearrange what is already there**: the
 * page's title as the subject, the question it answers, and the facts it already
 * states — a price with its currency, a duration, a place, a date.
 *
 * Two rules, and they are the whole point:
 *
 * 1. **Nothing is invented.** A number, a place or a date appears here only if it
 *    was found on the page. Where something is needed and missing, it is written
 *    as a square-bracket placeholder, because a placeholder that looks like a
 *    placeholder is one somebody replaces, and an invented price is a lie with a
 *    currency symbol on it.
 * 2. **It is a draft, not a publish button.** The result says so, and it names
 *    what it used and what it could not find.
 */
import type { AnswerReport, Fact } from "./aeoGeo";

export interface RewrittenOpening {
  /** The paragraph, with [brackets] where the page has nothing to say. */
  paragraph: string;
  words: number;
  /** The facts it actually used, so a person can check each one. */
  used: Fact[];
  /** What it needed and could not find: the page's real gaps, in order. */
  missing: string[];
  /** One line for the panel. */
  note: string;
}

const sentence = (text: string): string => {
  const clean = text.trim().replace(/\s+/g, " ");
  if (!clean) return "";
  const ended = /[.!?]$/.test(clean) ? clean : `${clean}.`;
  return ended.charAt(0).toUpperCase() + ended.slice(1);
};

/** The subject of the sentence: the page's title, minus a trailing brand claim. */
export function subjectOf(title: string): string {
  const first = title.split(/\s[—–|·]\s|\s-\s/)[0] ?? title;
  return first.trim().replace(/[.!?]$/, "");
}

/**
 * A first paragraph, 40–90 words, built only from what the page already says.
 *
 * The shape is the one an answer engine lifts: who or what this is, then the one
 * fact somebody came for (the price, the duration, the place), then the date or
 * the way to act on it. Anything the page does not state is a bracket.
 */
export function rewriteOpening(report: AnswerReport): RewrittenOpening {
  const subject = subjectOf(report.title) || "[the business]";
  const definition = report.passages
    .map((passage) => passage.text)
    .find((text) => /\b(is|are|means|offers|provides|specialises|specializes)\b/i.test(text) && text.split(/\s+/).length <= 45);
  const prices = report.facts.filter((fact) => fact.kind === "price").slice(0, 2);
  const measures = report.facts.filter((fact) => fact.kind === "measure").slice(0, 1);
  const dates = report.facts.filter((fact) => fact.kind === "date").slice(0, 1);
  const places = report.facts.filter((fact) => fact.kind === "address").slice(0, 1);
  const contacts = report.facts.filter((fact) => fact.kind === "phone" || fact.kind === "email").slice(0, 1);
  const question = report.questions[0]?.text ?? null;

  const parts: string[] = [];
  const used: Fact[] = [];
  const missing: string[] = [];

  parts.push(definition ? sentence(definition) : `${subject} is [what it is, in one sentence — a trade, a place, the thing it sells].`);
  if (!definition) missing.push("a definition: what this is, in one sentence");

  if (prices.length) {
    used.push(...prices);
    parts.push(sentence(`${prices.map((fact) => fact.value).join(" to ")}${measures.length ? ` for ${measures[0]!.value}` : ""}`));
    if (measures.length) used.push(measures[0]!);
  } else {
    parts.push("[the price, with its currency and what it buys]");
    missing.push("a price with a currency");
  }

  if (places.length) {
    used.push(...places);
    parts.push(sentence(`We are at ${places[0]!.value}`));
  }
  if (dates.length) {
    used.push(...dates);
    parts.push(sentence(`The next date with space is ${dates[0]!.value}`));
  }
  if (contacts.length) {
    used.push(...contacts);
    parts.push(sentence(`Call or email ${contacts[0]!.value} to check a date`));
  } else {
    missing.push("a phone number or email in the text");
  }
  if (question && words(parts.join(" ")) < 45) {
    parts.push(sentence(`${question.replace(/\?$/, "")}: [the answer, in one sentence]`));
    missing.push(`an answer to “${question}”`);
  }

  const paragraph = parts.filter(Boolean).join(" ");
  const count = words(paragraph);
  const note =
    `${count} words. Every number, place and date here is on the page already; every [bracket] is something it does not say. ` +
    `This is a draft with the gaps marked, not a paragraph to paste over them.`;

  return { paragraph, words: count, used, missing, note };
}

const words = (text: string): number => (text.trim() ? text.trim().split(/\s+/).length : 0);

/** The draft as the Markdown a Copy button writes, with its reasoning attached. */
export function rewriteAsMarkdown(rewritten: RewrittenOpening, source: string): string {
  return [
    `## A first paragraph for ${source}`,
    "",
    rewritten.paragraph,
    "",
    `_${rewritten.note}_`,
    "",
    rewritten.used.length ? `**Facts used**: ${rewritten.used.map((fact) => `${fact.kind} ${fact.value}`).join(", ")}` : "**Facts used**: none — the page states none.",
    "",
    rewritten.missing.length ? `**Still to write**: ${rewritten.missing.join("; ")}.` : "**Still to write**: nothing; the page states everything this needs.",
  ].join("\n");
}
