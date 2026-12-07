/**
 * The counters, as a document rather than as a browser.
 *
 * The DJ KC site's pack has carried one finding for a while: a counter that counts
 * *to* its number says zero to anyone whose script is slow, blocked or absent — a
 * crawler, a reader, a phone on a bad train. The fix (start at the value, animate a
 * copy) landed in `SocialProof.tsx`, and the fix's own note said the thing that
 * would keep it fixed was missing: a test that renders the component and asserts
 * the number is in the text *before any effect runs*.
 *
 * That is what this is. `renderToStaticMarkup` runs no effects at all — no
 * `useEffect`, no `requestAnimationFrame`, no IntersectionObserver — so if the
 * figure is in this string, it is in the HTML a crawler receives. The numbers are
 * read from `STATS`, not typed here, because a test that hard-codes 120 is a second
 * copy of the fact that will one day disagree with the first.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SocialProof } from "../src/components/SocialProof";
import { STATS } from "../src/data";

describe("the counters without a browser", () => {
  const html = renderToStaticMarkup(<SocialProof />);

  it("prints each number in the markup, before any effect could run", () => {
    for (const stat of STATS) {
      expect(html).toContain(`${stat.value}`);
      expect(html).toContain(`${stat.suffix}`);
    }
  });

  it("never ships a zero where a number should be", () => {
    /* The bug looked like "0+ Club shows played": a zero and the suffix, together,
       in the text. A zero may exist elsewhere on a page; it may not be what a
       stat prints. */
    for (const stat of STATS) {
      expect(html).not.toContain(`>0<`);
      expect(html).not.toContain(`>0${stat.suffix}<`);
    }
  });

  it("says what it is counting, and every label is there once", () => {
    /* Read as a reader would: tags off, entities decoded. A label is "in the
       document" whether or not React escaped an ampersand on the way in. */
    const text = html
      .replace(/<[^>]*>/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ");
    for (const stat of STATS) {
      expect(text).toContain(stat.label);
      expect(text.split(stat.label)).toHaveLength(2);
    }
    /* The section's own name lives in an attribute, so it is checked in the
       markup rather than in the readable text. */
    expect(html).toContain('aria-label="Trusted by venues"');
  });
});
