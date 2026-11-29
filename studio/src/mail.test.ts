import { describe, expect, it } from "vitest";
import {
  dnsPath,
  judgeMail,
  MAIL_PITFALLS,
  MAIL_PLACEMENT,
  MAIL_STEPS,
  readAnswers,
  ZOHO_RECORDS,
} from "./mail";

/** The shapes dns.google actually returns, trimmed to what matters. */
const mxJson = (hosts: string[]) =>
  JSON.stringify({
    Status: 0,
    Answer: hosts.map((host) => ({ name: "sitebuildup.co.uk.", type: 15, TTL: 300, data: `10 ${host}.` })),
  });

const txtJson = (values: string[]) =>
  JSON.stringify({
    Status: 0,
    Answer: values.map((value) => ({ name: "x.", type: 16, TTL: 300, data: `"${value}"` })),
  });

describe("the records", () => {
  it("lists three Zoho MX hosts with the priorities Zoho asks for", () => {
    const mx = ZOHO_RECORDS.filter((record) => record.type === "MX");
    expect(mx.map((record) => `${record.priority} ${record.value}`)).toEqual([
      "10 mx.zoho.eu",
      "20 mx2.zoho.eu",
      "50 mx3.zoho.eu",
    ]);
  });

  it("has exactly one SPF, because a second one breaks both", () => {
    const spf = ZOHO_RECORDS.filter((record) => record.value.startsWith("v=spf1"));
    expect(spf).toHaveLength(1);
    expect(spf[0]!.value).toContain("include:zoho.eu");
  });

  it("marks the DKIM key as a placeholder rather than shipping something paste-able", () => {
    const dkim = ZOHO_RECORDS.find((record) => record.host === "zmail._domainkey");
    expect(dkim?.value).toMatch(/p=PASTE-/);
  });

  it("keeps DMARC on _dmarc, never at the root", () => {
    const dmarc = ZOHO_RECORDS.filter((record) => record.value.startsWith("v=DMARC1"));
    expect(dmarc).toHaveLength(1);
    expect(dmarc[0]!.host).toBe("_dmarc");
  });

  it("sends the reader to Cloudflare, because Cloudflare holds the zone", () => {
    expect(MAIL_PLACEMENT.editAt).toMatch(/Cloudflare/);
    expect(MAIL_PLACEMENT.registrar).toBe("names.co.uk");
    expect(MAIL_PLACEMENT.note).toMatch(/names\.co\.uk/);
  });

  it("puts the mailbox before the MX records", () => {
    expect(MAIL_STEPS[0]!.title).toMatch(/Sign up/i);
    expect(MAIL_PITFALLS.join(" ")).toMatch(/One SPF/);
  });
});

describe("reading DNS-over-HTTPS", () => {
  it("unwraps MX priorities and trailing dots", () => {
    const read = readAnswers(mxJson(["mx.zoho.eu", "mx2.zoho.eu"]), "MX");
    expect(read).toEqual({ ok: true, answers: ["10 mx.zoho.eu", "10 mx2.zoho.eu"], status: 0 });
  });

  it("unwraps quoted TXT values", () => {
    const read = readAnswers(txtJson(["v=spf1 include:zoho.eu ~all"]), "TXT");
    expect(read.ok && read.answers).toEqual(["v=spf1 include:zoho.eu ~all"]);
  });

  it("says the lookup failed rather than that no record exists", () => {
    const read = readAnswers("<html>too many requests</html>", "TXT");
    expect(read.ok).toBe(false);
  });

  it("does not turn SERVFAIL into a missing record", () => {
    const read = readAnswers(JSON.stringify({ Status: 2 }), "MX");
    expect(read.ok).toBe(false);
  });

  it("treats an empty answer list as no record, not as an error", () => {
    const read = readAnswers(JSON.stringify({ Status: 0 }), "TXT");
    expect(read).toEqual({ ok: true, answers: [], status: 0 });
  });

  it("asks the Studio's own endpoint, not a URL of its own choosing", () => {
    expect(dnsPath("sitebuildup.co.uk", "MX")).toBe("/api/dns?name=sitebuildup.co.uk&type=MX");
    expect(dnsPath("_dmarc.sitebuildup.co.uk", "TXT")).toContain("name=_dmarc.sitebuildup.co.uk");
    expect(dnsPath("zmail._domainkey.sitebuildup.co.uk", "TXT")).not.toMatch(/https?:/);
  });
});

