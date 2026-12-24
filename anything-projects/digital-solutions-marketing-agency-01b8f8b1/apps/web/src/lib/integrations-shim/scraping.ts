// The exported app has no structured logger; console output is its server log.
/* oxlint-disable no-console */
import {
  BlockedUrlError,
  fetchPublicUrl,
  readLimitedBytes,
  TooLargeError,
} from '../public-fetch';
import { htmlToText } from './html-to-text';
import { isRecord, messageResponse, type ShimEnv } from './http';
import { SCRAPER_API_KEY_ENV_VAR } from './registry';

const SCRAPER_API_URL = 'https://api.scraperapi.com/';
const MAX_RESPONSE_BYTES = 10 * 1024 * 1024;
const FETCH_HEADERS = {
  'user-agent': 'Mozilla/5.0 (compatible; web-scraping-integration/1.0)',
  accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
};

/** Anything accepted bare hosts like `example.com`. */
const ensureHttp = (url: string) =>
  url.startsWith('http') ? url : `https://${url}`;

const parseScrapeRequest = (body: unknown) => {
  if (!isRecord(body) || typeof body.url !== 'string') {
    return null;
  }
  try {
    const url = new URL(ensureHttp(body.url.trim()));
    return { url, getText: Boolean(body.getText) };
  } catch (_error) {
    return null;
  }
};

/** Same request Anything made: ScraperAPI renders JavaScript before returning HTML. */
const fetchWithScraperApi = ({
  url,
  apiKey,
  signal,
}: {
  url: URL;
  apiKey: string;
  signal: AbortSignal;
}) => {
  const target = new URL(SCRAPER_API_URL);
  target.searchParams.set('api_key', apiKey);
  target.searchParams.set('url', url.toString());
  target.searchParams.set('render', 'true');
  return exportFetch(target, { signal });
};

/**
 * `POST /integrations/web-scraping/post` with `{ url, getText }`. Returns the
 * page as `text/html`, or as `text/plain` when `getText` is set, like
 * Anything. With `SCRAPER_API_KEY` it goes through ScraperAPI as Anything
 * did; without it the page is fetched directly from this server, which does
 * not run the page's JavaScript and may be blocked by bot protection.
 */
export const scrapeWebPage = async ({
  body,
  env,
  signal,
}: {
  body: unknown;
  env: ShimEnv;
  signal: AbortSignal;
}) => {
  const parsed = parseScrapeRequest(body);
  if (!parsed) {
    return messageResponse({ message: 'Invalid Input', status: 400 });
  }
  const apiKey = env[SCRAPER_API_KEY_ENV_VAR];
  let upstream: Response;
  try {
    upstream = apiKey
      ? await fetchWithScraperApi({ url: parsed.url, apiKey, signal })
      : await fetchPublicUrl({
          url: parsed.url,
          headers: FETCH_HEADERS,
          signal,
        });
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }
    if (error instanceof BlockedUrlError) {
      console.warn(`[integrations] web-scraping: ${error.message}`);
      return messageResponse({ message: 'Invalid Input', status: 400 });
    }
    console.error('[integrations] web-scraping request failed', error);
    return messageResponse({ message: 'Internal Server Error', status: 500 });
  }
  if (!upstream.ok) {
    console.error(
      `[integrations] web-scraping: ${apiKey ? 'ScraperAPI' : parsed.url.host} responded ${upstream.status}`
    );
    upstream.body?.cancel().catch((error: unknown) => {
      console.warn(
        '[integrations] web-scraping: could not discard body',
        error
      );
    });
    return messageResponse({ message: 'Internal Server Error', status: 500 });
  }
  let html: string;
  try {
    html = (
      await readLimitedBytes({
        body: upstream.body,
        maxBytes: MAX_RESPONSE_BYTES,
      })
    ).toString('utf8');
  } catch (error) {
    if (!(error instanceof TooLargeError)) {
      throw error;
    }
    console.error(`[integrations] web-scraping: ${error.message}`);
    return messageResponse({ message: 'Internal Server Error', status: 500 });
  }
  return new Response(parsed.getText ? htmlToText(html) : html, {
    headers: {
      'content-type': parsed.getText ? 'text/plain' : 'text/html',
    },
  });
};

import { exportFetch as exportFetch } from "../export-server-fetch";
