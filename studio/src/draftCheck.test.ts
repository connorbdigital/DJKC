import { describe, expect, it } from "vitest";
import { GUARDS } from "./dataBoundary";
import { inspectDraft, verdictLine } from "./draftCheck";

/**
 * A checker that cries wolf gets switched off, so this file is half about catching
 * the mistake and half about not inventing one.
 *
 * The positive cases are the shapes that actually leaked or actually sit in a
 * repository: a CRM data part, a gzipped base64 blob, a dialable number, an address,
 * a live key. The negative cases are ordinary work — a stylesheet, a commit sha, a
 * price, a paragraph, a document about the leak itself — because the page carrying
 * this checker is full of words like "phone number" and must stay quiet about them.
 */

const refusal = (text: string) => inspectDraft(text).findings.filter((finding) => finding.severity === "refuse");

describe("what it refuses", () => {
  it("the six data parts, by the name that was committed", () => {
    for (const name of ["crm/data1.js", "data3.js", "crm/data6.js"]) {
      const found = refusal(`<script src="${name}"></script>`);
      expect(found.map((finding) => finding.what), name).toContain("A CRM data file, by name");
    }
  });

  it("a gzipped blob in base64, at the length the guard uses", () => {
    const blob = `H4sI${"A".repeat(300)}`;
    const verdict = inspectDraft(blob);
    expect(verdict.verdict).toBe("refuse");
    expect(verdict.findings[0]!.because).toContain("H4sI");
    /* 199 characters is under the guard's threshold and must stay quiet: the check
       and the workflow have to be the same check. */
    expect(refusal(`H4sI${"A".repeat(194)}`)).toEqual([]);
  });

  it("a dialable number, and not Ofcom's reserved drama numbers", () => {
    expect(refusal("call 01234 567890 tomorrow").map((finding) => finding.what)).toContain("A UK phone number");
    expect(refusal("ring 07700 900123").map((finding) => finding.what)).not.toContain("A UK phone number");
    expect(refusal("or 01632 960123, or 020 7946 0123").map((finding) => finding.what)).not.toContain("A UK phone number");
    /* 01234 567890 is the number every form in Britain uses as an example. */
    expect(refusal("01234 567890").map((finding) => finding.what)).toContain("A UK phone number");
  });

  it("a person's email, and not a placeholder", () => {
    expect(refusal("accounts@somethingdifferentwholesale.co.uk").length).toBeGreaterThan(0);
    expect(refusal("noreply@example.com")).toEqual([]);
  });

  it("a credential, and it names the one it found", () => {
    const found = refusal("STRIPE=sk_live_51H8xQ2abcdefghij");
    expect(found.map((finding) => finding.because)).toEqual([expect.stringContaining("Stripe")]);
    expect(refusal("-----BEGIN RSA PRIVATE KEY-----").length).toBe(1);
  });
});

describe("what it only asks about", () => {
  it("a table of names, because a fixture and a lead list look the same", () => {
    const verdict = inspectDraft('{"name":"A","name":"B","name":"C","contact":"x"}');
    expect(verdict.verdict).toBe("look");
    expect(verdict.findings[0]!.what).toBe("A list of names, or a table of them");
  });

  it("a postcode, but not the two that everybody writes as examples", () => {
    expect(inspectDraft("Unit 4, Wigan WN1 1AA").findings.map((finding) => finding.what)).toContain(
      "A postcode or a street address"
    );
    expect(inspectDraft("SW1A 1AA").findings).toEqual([]);
  });

  it("an environment file, by its shape", () => {
    const verdict = inspectDraft("STRIPE_KEY=\nRESEND_KEY=\n# comment\n");
    expect(verdict.findings, "empty values are not a .env with secrets in it").toEqual([]);
    expect(inspectDraft("STRIPE_KEY=abc\nRESEND_KEY=def\n").verdict).toBe("look");
  });
});

describe("what it must not cry wolf about", () => {
  const ordinary = [
    /* The page that carries this checker says "118 names and phone numbers". */
    "The lead list — 118 names and phone numbers — was committed in 3d2fd0f and removed again.",
    /* A stylesheet. */
    ".chip { color: var(--dim); border-radius: 999px; padding: .3rem .6rem; }",
    /* A commit sha, a date, a price. */
    "a270f86 2026-12-17 — £49.99 — 118 pages, 62 landlines, 0.5%",
    /* A code snippet with a KEY=value and one line only. */
    "const PORT = 3000;",
    /* Base64-looking text of a normal length. */
    "const sig = 'eyJhbGciOiJIUzI1NiJ9';",
    /* A URL, which is public by definition. */
    "https://github.com/connorbdigital/DJKC/commit/3d2fd0f",
    /* A version number that has the shape of a postcode if you squint. */
    "v1.2.3-rc.4 build 2026.11.20",
  ];

  it("stays quiet about ordinary work", () => {
    for (const text of ordinary) {
      const verdict = inspectDraft(text);
      expect(verdict.findings.map((finding) => `${finding.what}: ${finding.because}`), text).toEqual([]);
      expect(verdict.verdict).toBe("clean");
    }
  });

  it("says what it read, so a clean answer cannot be mistaken for a thorough one", () => {
    const verdict = inspectDraft("one\ntwo\nthree");
    expect(verdict.read).toEqual({ characters: 13, lines: 3, longestLine: 5 });
  });
});

describe("the answer", () => {
  it("is a sentence, not a score", () => {
    expect(verdictLine(inspectDraft("nothing to see here"))).toContain("Nothing in");
    expect(verdictLine(inspectDraft("crm/data1.js"))).toContain("must not be committed");
    expect(verdictLine(inspectDraft('{"name":"A","name":"B","name":"C"}'))).toContain("worth a second look");
  });

  it("points at a guard that exists", () => {
    const ids = new Set(GUARDS.map((guard) => guard.id));
    for (const finding of inspectDraft("crm/data1.js\n01632 960123\nsk_live_51H8xQ2abcdefghij").findings) {
      if (finding.guard) expect(ids.has(finding.guard), finding.guard).toBe(true);
    }
  });

  it("finds everything at once rather than stopping at the first thing", () => {
    const verdict = inspectDraft("01234 567890\naccounts@supplier.co.uk\ncrm/data2.js");
    expect(verdict.findings.length).toBe(3);
    expect(verdict.verdict).toBe("refuse");
  });
});
