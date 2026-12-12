import { describe, expect, it } from "vitest";
import {
  answerAudit,
  answerChecks,
  ANSWER_OPTIONS,
  factsIn,
  headings,
  isQuestion,
  passagesOf,
  quotability,
  questionsOf,
  scoreOf,
  sections,
  structured,
} from "./aeoGeo";

const URL_ = "https://kaysie.example/";

const good = `<!doctype html><html lang="en-GB"><head>
<title>A wedding DJ in Leeds — Kaysie</title>
<script type="application/ld+json">{"@context":"https://schema.org","@type":["LocalBusiness","FAQPage"],"name":"Kaysie","author":{"@type":"Person","name":"Kaysie"}}</script>
</head><body>
<h1>Wedding DJ in Leeds</h1>
<p>Kaysie is a wedding DJ based in Leeds, playing weddings across Yorkshire for eight years. A full evening costs £495 for up to eight hours, including travel within 30 miles, the sound system and lighting, and a planning call two weeks before the day so the timings are settled in advance.</p>
<h2>How much does a wedding DJ cost in Leeds?</h2>
<p>A wedding DJ in Leeds usually costs between £350 and £700. Our own price is £495 for a full evening of up to eight hours, and £300 for a shorter afternoon set, which covers the ceremony and the drinks reception but not the dancing.</p>
<h2>What happens when I book?</h2>
<ol><li>We talk for twenty minutes about the day.</li><li>I hold the date with a £100 deposit.</li><li>Two weeks before, we agree the timings and the do-not-play list.</li></ol>
<h2>Where do you play?</h2>
<p>We cover Leeds, Bradford, Wakefield, Harrogate and York. Travel beyond 30 miles of Leeds is charged at 45p per mile, and we say so before you book rather than after.</p>
<p>Call 0113 496 0123 or email hello@kaysie.example to check a date. The diary is open for Saturday 14 March 2026 and most of the summer.</p>
<a href="https://www.hse.gov.uk/event-safety/">Event safety guidance</a>
<a href="https://www.gov.uk/marriage-ceremonies">Ceremony rules</a>
</body></html>`;

const thin = `<!doctype html><html><head><title>Home</title></head><body><h1>Welcome</h1><p>Welcome to our website. We are a company that does things.</p></body></html>`;

describe("reading a page the way an engine does", () => {
  it("finds the headings and knows which are questions", () => {
    const heads = headings(good).map((heading) => heading.text);
    expect(heads).toContain("How much does a wedding DJ cost in Leeds?");
    expect(isQuestion("How much does it cost?")).toBe(true);
    expect(isQuestion("What happens when I book")).toBe(true);
    expect(isQuestion("Prices")).toBe(false);
    expect(isQuestion("Our services")).toBe(false);
  });

  it("ties each answer to the question above it", () => {
    const found = sections(good);
    const cost = found.find((section) => section.question.startsWith("How much"));
    expect(cost?.body).toContain("£495");
  });

  it("only calls a heading a question when it has an answer", () => {
    const asked = questionsOf(good);
    expect(asked.length).toBeGreaterThanOrEqual(2);
    expect(asked.find((question) => question.text.startsWith("How much"))?.tight).toBe(true);
  });

  it("reads the JSON-LD types, including the nested ones", () => {
    const types = structured(good).flatMap((block) => block.types);
    expect(types).toContain("LocalBusiness");
    expect(types).toContain("FAQPage");
    expect(types).toContain("Person");
  });

  it("ignores JSON-LD that does not parse instead of throwing", () => {
    expect(structured('<script type="application/ld+json">{oops</script>')).toEqual([]);
  });
});

describe("the facts a model would check", () => {
  it("takes prices, phones, addresses, times and units, with where they came from", () => {
    const facts = factsIn(good);
    expect(facts.some((fact) => fact.kind === "price" && fact.value.includes("£495"))).toBe(true);
    expect(facts.some((fact) => fact.kind === "phone")).toBe(true);
    expect(facts.some((fact) => fact.kind === "email")).toBe(true);
    expect(facts.some((fact) => fact.kind === "measure")).toBe(true);
    expect(facts.every((fact) => fact.where.length > 0)).toBe(true);
  });

  it("does not count the same fact twice", () => {
    const facts = factsIn(`<p>It costs £495. Yes, £495.</p>`);
    expect(facts.filter((fact) => fact.value === "£495")).toHaveLength(1);
  });

  it("finds a date written the way a person writes it", () => {
    expect(factsIn(`<p>We are free on Saturday 14 March 2026.</p>`).some((fact) => fact.kind === "date")).toBe(true);
  });

  it("finds a postal address", () => {
    const facts = factsIn(`<p>Find us at 14 Mill Lane, Leeds.</p>`);
    expect(facts.some((fact) => fact.kind === "address")).toBe(true);
  });
});

