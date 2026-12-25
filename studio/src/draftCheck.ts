/**
 * "May I commit this?" — asked of a string, answered here.
 *
 * The data room can tell you the rule; what it could not do is read the thing you
 * are about to paste into a commit. This module does that, offline, with no network
 * and nothing stored: given a filename, a line, or a blob, it says what it looks
 * like and which guard would stop it.
 *
 * The honesty constraint runs the other way from a scanner. A scanner that cries
 * wolf gets ignored, so every rule here has two halves that have to both be true:
 *
 *   - the **shape** (a phone number, a base64 blob, a key prefix), and
 *   - the **evidence** that it is not a coincidence (a UK number that is not a date,
 *     a blob long enough that no prose produces it, a prefix that is a credential
 *     prefix and not a word).
 *
 * `draftCheck.test.ts` holds both directions: it must catch the thing that actually
 * leaked, and it must stay quiet about a CSS file, a commit sha, a price and a
 * paragraph of English.
 */

export type Severity = "refuse" | "look";

export interface DraftFinding {
  /** What it looks like. */
  what: string;
  /** How sure the check is: `refuse` is a rule, `look` is a question. */
  severity: Severity;
  /** The evidence, in the words of the thing that matched. */
  because: string;
  /** Which guard would catch it, by the id used in `GUARDS`. */
  guard?: string;
  /** What to do instead. */
  instead: string;
}

export interface DraftVerdict {
  verdict: "refuse" | "look" | "clean";
  findings: DraftFinding[];
  /** What was read, so the answer can be echoed back honestly. */
  read: { characters: number; lines: number; longestLine: number };
}

/** Ofcom's ranges reserved for fiction, as bare digits: safe to write down,
 *  nobody to ring. This is why an example number is better than a made-up one. */
export const DRAMA: RegExp[] = [
  /^07700\s?900\d{3}$/,
  /^01632\s?960\d{3}$/,
  /^020\s?7946\s?0\d{3}$/,
  /^011[3-8]\s?496\s?0\d{3}$/,
  /^01(?:21|31|41|51|61|91)\s?496\s?0\d{3}$/,
  /^028\s?9649\s?6\d{3}$/,
  /^029\s?2018\s?0\d{3}$/,
  /^0306\s?999\s?0\d{3}$/,
  /^0808\s?157\s?0\d{3}$/,
  /^0909\s?879\s?0\d{3}$/,
];

/**
 * The digits of a UK number, or null if they are not one.
 *
 * Written this way round — find the shape, then count the digits — because a regex
 * that tries to spell out every UK area code is wrong about the next one, and a
 * regex loose enough to cover them all eats dates, prices and postcodes.
 */
export function dialableDigits(raw: string): string | null {
  const candidate = raw.trim().replace(/^\+44/, "0").replace(/[\s().-]/g, "");
  if (!/^0\d{9,10}$/.test(candidate)) return null;
  if (!/^(01|02|03|07|08|09)/.test(candidate)) return null;
  return candidate;
}

