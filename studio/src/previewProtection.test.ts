import { describe, expect, it } from "vitest";
import { bypassSecret, describeProtection, isLoginWall, isOwnHost, protectionHeaders } from "./previewProtection";

/**
 * The decision, tested where it can actually be enforced.
 *
 * Preview protection stays on, and one job gets a secret — with three
 * constraints worth a test each: the secret is only ever sent to hosts this
 * repository owns, its absence fails closed, and it never appears in a log line.
 */

const secret = "bypass-2f4c9a1e7b";

describe("which hosts may see the secret", () => {
  it("accepts this repository's own deployments", () => {
    for (const url of [
      "https://studio-connorbdigital.vercel.app/",
      "https://ecommerce-two-psi-13.vercel.app/shop.html",
      "https://djkc-git-arena-be02b9ea-connorbdigital.vercel.app/",
      "https://kaysie.sitebuildup.co.uk/book",
      "https://www.sitebuildup.co.uk/pricing",
      "https://sitebuildup.co.uk/llms.txt",
    ]) {
      expect(isOwnHost(url), url).toBe(true);
    }
  });

  it("refuses everywhere else, including somebody else's Vercel app", () => {
    for (const url of [
      "https://someone-else.vercel.app/",
      "https://vercel.com/login",
      "https://example.com/",
      "https://sitebuildup.co.uk.evil.example/",
      "https://sub.kaysie.sitebuildup.co.uk.evil.example/",
      "not a url",
      "",
    ]) {
      expect(isOwnHost(url), url).toBe(false);
    }
  });
});

describe("the headers", () => {
  it("sends two headers, and only to our own hosts", () => {
    const headers = protectionHeaders("https://studio-connorbdigital.vercel.app/", { VERCEL_AUTOMATION_BYPASS_SECRET: secret });
    expect(headers).toEqual({
      "x-vercel-protection-bypass": secret,
      "x-vercel-set-bypass-cookie": "true",
    });
    expect(protectionHeaders("https://example.com/", { VERCEL_AUTOMATION_BYPASS_SECRET: secret })).toEqual({});
  });

  it("fails closed when there is no secret, and treats a blank one as none", () => {
    expect(protectionHeaders("https://studio-connorbdigital.vercel.app/", {})).toEqual({});
    expect(protectionHeaders("https://studio-connorbdigital.vercel.app/", { VERCEL_AUTOMATION_BYPASS_SECRET: "   " })).toEqual({});
    expect(bypassSecret({ VERCEL_AUTOMATION_BYPASS_SECRET: "  spaced  " })).toBe("spaced");
  });

  it("says what it is doing without ever saying the secret", () => {
    const env = { VERCEL_AUTOMATION_BYPASS_SECRET: secret };
    const used = describeProtection("https://studio-connorbdigital.vercel.app/", env);
    expect(used).toContain("bypass");
    expect(used).not.toContain(secret);

    const missing = describeProtection("https://studio-connorbdigital.vercel.app/", {});
    expect(missing).toContain("VERCEL_AUTOMATION_BYPASS_SECRET");
    expect(missing).toContain("login screen");

    const foreign = describeProtection("https://example.com/", env);
    expect(foreign).toContain("not a host this repository owns");
    expect(foreign).not.toContain(secret);
  });
});

describe("recognising a login wall", () => {
  it("catches every way Vercel and the rest present one", () => {
    expect(isLoginWall("https://vercel.com/login?next=%2F")).toBe(true);
    expect(isLoginWall("https://accounts.google.com/signin")).toBe(true);
    expect(isLoginWall("https://studio.example.com/wp-login.php")).toBe(true);
    expect(isLoginWall("https://studio.example.com/signin")).toBe(true);
    expect(isLoginWall("https://studio.example.com/", "Sign in to Vercel")).toBe(true);
  });

  it("does not mistake a real page for one", () => {
    expect(isLoginWall("https://studio-connorbdigital.vercel.app/", "DJ KC — house DJ and live vocalist")).toBe(false);
    expect(isLoginWall("https://kaysie.sitebuildup.co.uk/booking", "Book DJ KC")).toBe(false);
  });
});