describe("what can be quoted", () => {
  it("refuses a sentence that leans on the one before it", () => {
    expect(quotability("It costs £495 for the whole evening, including travel.").quotable).toBe(false);
    expect(quotability("It costs £495 for the whole evening, including travel.").because).toContain("pronoun");
  });

  it("refuses a fragment and a wall of text", () => {
    expect(quotability("A wedding DJ.").quotable).toBe(false);
    expect(quotability(`${"word ".repeat(120)}.`).quotable).toBe(false);
  });

  it("accepts a full sentence that names its subject", () => {
    const judged = quotability("A wedding DJ in Leeds usually costs between £350 and £700 for a full evening of up to eight hours.");
    expect(judged.quotable).toBe(true);
  });

  it("keeps the passage and drops the fragments", () => {
    const passages = passagesOf(good);
    expect(passages.length).toBeGreaterThan(0);
    expect(passages.every((passage) => passage.words >= 6)).toBe(true);
  });
});

describe("the two scores", () => {
  it("passes the page that does the work", () => {
    const report = answerAudit({ url: URL_, html: good, llms: "# Kaysie\n\nA wedding DJ in Leeds. £495 for up to eight hours, travel included, 30 miles from Leeds. Call 0113 496 0123." });
    expect(report.answers.aeo.score).toBeGreaterThanOrEqual(70);
    expect(report.answers.geo.score).toBeGreaterThanOrEqual(70);
    expect(report.best.length).toBeGreaterThan(0);
    expect(report.title).toContain("wedding DJ");
  });

  it("fails the page that does not, and says which engine cares", () => {
    const report = answerAudit({ url: URL_, html: thin, llms: null });
    expect(report.answers.aeo.score).toBeLessThan(50);
    expect(report.answers.geo.score).toBeLessThan(50);
    expect(report.checks.find((check) => check.id === "prices")?.engine).toBe("geo");
    expect(report.checks.find((check) => check.id === "answer-first")?.engine).toBe("aeo");
    expect(report.gaps.length).toBeGreaterThan(0);
  });

  it("never counts an undecidable check as a pass", () => {
    const checks = answerChecks({ url: URL_, html: thin });
    const geo = scoreOf(checks, "geo");
    expect(geo.pass + geo.fail + geo.unknown).toBe(checks.filter((check) => check.engine === "geo").length);
    expect(geo.score).toBe(Math.round((geo.pass / (geo.pass + geo.fail)) * 100));
  });

  it("says unknown when a file was not checked, rather than failing it", () => {
    const without = answerChecks({ url: URL_, html: good }).find((check) => check.id === "llms");
    const withNull = answerChecks({ url: URL_, html: good, llms: null }).find((check) => check.id === "llms");
    expect(without?.verdict).toBe("unknown");
    expect(withNull?.verdict).toBe("fail");
  });

  it("writes a verdict that names the numbers", () => {
    const report = answerAudit({ url: URL_, html: good });
    expect(report.verdict).toContain("%");
    expect(report.verdict).toContain("answer engine");
  });

  it("puts a passage with a fact in it first when it can", () => {
    const report = answerAudit({ url: URL_, html: good });
    expect(report.best[0]!.text).toMatch(/£|0113/);
  });

  it("says so when there is nothing on the page at all", () => {
    const report = answerAudit({ url: URL_, html: "<html></html>" });
    expect(report.verdict).toContain("Nothing could be judged");
  });
});

describe("the options it offers", () => {
  it("has an id, a title and a reason for every one", () => {
    expect(ANSWER_OPTIONS.length).toBeGreaterThanOrEqual(5);
    for (const option of ANSWER_OPTIONS) {
      expect(option.id).toBeTruthy();
      expect(option.title.length).toBeGreaterThan(10);
      expect(option.what.length).toBeGreaterThan(60);
      expect(option.needs.length).toBeGreaterThan(10);
      expect(["S", "M", "L"]).toContain(option.effort);
    }
  });

  it("is honest about what cannot be done here", () => {
    const live = ANSWER_OPTIONS.find((option) => option.id === "live");
    expect(live?.here).toBe(false);
    expect(live?.needs.toLowerCase()).toContain("key");
  });

  it("has no duplicate ids", () => {
    expect(new Set(ANSWER_OPTIONS.map((option) => option.id)).size).toBe(ANSWER_OPTIONS.length);
  });
});
