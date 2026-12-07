/**
 * Preview protection, decided once and written down.
 *
 * The finding: the `djkc` project carries `ssoProtection:
 * all_except_custom_domains`, so every preview answers a stranger — and a
 * headless browser — with a Vercel login screen. That is *right*; an unfinished
 * deployment should not be readable by anyone who guesses a URL. The thing that
 * was wrong was the job that photographs pages having no way through, so it
 * either filed a picture of a login screen or filed nothing.
 *
 * **The decision: protection stays on, and the one job that needs through gets a
 * secret.** Not the other way round, for three reasons —
 *
 *  1. Turning protection off for convenience is a decision that gets made once
 *     and never revisited, and every preview since is public.
 *  2. A bypass secret is scoped to automation, is revocable in one click, and
 *     its absence fails closed: no secret, no header, and the job reports the
 *     login wall exactly as it does today.
 *  3. The secret is only ever sent to hosts this repository owns. A function
 *     that will attach an authentication header to any URL handed to it is a
 *     credential leak with a friendly interface.
 *
 * The header Vercel documents is `x-vercel-protection-bypass`. The value is
 * never logged, never written into a manifest, and never included in an error
 * message — only its presence is ever mentioned.
 */

/** Hosts this repository deploys. A bypass header for any other host is a leak. */
export const OWN_HOSTS = [
  "djkc", // matched below by suffix, see isOwnHost
  "ecommerce-two-psi-13.vercel.app",
  "studio-connorbdigital.vercel.app",
  "kaysie.sitebuildup.co.uk",
  "sitebuildup.co.uk",
] as const;

const HOST_SUFFIXES = ["-connorbdigital.vercel.app", ".vercel.app"];

/**
 * Is this a host the repository owns?
 *
 * Deliberately narrow: our own domains, and Vercel preview aliases that belong to
 * this account (they carry `-connorbdigital` or the two production aliases). A
 * generic `*.vercel.app` would match somebody else's deployment, which is exactly
 * the mistake this function exists to prevent.
 */
export function isOwnHost(url: string): boolean {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return false;
  }
  if (!host) return false;
  if (OWN_HOSTS.includes(host as (typeof OWN_HOSTS)[number])) return true;
  if (host === "sitebuildup.co.uk" || host === "www.sitebuildup.co.uk" || host === "kaysie.sitebuildup.co.uk") return true;
  if (host.endsWith("-connorbdigital.vercel.app")) return true;
  /* The two production aliases, named rather than pattern-matched: a wildcard
     here would send the secret to any deployment on the platform. */
  return HOST_SUFFIXES.includes(".vercel.app") && ["studio-connorbdigital.vercel.app", "ecommerce-two-psi-13.vercel.app"].includes(host);
}

/** The secret, if the environment has one. Trimmed, and never defaulted to a guess. */
export function bypassSecret(env: Record<string, string | undefined> = process.env): string {
  return (env.VERCEL_AUTOMATION_BYPASS_SECRET ?? "").trim();
}

/**
 * The headers to send, for this URL.
 *
 * Empty when there is no secret, empty when the host is not ours, and otherwise
 * exactly one header. `x-vercel-set-bypass-cookie` is included because Vercel
 * uses it to turn the header into a cookie for the rest of the session, which is
 * what makes a page with subresources render rather than redirect.
 */
export function protectionHeaders(
  url: string,
  env: Record<string, string | undefined> = process.env
): Record<string, string> {
  const secret = bypassSecret(env);
  if (!secret) return {};
  if (!isOwnHost(url)) return {};
  return {
    "x-vercel-protection-bypass": secret,
    "x-vercel-set-bypass-cookie": "true",
  };
}

/** One sentence for a log line, about the secret and never containing it. */
export function describeProtection(url: string, env: Record<string, string | undefined> = process.env): string {
  const headers = protectionHeaders(url, env);
  if (Object.keys(headers).length) return `using the protection bypass for ${new URL(url).hostname}`;
  if (!bypassSecret(env)) return "no VERCEL_AUTOMATION_BYPASS_SECRET, so a protected page will answer a login screen";
  return `${new URL(url).hostname} is not a host this repository owns, so no bypass header is sent`;
}

/**
 * Is this a login wall rather than the page?
 *
 * The final URL after the redirects tells the truth: Vercel sends a stranger to
 * `vercel.com/login`, Google to `accounts.google.com`, and a WordPress site to
 * `wp-login.php`. The title check catches a wall that renders on the same host.
 */
export function isLoginWall(finalUrl: string, title = ""): boolean {
  return (
    /vercel\.com\/login/i.test(finalUrl) ||
    /accounts\.google\.com/i.test(finalUrl) ||
    /\/login\?|\/wp-login\.php|\/signin/i.test(finalUrl) ||
    /sign in to|log in to|sign in –|login –/i.test(title)
  );
}
