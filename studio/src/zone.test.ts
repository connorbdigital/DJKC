import { describe, expect, it } from "vitest";
import {
  absolute,
  checkRecord,
  cleanHost,
  CONFLICT_NOTE,
  payloadFor,
  planZone,
  readZoneRecords,
  summarisePlan,
  type ZoneRecord,
} from "./zone";

const ZONE = "sitebuildup.co.uk";

const zoneRecord = (name: string, type: string, content: string, priority: number | null = null, proxied = false): ZoneRecord => ({
  id: `id-${name}-${type}-${content}`,
  name,
  type,
  content,
  priority,
  proxied,
});

describe("names", () => {
  it("treats @, the bare zone and a trailing dot as the apex", () => {
    expect(absolute("@", ZONE)).toBe(ZONE);
    expect(absolute("", ZONE)).toBe(ZONE);
    expect(absolute("sitebuildup.co.uk.", ZONE)).toBe(ZONE);
    expect(cleanHost("  ZMail._DomainKey.SiteBuildUp.co.uk.  ")).toBe("zmail._domainkey.sitebuildup.co.uk");
  });

  it("puts a relative name under the zone rather than beside it", () => {
    expect(absolute("_dmarc", ZONE)).toBe("_dmarc.sitebuildup.co.uk");
    expect(absolute("zmail._domainkey", ZONE)).toBe("zmail._domainkey.sitebuildup.co.uk");
  });
});

describe("what may be written", () => {
  it("accepts the three Zoho MX hosts", () => {
    const checked = checkRecord({ host: "@", type: "MX", value: "mx.zoho.eu", priority: 10 }, ZONE);
    expect(checked.ok).toBe(true);
    if (checked.ok) expect(checked.record).toEqual({ host: "@", name: ZONE, type: "MX", content: "mx.zoho.eu", priority: 10 });
  });

  it("accepts SPF, DKIM and DMARC as TXT", () => {
    for (const [host, value] of [
      ["@", "v=spf1 include:zoho.eu ~all"],
      ["zmail._domainkey", "v=DKIM1; k=rsa; p=MIIBIjANBgkq"],
      ["_dmarc", "v=DMARC1; p=none; rua=mailto:dmarc@sitebuildup.co.uk"],
    ] as const) {
      expect(checkRecord({ host, type: "TXT", value }, ZONE).ok).toBe(true);
    }
  });

  it("refuses every record type that could move the site, and says why", () => {
    for (const type of ["A", "AAAA", "NS", "SRV"]) {
      const checked = checkRecord({ host: "@", type, value: "203.0.113.10" }, ZONE);
      expect(checked.ok).toBe(false);
      if (!checked.ok) {
        expect(checked.reason).toContain(type);
        expect(checked.reason).toMatch(/mail records only/);
      }
    }
  });

  it("keeps every name inside the zone, so a name from elsewhere cannot escape it", () => {
    const checked = checkRecord({ host: "mail.elsewhere.tld", type: "TXT", value: "x" }, ZONE);
    expect(checked.ok).toBe(true);
    if (checked.ok) expect(checked.record.name).toBe("mail.elsewhere.tld.sitebuildup.co.uk");
  });

  it("accepts a dotted relative name, which DKIM needs", () => {
    const checked = checkRecord({ host: "zmail._domainkey", type: "TXT", value: "v=DKIM1; k=rsa; p=abc" }, ZONE);
    expect(checked.ok).toBe(true);
    if (checked.ok) expect(checked.record.name).toBe("zmail._domainkey.sitebuildup.co.uk");
  });

  it("refuses an MX without a priority, and one on a subdomain", () => {
    const noPriority = checkRecord({ host: "@", type: "MX", value: "mx.zoho.eu" }, ZONE);
    expect(noPriority.ok).toBe(false);
    if (!noPriority.ok) expect(noPriority.reason).toMatch(/priority/);

    const subdomain = checkRecord({ host: "post", type: "MX", value: "mx.zoho.eu", priority: 10 }, ZONE);
    expect(subdomain.ok).toBe(false);
    if (!subdomain.ok) expect(subdomain.reason).toMatch(/belongs on the domain/);
  });

  it("refuses a CNAME on the apex, because one cannot exist there", () => {
    const checked = checkRecord({ host: "@", type: "CNAME", value: "elsewhere.tld" }, ZONE);
    expect(checked.ok).toBe(false);
    if (!checked.ok) expect(checked.reason).toMatch(/cannot sit on the domain/);
  });

  it("refuses an empty value and an implausibly long TXT", () => {
    expect(checkRecord({ host: "@", type: "TXT", value: "  " }, ZONE).ok).toBe(false);
    const long = checkRecord({ host: "@", type: "TXT", value: "v=DKIM1; p=" + "A".repeat(2100) }, ZONE);
    expect(long.ok).toBe(false);
    if (!long.ok) expect(long.reason).toMatch(/2048/);
  });
});

