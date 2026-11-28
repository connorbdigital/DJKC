/**
 * The `/api/go` redirect: one hop out, counted, and safe.
 *
 * A shop that links out with its tracking id in the href is a shop that leaks
 * its sub-ids into every scraper's database and cannot tell which page earned
 * what. Going through one endpoint buys three things for the cost of a redirect:
 *
 *  - **attribution**, because the sub-id is built from the page and the product;
 *  - **counting**, because the hit can be recorded before the visitor leaves;
 *  - **a single place where the destination is checked**, so a crafted link
 *    cannot turn the shop into a jumping-off point for somebody else's phishing.
 *
 * The redirect is 302, `no-store`, and `noindex`: a logged-out hop is not content.
 */
import { RETAILERS, trackedUrl, type Retailer } from "./affiliateLinks.js";

export interface ClickInput {
  /** Query string, with or without the leading `?`. */
  search: string;
  env: Record<string, string | undefined>;
  /** Where the click is recorded. Absent means "serve the redirect, count nothing". */
  record?: (click: { retailer: string; product: string; page: string; at: number }) => Promise<void>;
  now?: number;
}

export interface ClickResult {
  status: number;
  headers: Record<string, string>;
  body: Record<string, unknown>;
  location?: string;
}

const REFUSAL: Record<string, string> = {
  "Cache-Control": "no-store",
  "Content-Type": "application/json; charset=utf-8",
};

export async function handleAffiliateClick(input: ClickInput): Promise<ClickResult> {
  const params = new URLSearchParams(input.search.replace(/^\?/, ""));

  const retailerId = (params.get("r") ?? "").trim();
  if (!retailerId) {
    return {
      status: 400,
      headers: REFUSAL,
      body: {
        ok: false,
        error: "Say which retailer.",
        fix: `r= one of: ${RETAILERS.map((retailer) => retailer.id).join(", ")}`,
      },
    };
  }

  const built = trackedUrl({
    retailerId,
    ...(params.get("to") ? { destination: params.get("to")! } : {}),
    ...(params.get("page") ? { page: params.get("page")! } : {}),
    ...(params.get("p") ? { product: params.get("p")! } : {}),
    env: input.env,
  });

  if (!built.ok) {
    /* A refusal is never a redirect to a guess: 400 when the link is wrong, 503
       when the shop is the thing that is not ready. */
    return {
      status: built.kind === "unconfigured" ? 503 : 400,
      headers: REFUSAL,
      body: { ok: false, error: built.reason, ...(built.fix ? { fix: built.fix } : {}) },
    };
  }

  if (input.record) {
    try {
      await input.record({
        retailer: built.retailer.id,
        product: params.get("p") ?? "",
        page: params.get("page") ?? "",
        at: input.now ?? Date.now(),
      });
    } catch {
      /* A failed count must never fail the click: the visitor is going anyway. */
    }
  }

  return {
    status: 302,
    location: built.url,
    headers: {
      Location: built.url,
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow",
    },
    body: { ok: true, retailer: built.retailer.id },
  };
}

/** The counter key, so a month of clicks is a scan and not a query. */
export const clickKey = (click: { retailer: string; page: string; at: number }) => {
  const month = new Date(click.at).toISOString().slice(0, 7);
  return `clicks:${month}:${click.retailer}:${click.page || "unknown"}`;
};

export type { Retailer };