describe("the verdict", () => {
  const good = {
    mx: ["10 mx.zoho.eu", "20 mx2.zoho.eu", "50 mx3.zoho.eu"],
    txt: ["v=spf1 include:zoho.eu ~all", "google-site-verification=abc"],
    dkim: ["v=DKIM1; k=rsa; p=MIIBIjANBgkq"],
    dmarc: ["v=DMARC1; p=quarantine; rua=mailto:dmarc@sitebuildup.co.uk"],
  };

  it("passes a domain that is set up properly", () => {
    const verdict = judgeMail(good, "sitebuildup.co.uk");
    expect(verdict.checks.every((check) => check.status === "pass")).toBe(true);
    expect(verdict.score).toBe(100);
    expect(verdict.summary).toMatch(/all present|enforceable/i);
  });

  it("fails a domain with no MX and says what mail does", () => {
    const verdict = judgeMail({ ...good, mx: [] }, "sitebuildup.co.uk");
    const mx = verdict.checks.find((check) => check.id === "mx")!;
    expect(mx.status).toBe("fail");
    expect(mx.evidence).toMatch(/no MX/);
  });

  it("fails a domain whose mail still goes somewhere else", () => {
    const verdict = judgeMail({ ...good, mx: ["10 mx.namesco.net"] }, "sitebuildup.co.uk");
    const mx = verdict.checks.find((check) => check.id === "mx")!;
    expect(mx.status).toBe("fail");
    expect(mx.evidence).toContain("mx.namesco.net");
    expect(mx.fix).toMatch(/names\.co\.uk/);
  });

  it("warns rather than passes when two providers share the MX", () => {
    const verdict = judgeMail({ ...good, mx: ["10 mx.zoho.eu", "20 mail.other.tld"] }, "sitebuildup.co.uk");
    expect(verdict.checks.find((check) => check.id === "mx")!.status).toBe("warn");
  });

  it("catches the second SPF record nearly everyone creates", () => {
    const verdict = judgeMail({ ...good, txt: ["v=spf1 include:zoho.eu ~all", "v=spf1 include:_spf.other.tld ~all"] }, "sitebuildup.co.uk");
    const spf = verdict.checks.find((check) => check.id === "spf")!;
    expect(spf.status).toBe("fail");
    expect(spf.evidence).toMatch(/2 SPF records/);
  });

  it("does not accept an SPF that forgets Zoho", () => {
    const verdict = judgeMail({ ...good, txt: ["v=spf1 include:_spf.google.com ~all"] }, "sitebuildup.co.uk");
    expect(verdict.checks.find((check) => check.id === "spf")!.status).toBe("fail");
  });

  it("refuses the placeholder key as if it were one", () => {
    const verdict = judgeMail({ ...good, dkim: ["v=DKIM1; k=rsa; p=PASTE-THE-KEY-ZOHO-GIVES-YOU"] }, "sitebuildup.co.uk");
    expect(verdict.checks.find((check) => check.id === "dkim")!.status).toBe("fail");
  });

  it("calls p=none what it is: monitoring, not enforcement", () => {
    const verdict = judgeMail({ ...good, dmarc: ["v=DMARC1; p=none; rua=mailto:dmarc@sitebuildup.co.uk"] }, "sitebuildup.co.uk");
    expect(verdict.checks.find((check) => check.id === "dmarc")!.status).toBe("warn");
  });

  it("never turns a lookup that did not happen into a tick or a cross", () => {
    const verdict = judgeMail({ mx: null, txt: null, dkim: null, dmarc: null }, "sitebuildup.co.uk");
    expect(verdict.checks.every((check) => check.status === "unknown")).toBe(true);
    expect(verdict.score).toBeNull();
    expect(verdict.summary).toMatch(/Nothing could be read/);
  });

  it("scales the score to what was actually read", () => {
    const verdict = judgeMail({ ...good, dkim: null }, "sitebuildup.co.uk");
    expect(verdict.score).toBe(100);
    expect(verdict.checks.find((check) => check.id === "dkim")!.status).toBe("unknown");
  });
});
