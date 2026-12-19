import { describe, expect, it } from "vitest";
import {
  AOSOM_CONDITIONS,
  AOSOM_EMAIL,
  readinessOf,
  READINESS_LABEL,
  replyDraft,
  SALES_CHANNELS,
  STORE_REQUIREMENTS,
  supplierAsMarkdown,
} from "./supplier";

describe("the email, as data", () => {
  it("keeps the three questions in the order they were asked", () => {
    expect(AOSOM_EMAIL.questions.map((question) => question.n)).toEqual([1, 2, 3]);
    expect(AOSOM_EMAIL.questions[0]!.ask).toContain("marketplaces");
    expect(AOSOM_EMAIL.questions[2]!.ask.toLowerCase()).toContain("learn about");
  });

  it("answers each one, and says what backs the answer", () => {
    for (const question of AOSOM_EMAIL.questions) {
      expect(question.answer.length).toBeGreaterThan(40);
      expect(question.evidence.length).toBeGreaterThan(20);
      expect(question.todo.length).toBeGreaterThan(20);
    }
  });

  it("does not invent the one answer only the owner has", () => {
    const referral = AOSOM_EMAIL.questions[2]!;
    expect(referral.answer).toContain("[");
    expect(referral.answer.toLowerCase()).toContain("only you can answer");
  });

  it("answers the terms with all four commitments rather than a yes", () => {
    const terms = AOSOM_EMAIL.questions[1]!.answer.toLowerCase();
    expect(terms).toContain("amazon");
    expect(terms).toContain("brand");
    expect(terms).toContain("white-label");
    expect(terms).toContain("paid search");
  });
});

describe("the conditions", () => {
  it("covers the four the supplier named, and nothing invented as a fifth", () => {
    expect(AOSOM_CONDITIONS.map((condition) => condition.id)).toEqual(["no-amazon", "brand-on-own-shop", "white-label", "no-ppc"]);
  });

  it("turns each term into what it demands of the site", () => {
    for (const condition of AOSOM_CONDITIONS) {
      expect(condition.plain.length).toBeGreaterThan(40);
      expect(condition.site.length).toBeGreaterThan(60);
      expect(["ready", "check", "missing"]).toContain(condition.readiness);
    }
  });

  it("does not claim an independent webshop that does not exist yet", () => {
    expect(AOSOM_CONDITIONS.find((entry) => entry.id === "brand-on-own-shop")?.readiness).toBe("missing");
  });

  it("says the Amazon ban is about the site as well as the reply", () => {
    expect(AOSOM_CONDITIONS.find((entry) => entry.id === "no-amazon")?.site.toLowerCase()).toContain("links");
  });
});

describe("what the website needs", () => {
  it("covers the identity, the money and the law", () => {
    const ids = STORE_REQUIREMENTS.map((entry) => entry.id);
    for (const id of ["own-domain", "identity", "contact", "delivery-policy", "returns-policy", "terms-privacy-cookies", "product-facts"]) {
      expect(ids).toContain(id);
    }
  });

  it("puts the commitments on a page rather than only in an email", () => {
    const page = STORE_REQUIREMENTS.find((entry) => entry.id === "policy-page")!;
    expect(page.readiness).toBe("check");
    expect(page.what).toContain("supplier-commitments");
  });

  it("gives every requirement a reason and a thing to put there", () => {
    for (const requirement of STORE_REQUIREMENTS) {
      expect(requirement.why.length).toBeGreaterThan(50);
      expect(requirement.what.length).toBeGreaterThan(40);
      expect(["site", "legal", "ops"]).toContain(requirement.where);
      expect(Object.keys(READINESS_LABEL)).toContain(requirement.readiness);
    }
  });

  it("names consumer law where the law is the reason",() => {
    const returns = STORE_REQUIREMENTS.find((entry) => entry.id === "returns-policy")!;
    expect(returns.why).toContain("14 days");
    expect(returns.where).toBe("legal");
  });

  it("does not pretend a supplier's rules are ours to state as fact", () => {
    const text = supplierAsMarkdown().toLowerCase();
    expect(text).toContain("[the honest answer");
  });
});

describe("the channels", () => {
  it("has our own shop, eBay, Amazon and the supplier", () => {
    expect(SALES_CHANNELS.map((channel) => channel.id)).toEqual(["own", "ebay", "amazon", "aosom"]);
  });

  it("marks Amazon prohibited and eBay white-label, because that is what the terms say", () => {
    expect(SALES_CHANNELS.find((channel) => channel.id === "amazon")?.supplier).toBe("prohibited");
    expect(SALES_CHANNELS.find((channel) => channel.id === "ebay")?.supplier).toBe("white-label");
    expect(SALES_CHANNELS.find((channel) => channel.id === "own")?.supplier).toBe("allowed");
  });

  it("says what each one demands before a listing", () => {
    for (const channel of SALES_CHANNELS) {
      expect(channel.needs.length).toBeGreaterThanOrEqual(2);
      expect(channel.what.length).toBeGreaterThan(50);
    }
  });
});

describe("readiness", () => {
  it("counts what is ready, what needs confirming and what is missing", () => {
    const readiness = readinessOf();
    expect(readiness.total).toBe(STORE_REQUIREMENTS.length);
    expect(readiness.ready + readiness.check + readiness.missing).toBe(readiness.total);
    expect(readiness.missing).toBeGreaterThan(0);
  });

  it("puts what is missing first, because that is the order to work in", () => {
    const readiness = readinessOf();
    expect(readiness.first.length).toBe(4);
    expect(readiness.first.every((entry) => entry.readiness !== "ready")).toBe(true);
    expect(readiness.first[0]!.readiness).toBe("missing");
  });

  it("says everything is in place only when it is", () => {
    const done = STORE_REQUIREMENTS.map((entry) => ({ ...entry, readiness: "ready" as const }));
    expect(readinessOf(done).line).toContain("Everything a distributor asks for");
  });

  it("never says the site is ready when it is not", () => {
    expect(readinessOf().line).not.toContain("Everything a distributor");
    expect(readinessOf().line).toContain("missing");
  });
});

describe("the reply", () => {
  it("answers the three questions in the supplier's own order", () => {
    const reply = replyDraft();
    expect(reply.indexOf("1. Sales channels")).toBeLessThan(reply.indexOf("2. Distribution"));
    expect(reply.indexOf("2. Distribution")).toBeLessThan(reply.indexOf("3. Referral source"));
  });

  it("leaves the two things only the owner can fill with brackets", () => {
    const reply = replyDraft();
    expect(reply).toContain("[https://your-shop-domain/]");
    expect(reply).toContain("[Name]");
    expect(reply).toContain("[The honest answer");
  });

  it("points at the page the shop actually builds", () => {
    expect(replyDraft()).toContain("/pages/supplier-commitments.html");
  });

  it("does not claim a domain, a policy page or an account it does not have", () => {
    const reply = replyDraft();
    expect(reply).not.toMatch(/https:\/\/(?!your-shop-domain)/);
  });

  it("is one email, not a form: a greeting and a signature", () => {
    const reply = replyDraft();
    expect(reply.startsWith("Hello,")).toBe(true);
    expect(reply).toContain("Kind regards");
  });
});

describe("the document", () => {
  it("carries the questions, the conditions, the requirements, the channels and the reply", () => {
    const markdown = supplierAsMarkdown();
    expect(markdown).toContain("# Aosom");
    expect(markdown).toContain("## The three questions");
    expect(markdown).toContain("## The four conditions");
    expect(markdown).toContain("## What the website needs");
    expect(markdown).toContain("## Channels");
    expect(markdown).toContain("## The reply");
  });
});
