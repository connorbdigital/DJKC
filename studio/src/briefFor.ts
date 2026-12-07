/**
 * A brief written for one project, out of what that project actually holds.
 *
 * The Studio had one brief: the sitebuildup.co.uk audit, which is the right
 * brief for exactly one project. Sending it to another one asks an agent to fix
 * prices and phone numbers that project has never heard of. What the Anything
 * API does give is an inventory — every part's name — and that is enough to
 * write a brief that knows which parts exist, which shelves are empty, and what
 * "done" would have to prove.
 *
 * It is written for an agent, not a reader: no preamble, an order, and
 * acceptance checks it can run against its own files. Everything in it is
 * either a name read from the project or a rule this Studio holds — nothing is
 * asserted about the project that the inventory does not show. Where something
 * is unknown, the brief says so and asks for the answer to be found in the
 * project, not invented.
 */
import { BRIEF_MAX } from "./anythingAudit";
import { categoriseApp, categoryOrder } from "./anythingCategories";
import type { Category } from "./types";
import { categoryInfo } from "./features";

export interface ProjectFacts {
  name: string;
  modules: string[];
  url?: string;
  platform?: string;
}

export interface ProjectBrief {
  prompt: string;
  /** The shelves the project has nothing on, by the library's own names. */
  gaps: Category[];
  /** How many of its parts are named in the prompt (the rest are counted). */
  named: number;
  /** One line for the summary above the box. */
  headline: string;
}

export type BriefResult = { ok: true; brief: ProjectBrief } | { ok: false; reason: string };

/** Room for the prose around the list of parts. */
const PROSE_ROOM = 1_800;
/** A part name longer than this is cut: 400-character names are not names. */
const PART_MAX = 60;

const clean = (name: string) => name.trim().replace(/\s+/g, " ").slice(0, PART_MAX);

/**
 * The brief for one project, or the reason there is not one.
 *
 * A project with no parts has nothing to work inside, and a brief that asks an
 * agent to "improve" an empty project is how a rebuild gets invented. Refusing
 * is the honest answer, and the reason says which button on anything.com fixes
 * it.
 */
export function briefForProject(facts: ProjectFacts, max: number = BRIEF_MAX): BriefResult {
  const parts = facts.modules.map(clean).filter(Boolean);
  if (!parts.length) {
    return {
      ok: false,
      reason: "That project has no parts yet, so there is nothing to work inside. Anything's own builder is where a first screen comes from.",
    };
  }

  const reading = categoriseApp(parts);
  const gaps = categoryOrder.filter((id) => (reading.counts[id] ?? 0) === 0);
  const name = clean(facts.name) || "this project";

  /* As many names as fit, oldest first, and an honest count of the rest. */
  const budget = Math.max(0, max - PROSE_ROOM);
  const listed: string[] = [];
  let used = 0;
  for (const part of parts) {
    const line = `- ${part}\n`;
    if (used + line.length > budget) break;
    listed.push(line);
    used += line.length;
  }
  const more = parts.length - listed.length;

  const gapLine = gaps.length
    ? `The library's shelves it has nothing on: ${gaps.map((id) => categoryInfo(id)?.label ?? id).join(", ")}. Add something to one of those only where a visitor of this project would look for it, and say in your reply which part you added and why.`
    : "It already has something on every shelf in the library. Do not add a section to tick a box: deepen what is there.";

  const prompt = [
    `You are working inside the existing Anything project "${name}"${facts.url ? `, published at ${facts.url}` : ", not published yet"}, on the ${facts.platform ?? "web"}.`,
    `It has ${parts.length} part${parts.length === 1 ? "" : "s"}. These are their names, read from the project's own inventory:`,
    listed.join(""),
    ...(more > 0 ? [`(and ${more} more not listed here)`] : []),
    "",
    `Do not rebuild the project, do not rename a part, and do not delete one: ${listed.length} of them are named above and every one must still exist when you finish. Work in this order and do not skip ahead.`,
    "",
    "1. ONE HEAD PER PART. Each part gets one title that says what it is, in under 60 characters, and exactly one h1. No two parts share a title. If two parts say the same thing, merge their copy into the better-named one and leave the other as a redirect or remove it from the navigation — never leave two pages making the same claim.",
    "",
    "2. ONE SOURCE FOR EVERY REPEATED FACT. Prices, phone number, email, address, opening hours and any policy that appears twice go in a single config module, and every part renders from it. A number typed into two places is a number that will disagree with itself.",
    "",
    "3. THE WORDS ON THE PAGE ARE THE PRODUCT. Replace every placeholder string ([Your Address], lorem ipsum, 'Coming soon', sample testimonials, initials-only team members) with either the real thing from the project's config or nothing. An honest empty state beats an invented one.",
    "",
    `4. WHAT IS MISSING. ${gapLine}`,
    "",
    "5. DO NOT invent a client, a review, a team member, a metric or a date; add a second font or colour system; or add a chat widget that answers from nowhere. If a fact is needed and the project does not hold it, leave the space and say so in your reply.",
    "",
    "6. ACCEPTANCE BEFORE YOU STOP. Every part named above still exists with its name. No part has two h1s. Grepping the source for '[Your', 'lorem', 'yourcompany' and 'Coming soon' returns nothing. Any price or phone number appears in exactly one module. Each part has a title of its own. The project still builds, and the published URL still serves every part that was there before you started.",
  ].join("\n");

  const brief: ProjectBrief = {
    prompt: prompt.slice(0, max),
    gaps,
    named: listed.length,
    headline: `${parts.length} part${parts.length === 1 ? "" : "s"} read from the project${gaps.length ? `, nothing yet on ${gaps.length} shelf${gaps.length === 1 ? "" : "s"}` : ", a part on every shelf"}`,
  };
  return { ok: true, brief };
}
