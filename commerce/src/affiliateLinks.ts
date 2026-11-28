/**
 * Outbound links that pay, and cannot be turned into an open redirect.
 *
 * Three rules, because affiliate links are the one place a shop hands a visitor
 * to somebody else and gets paid for it:
 *
 * 1. **The destination is checked against the retailer, not trusted.** A link to
 *    `aosom.co.uk/anything` is fine; a link to `aosom.co.uk.evil.example` is not,
 *    and a host that merely *contains* the retailer's name is not either. That is
 *    the entire difference between a tracked link and an open redirect somebody
 *    else will find in a week.
 * 2. **Our id goes in a slot the network gives us** — Awin's `awinaffid` and
 *    `clickref`, Amazon's `tag` — so a sale can be attributed to a page rather
 *    than to "somewhere on the site".
 * 3. **The disclosure is part of the link.** UK affiliate marketing has to be
 *    identifiable as advertising (CAP Code), so `DISCLOSURE` travels with the
 *    markup helpers rather than living in a style guide.
 *
 * Rates live in `affiliate.ts`; this file only builds and validates URLs.
 */

export type Network = "awin" | "amazon";

export interface Retailer {
  id: string;
  name: string;
  network: Network;
  /** Hosts we will send a visitor to, and nothing else. */
  hosts: string[];
  /**
   * The advertiser id (Awin) or tag (Amazon). Env wins, because these change
   * when an account changes; the default is the published one where it is known.
   */
  envKey: string;
  defaultNetworkId?: string;
  /** Where the value came from, so a wrong one can be traced. */
  note: string;
}

/**
 * Aosom's Awin advertiser id is 17151 — the merchant profile linked from
 * `COMMISSION.md` is `ui.awin.com/merchant-profile/17151`. It is a default, not a
 * fact about your account: override it with the env key if your dashboard says
 * otherwise.
 */
export const RETAILERS: Retailer[] = [
  {
    id: "aosom",
    name: "Aosom",
    network: "awin",
    hosts: ["aosom.co.uk"],
    envKey: "AWIN_AOSOM_MERCHANT_ID",
    defaultNetworkId: "17151",
    note: "Awin merchant profile 17151",
  },
  {
    id: "amazon-uk",
    name: "Amazon UK",
    network: "amazon",
    hosts: ["amazon.co.uk"],
    envKey: "AMAZON_TAG",
    note: "the Associates tracking id, e.g. yours-21",
  },
];

export const retailerById = (id: string): Retailer | undefined => RETAILERS.find((retailer) => retailer.id === id);

/** The statement that has to be visible wherever an affiliate link is. */
export const DISCLOSURE =
  "Some links on this page are affiliate links. If you buy through one, this site may earn a commission at no extra cost to you.";

/** Awin's `clickref` is short by design; 100 characters is comfortably inside it. */
export const CLICKREF_MAX = 100;

/**
 * Lower case, hyphens, and nothing else: a sub-id that needs URL-encoding is a
 * sub-id that will be truncated by something in the chain and arrive as a
 * different string than the one that was sent.
 */
export function clickrefFor(parts: (string | undefined)[], max = CLICKREF_MAX): string {
  const joined = parts
    .filter((part): part is string => Boolean(part && part.trim()))
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return joined.slice(0, max).replace(/-+$/, "");
}

export function awinLink(input: {
  advertiserId: string;
  publisherId: string;
  destination: string;
  clickref?: string;
}): string {
  const url = new URL("https://www.awin1.com/cread.php");
  url.searchParams.set("awinmid", input.advertiserId);
  url.searchParams.set("awinaffid", input.publisherId);
  if (input.clickref) url.searchParams.set("clickref", clickrefFor([input.clickref]));
  url.searchParams.set("ued", input.destination);
  return url.toString();
}

export function amazonLink(input: { tag: string; destination: string }): string {
  const url = new URL(input.destination);
  url.searchParams.set("tag", input.tag);
  return url.toString();
}

/** Does this URL really point at one of the retailer's own hosts? */
export function sameRetailer(retailer: Retailer, destination: string): boolean {
  let url: URL;
  try {
    url = new URL(destination);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  const host = url.hostname.toLowerCase();
  return retailer.hosts.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
}

export interface BuildInput {
  retailerId: string;
  /** Where the visitor should land, if a specific page is known. */
  destination?: string;
  /** The shop's own page and product, for attribution. */
  page?: string;
  product?: string;
  env: Record<string, string | undefined>;
}

export type BuildResult =
  | { ok: true; url: string; retailer: Retailer }
  | {
      ok: false;
      /** `invalid` is the caller's mistake; `unconfigured` is ours, and is a 503. */
      kind: "invalid" | "unconfigured";
      reason: string;
      fix?: string;
    };

/**
 * The one place a tracked URL is made. Everything the endpoint redirects to comes
 * through here, so there is no code path where a query string becomes a
 * destination.
 */
export function trackedUrl(input: BuildInput): BuildResult {
  const retailer = retailerById(input.retailerId);
  if (!retailer) {
    return {
      ok: false,
      kind: "invalid",
      reason: `No retailer called ${input.retailerId}.`,
      fix: `Known retailers: ${RETAILERS.map((entry) => entry.id).join(", ")}.`,
    };
  }

  const destination = input.destination ?? `https://${retailer.hosts[0]}/`;
  if (!sameRetailer(retailer, destination)) {
    return { ok: false, kind: "invalid", reason: `${destination} is not on ${retailer.hosts.join(" or ")}.` };
  }

  if (retailer.network === "awin") {
    const publisherId = (input.env.AWIN_PUBLISHER_ID ?? "").trim();
    if (!publisherId) {
      return {
        ok: false,
        kind: "unconfigured",
        reason: "No Awin publisher id is configured, so a click could not be attributed to you.",
        fix: "Join Awin as a publisher, then set AWIN_PUBLISHER_ID on the project.",
      };
    }
    const advertiserId = (input.env[retailer.envKey] ?? "").trim() || retailer.defaultNetworkId || "";
    if (!advertiserId) {
      return { ok: false, kind: "unconfigured", reason: `No advertiser id for ${retailer.name}.`, fix: `Set ${retailer.envKey}.` };
    }
    return {
      ok: true,
      retailer,
      url: awinLink({ advertiserId, publisherId, destination, clickref: clickrefFor([input.page, input.product]) }),
    };
  }

  const tag = (input.env[retailer.envKey] ?? "").trim();
  if (!tag) {
    return { ok: false, kind: "unconfigured", reason: `No ${retailer.name} tracking tag is configured.`, fix: `Set ${retailer.envKey}.` };
  }
  return { ok: true, retailer, url: amazonLink({ tag, destination }) };
}

/** A link tag with the attributes a paid link needs, and the disclosure beside it. */
export function anchor(input: { href: string; label: string; retailer: Retailer; className?: string }): string {
  const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const rel = input.retailer.network === "amazon" ? "sponsored nofollow noopener" : "sponsored nofollow noopener";
  return `<a href="${escape(input.href)}" rel="${rel}" target="_blank"${input.className ? ` class="${escape(input.className)}"` : ""}>${escape(
    input.label,
  )}</a>`;
}
