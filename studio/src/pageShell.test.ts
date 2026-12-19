import { describe, expect, it } from "vitest";
import { frameworkOf, isShell, noscriptHtml, recoverPayloadText, shellReport, visibleText } from "./pageShell";

/**
 * The question these tests hold on to: *what does a reader without JavaScript get,
 * and is the number we print a measurement of the copy or of the framework?*
 *
 * A client-rendered page that carries its words in a payload is not an empty page —
 * and it is not a page a crawler can read either. Both halves have to survive.
 */

const serverRendered = `<html><body>
  <h1>Wedding DJ in Leeds</h1>
  <p>I play weddings across Yorkshire, from Otley to York, and I bring a full rig.</p>
  <h2>How much does a wedding DJ cost?</h2>
  <p>A wedding reception starts at £450 for five hours, including lights and a PA.</p>
  <p>Travel inside West Yorkshire is included; further afield is quoted per mile.</p>
  <p>Every booking includes a planning call a fortnight before the day.</p>
</body></html>`;

const nextShell = `<html><head><title>Pricing — SiteBuildup</title></head><body>
  <div id="__next"></div>
  <script>self.__next_f.push([1,"{\\"children\\":\\"$L5\\"}"])</script>
  <script>self.__next_f.push([1,"Pricing that fits how you work. We build websites for small businesses who need a site that earns its keep, and we charge once for the build."])</script>
  <script>self.__next_f.push([1,"A website build starts at two thousand pounds. Hosting is fifteen pounds a month, and you can leave whenever you want to."])</script>
  <script>self.__next_f.push([1,"flex items-center justify-between rounded-lg px-4 py-2 text-sm font-medium --tw-ring-offset" ])</script>
  <script>self.__next_f.push([1,"The page you are looking for does not exist."])</script>
</body></html>`;

const fallbackOnly = `<html><body>
  <div id="root"></div>
  <noscript>
    <h1>DJKC — wedding DJ in Leeds</h1>
    <p>Weddings, parties and corporate nights across Yorkshire. A full rig, lights and a microphone are included in every booking.</p>
    <p>Prices start at £450. Call 07700 900000 or send a message and you will get an answer the same day, every day of the week.</p>
  </noscript>
</body></html>`;

describe("visibleText", () => {
  it("keeps the words and drops the scripts", () => {
    expect(visibleText(serverRendered)).toContain("Wedding DJ in Leeds");
    expect(visibleText(nextShell)).toBe("");
  });

  it("does not count the noscript block as the page", () => {
    expect(visibleText(fallbackOnly)).toBe("");
    expect(noscriptHtml(fallbackOnly)).toContain("wedding DJ in Leeds");
  });
});

describe("isShell", () => {
  it("is false for a page written out in HTML", () => {
    expect(isShell(serverRendered)).toBe(false);
  });

  it("is true for a client-rendered page, even with a fallback block", () => {
    expect(isShell(nextShell)).toBe(true);
    expect(isShell(fallbackOnly)).toBe(true);
  });
});

describe("recoverPayloadText", () => {
  const recovered = recoverPayloadText(nextShell).join(" ");

  it("finds the prose in the flight payload", () => {
    expect(recovered).toContain("Pricing that fits how you work");
    expect(recovered).toContain("two thousand pounds");
  });

  it("drops the class lists, the module references and the 404 boilerplate", () => {
    expect(recovered).not.toContain("--tw-");
    expect(recovered).not.toContain("$L5");
    expect(recovered).not.toContain("does not exist");
  });
});

describe("shellReport", () => {
  it("reports a server-rendered page as server-rendered, on its own document", () => {
    const report = shellReport(serverRendered);
    expect(report.verdict).toBe("server-rendered");
    expect(report.source).toBe("document");
    expect(report.visibleWords).toBeGreaterThan(40);
    expect(report.noscriptWords).toBe(0);
    expect(report.recoveredHtml).toBe(serverRendered);
    expect(report.line).toContain("Server-rendered");
  });

  it("reads a shell on its payload and says how many words a crawler gets", () => {
    const report = shellReport(nextShell);
    expect(report.verdict).toBe("shell");
    expect(report.framework).toBe("Next.js");
    expect(report.visibleWords).toBe(0);
    expect(report.payloadWords).toBeGreaterThan(20);
    expect(report.source).toBe("payload");
    expect(report.count).toBe(report.payloadWords);
    expect(report.recoveredHtml).toContain("<p>");
    expect(report.line).toContain("without JavaScript");
  });

  it("reads a shell on its noscript block when that is all there is", () => {
    const report = shellReport(fallbackOnly);
    expect(report.verdict).toBe("shell");
    expect(report.visibleWords).toBe(0);
    expect(report.noscriptWords).toBeGreaterThan(20);
    expect(report.source).toBe("noscript");
    expect(report.count).toBe(report.noscriptWords);
    expect(report.line).toContain("noscript");
  });

  it("says plainly when a shell has nothing to read at all", () => {
    const report = shellReport(`<html><body><div id="root"></div><script src="/app.js"></script></body></html>`);
    expect(report.verdict).toBe("shell");
    expect(report.source).toBe("document");
    expect(report.count).toBe(0);
    expect(report.line).toContain("nothing to read");
  });
});

describe("frameworkOf", () => {
  it("names the two frameworks this estate actually uses, and says nothing otherwise", () => {
    expect(frameworkOf(nextShell)).toBe("Next.js");
    expect(frameworkOf(`<html><body><div id="root"></div><script src="/assets/index-abc.js"></script></body></html>`)).toBe("React");
    expect(frameworkOf(serverRendered)).toBeNull();
  });
});