const RULES: { what: string; severity: Severity; test: (text: string) => string | null; guard?: string; instead: string }[] = [
  {
    what: "A CRM data file, by name",
    severity: "refuse",
    guard: "guard",
    instead: "Every data file under crm/ is ignored by shape, and crm/data.example.js is the only exception. If you need the shape, use that.",
    test: (text) => {
      const match = text.match(/(?:^|[\s/"'])crm\/?data[0-9]+\.js\b|(?:^|[\s/"'])data[0-9]+\.js\b/m);
      return match ? `the name "${match[0].trim()}" is the exact one that was committed` : null;
    },
  },
  {
    what: "A compressed payload in base64",
    severity: "refuse",
    guard: "guard",
    instead:
      "Compression is not encryption: `base64 -d | gunzip` undoes it in one command. Put it in a private store and inject it at build time.",
    test: (text) => {
      /* 200 characters is the guard's own threshold, which is itself the point: the
         check and the workflow have to agree or one of them is decoration. */
      const match = text.match(/[A-Za-z0-9+/]{200,}={0,2}/);
      if (!match) return null;
      const blob = match[0];
      /* Base64 of gzip starts `H4sI`; that is the header of the thing that leaked. */
      const gzip = blob.startsWith("H4sI");
      return `${blob.length} base64 characters${gzip ? ", starting H4sI — a gzipped payload" : ""}`;
    },
  },
  {
    what: "A UK phone number",
    severity: "refuse",
    guard: "guard",
    instead: "Nothing with a number in it belongs in this repository — including a test fixture. Make one up: 07700 900123 is Ofcom's.",
    test: (text) => {
      /* Mobile, then landline: the two shapes a person writes. Each candidate is
         checked by counting its digits, so a date does not pass for a phone. */
      const candidates = text.match(/(?:\+44\s?7\d{3}[\s-]?\d{6})|(?:\b0\d{2,4}[\s-]?\d{3,4}[\s-]?\d{3,4}\b)/g) ?? [];
      for (const candidate of candidates) {
        const digits = dialableDigits(candidate);
        if (!digits) continue;
        /* A number Ofcom keeps back for drama is not somebody's number, and using
           one is the correct way to write an example. */
        if (DRAMA.some((pattern) => pattern.test(digits) || pattern.test(candidate))) continue;
        return `"${candidate.trim()}" has the shape of a dialable UK number`;
      }
      return null;
    },
  },
  {
    what: "An email address",
    severity: "refuse",
    guard: "guard",
    instead: "A supplier's account email is a credential. Redact it and record the hash instead.",
    test: (text) => {
      const match = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
      if (!match) return null;
      const local = match[0].split("@")[0] ?? "";
      /* Addresses that are obviously placeholders are not people. */
      if (/^(noreply|no-reply|you|user|someone|example|test|hello)$/i.test(local)) return null;
      if (/@(example\.(com|org)|example\.test|localhost)$/i.test(match[0])) return null;
      return `"${match[0]}" is somebody's address, written down where anyone can read it`;
    },
  },
  {
    what: "A credential",
    severity: "refuse",
    guard: "guard",
    instead: "Rotate it first — deleting the line does not un-leak it — then set it in Vercel's environment settings.",
    test: (text) => {
      const patterns: [RegExp, string][] = [
        [/\b(?:sk|pk|rk)_(?:live|test)_[A-Za-z0-9]{10,}/, "a Stripe key"],
        [/\bghp_[A-Za-z0-9]{20,}|\bgithub_pat_[A-Za-z0-9_]{20,}/, "a GitHub token"],
        [/\bxox[baprs]-[A-Za-z0-9-]{10,}/, "a Slack token"],
        [/\bAKIA[0-9A-Z]{16}\b/, "an AWS access key"],
        [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "a private key"],
        [/\bBearer\s+[A-Za-z0-9._-]{24,}/, "a bearer token"],
      ];
      for (const [pattern, label] of patterns) {
        const match = text.match(pattern);
        if (match) return `${label}: "${match[0].slice(0, 12)}…"`;
      }
      return null;
    },
  },
  {
    what: "A list of names, or a table of them",
    severity: "look",
    instead: "Count the records. If this is a real list of people, it belongs in the store; if it is a fixture, it belongs in the example file.",
    test: (text) => {
      const names = text.match(/"(?:name|firstName|lastName|contact|company)"\s*:/gi);
      if (!names || names.length < 3) return null;
      return `${names.length} name-shaped keys — a dataset rather than a line of code`;
    },
  },
  {
    what: "A postcode or a street address",
    severity: "look",
    instead: "An address of a person is personal data; a town is not. Check which one this is.",
    test: (text) => {
      const match = text.match(/\b[A-Z]{1,2}\d{1,2}[A-Z]?\s?\d[A-Z]{2}\b/);
      if (!match) return null;
      if (/^(SW1A\s?1AA|M1\s?1AE|EC1A\s?1BB)$/i.test(match[0])) return null;
      return `"${match[0]}" is a postcode — an address if it is attached to a name`;
    },
  },
  {
    what: "An environment file",
    severity: "look",
    instead: "Every .env file is git-ignored here, and .env.example carries the names with empty values.",
    test: (text) => {
      const lines = text.split("\n").filter((line) => /^[A-Z][A-Z0-9_]{2,}\s*=\s*\S/.test(line.trim()));
      if (lines.length < 2) return null;
      return `${lines.length} KEY=value lines, which is the shape of a .env file`;
    },
  },
  {
    what: "A single line too long to read",
    severity: "look",
    guard: "guard",
    instead: "The guard fails a single-line file over 200 KB under crm/. If it is a bundle, it is generated — do not commit it.",
    test: (text) => {
      const longest = text.split("\n").reduce((best, line) => Math.max(best, line.length), 0);
      if (longest < 200_000) return null;
      return `a line of ${longest.toLocaleString("en-GB")} characters`;
    },
  },
];

/** Read a draft and say what it looks like. Nothing is stored, sent or logged. */
export function inspectDraft(text: string): DraftVerdict {
  const findings: DraftFinding[] = [];
  for (const rule of RULES) {
    const because = rule.test(text);
    if (!because) continue;
    findings.push({
      what: rule.what,
      severity: rule.severity,
      because,
      ...(rule.guard ? { guard: rule.guard } : {}),
      instead: rule.instead,
    });
  }
  const verdict = findings.some((finding) => finding.severity === "refuse")
    ? "refuse"
    : findings.length
      ? "look"
      : "clean";
  const lines = text ? text.split("\n") : [];
  return {
    verdict,
    findings,
    read: {
      characters: text.length,
      lines: text ? lines.length : 0,
      longestLine: lines.reduce((best, line) => Math.max(best, line.length), 0),
    },
  };
}

/** One line for the verdict, phrased as the answer rather than as a score. */
export function verdictLine(verdict: DraftVerdict): string {
  if (verdict.verdict === "clean") {
    return `Nothing in ${verdict.read.characters.toLocaleString("en-GB")} characters looks like data this repository must not hold.`;
  }
  const refusals = verdict.findings.filter((finding) => finding.severity === "refuse").length;
  if (verdict.verdict === "refuse") {
    return `${refusals} thing${refusals === 1 ? "" : "s"} here must not be committed. Not this file, not this line, not packed.`;
  }
  return `${verdict.findings.length} thing${verdict.findings.length === 1 ? "" : "s"} worth a second look, and none of them certain.`;
}