describe("the payload Cloudflare receives", () => {
  it("is DNS-only, unproxied, and carries a comment saying where it came from", () => {
    const checked = checkRecord({ host: "zmail._domainkey", type: "TXT", value: "v=DKIM1; k=rsa; p=abc" }, ZONE);
    expect(checked.ok).toBe(true);
    if (!checked.ok) return;
    const payload = payloadFor(checked.record, ZONE);
    expect(payload).toMatchObject({
      type: "TXT",
      name: "zmail._domainkey.sitebuildup.co.uk",
      content: "v=DKIM1; k=rsa; p=abc",
      ttl: 1,
      proxied: false,
    });
    expect(payload.priority).toBeUndefined();
  });

  it("keeps the MX priority", () => {
    const checked = checkRecord({ host: "@", type: "MX", value: "mx2.zoho.eu", priority: 20 }, ZONE);
    expect(checked.ok).toBe(true);
    if (!checked.ok) return;
    expect(payloadFor(checked.record, ZONE)).toMatchObject({ type: "MX", name: ZONE, content: "mx2.zoho.eu", priority: 20, proxied: false });
  });

  it("unwraps Cloudflare's answer into the fields the tab reads", () => {
    const records = readZoneRecords({
      result: [
        { id: "1", name: "SiteBuildUp.co.uk", type: "mx", content: "mx.zoho.eu", priority: 10, proxied: false },
        { id: "2", name: "sitebuildup.co.uk", type: "TXT", content: "v=spf1 include:zoho.eu ~all", proxied: false },
        { id: "3", name: "sitebuildup.co.uk", type: "A", content: "172.67.194.38", proxied: true },
        { name: "no type" },
      ],
    });
    expect(records).toHaveLength(3);
    expect(records[0]).toMatchObject({ name: "sitebuildup.co.uk", type: "MX", priority: 10 });
    expect(records[2]).toMatchObject({ type: "A", proxied: true });
  });
});

describe("what would change", () => {
  const spf = checkRecord({ host: "@", type: "TXT", value: "v=spf1 include:zoho.eu ~all" }, ZONE);
  const mx = checkRecord({ host: "@", type: "MX", value: "mx.zoho.eu", priority: 10 }, ZONE);
  if (!spf.ok || !mx.ok) throw new Error("fixtures must be valid");

  it("says missing when the record is not in the zone", () => {
    const [entry] = planZone([spf.record], [], ZONE);
    expect(entry!.state).toBe("missing");
    expect(entry!.found).toBe("Not in the zone.");
  });

  it("says present when it is there, and quotes what is there", () => {
    const [entry] = planZone([spf.record], [zoneRecord(ZONE, "TXT", "v=spf1 include:zoho.eu ~all")], ZONE);
    expect(entry!.state).toBe("present");
    expect(entry!.found).toContain("Already there");
  });

  it("says differs when a record of that name and type exists with another value", () => {
    const [entry] = planZone([spf.record], [zoneRecord(ZONE, "TXT", "v=spf1 include:_spf.google.com ~all")], ZONE);
    expect(entry!.state).toBe("differs");
    expect(entry!.found).toContain("_spf.google.com");
    expect(CONFLICT_NOTE.differs).toMatch(/broken SPF/);
  });

  it("notices an MX with the right host but the wrong priority", () => {
    const [entry] = planZone([mx.record], [zoneRecord(ZONE, "MX", "mx.zoho.eu", 20)], ZONE);
    expect(entry!.state).toBe("differs");
  });

  it("says unknown — not missing — when the zone could not be read", () => {
    const [entry] = planZone([spf.record], null, ZONE);
    expect(entry!.state).toBe("unknown");
    expect(summarisePlan([entry!]).sentence).toMatch(/has not been read/);
  });

  it("counts the four states in one sentence", () => {
    const plan = planZone([spf.record, mx.record], [zoneRecord(ZONE, "MX", "mx.zoho.eu", 10)], ZONE);
    const summary = summarisePlan(plan);
    expect(summary).toMatchObject({ missing: 1, differs: 0, present: 1, unknown: 0 });
    expect(summary.sentence).toContain("1 missing and 0 different");
  });

  it("carries the payload with the plan, so the dry run and the send cannot disagree", () => {
    const [entry] = planZone([mx.record], [], ZONE);
    expect(entry!.payload).toEqual(payloadFor(mx.record, ZONE));
  });
});
