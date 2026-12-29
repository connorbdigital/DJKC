// The exported app has no structured logger; console output is its server log.
/* oxlint-disable no-console */
import { isRecord, messageResponse, upstreamErrorResponse } from './http';

const OPENAI_MODERATIONS_URL = 'https://api.openai.com/v1/moderations';

const isModerationInput = (value: unknown) =>
  (typeof value === 'string' && value.length > 0) ||
  (Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => typeof item === 'string'));

/** Like Anything, no `model` is sent so OpenAI's default moderation model applies. */
export const moderateText = async ({
  body,
  apiKey,
  signal,
}: {
  body: unknown;
  apiKey: string;
  signal: AbortSignal;
}) => {
  if (!isRecord(body) || !isModerationInput(body.input)) {
    return messageResponse({ message: 'Invalid Input', status: 400 });
  }
  const upstream = await exportFetch(OPENAI_MODERATIONS_URL, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ input: body.input }),
    signal,
  });
  if (!upstream.ok) {
    return upstreamErrorResponse(upstream);
  }
  return Response.json(await upstream.json());
};

const buildSubpath = (subpath: string[]) =>
  subpath.map((segment) => encodeURIComponent(segment)).join('/');

/**
 * Anything redirected keyless public APIs instead of proxying them
 * (`NextResponse.redirect`, which defaults to 307).
 */
export const redirectToPublicApi = ({
  request,
  baseUrl,
  subpath,
}: {
  request: Request;
  baseUrl: string;
  subpath: string[];
}) => {
  const path = buildSubpath(subpath);
  const target = `${baseUrl}${path ? `/${path}` : ''}${new URL(request.url).search}`;
  return Response.redirect(target, 307);
};

const readForwardedBody = async ({
  request,
  bodyKind,
}: {
  request: Request;
  bodyKind: 'text' | 'multipart';
}) => {
  if (!request.body) {
    return null;
  }
  return bodyKind === 'multipart' ? request.formData() : request.text();
};

/**
 * Forwards to RapidAPI the way Anything did: the catalogue's static headers plus
 * the RapidAPI credentials (the caller's own headers are not forwarded), the
 * body as text or re-encoded form data, rate-limit responses passed through
 * untouched and any other failure reported as a generic 500.
 */
export const proxyRapidApi = async ({
  request,
  apiKey,
  rapidApiSlug,
  headers,
  bodyKind,
  subpath,
  signal,
}: {
  request: Request;
  apiKey: string;
  rapidApiSlug: string;
  headers: Record<string, string>;
  bodyKind: 'text' | 'multipart';
  subpath: string[];
  signal: AbortSignal;
}) => {
  const host = `${rapidApiSlug}.p.rapidapi.com`;
  const target = `https://${host}/${buildSubpath(subpath)}${new URL(request.url).search}`;
  let upstream: Response;
  try {
    upstream = await exportFetch(target, {
      method: request.method,
      headers: {
        ...headers,
        'X-RapidAPI-Key': apiKey,
        'X-RapidAPI-Host': host,
      },
      body: await readForwardedBody({ request, bodyKind }),
      signal,
    });
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }
    console.error('[integrations] RapidAPI request failed', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
  if (!upstream.ok && upstream.status !== 429) {
    console.error(
      `[integrations] RapidAPI ${rapidApiSlug} responded ${upstream.status}`
    );
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
  const contentType = upstream.headers.get('content-type');
  return new Response(upstream.body, {
    status: upstream.status,
    headers: contentType ? { 'content-type': contentType } : {},
  });
};

import { exportFetch as exportFetch } from "../export-server-fetch";
