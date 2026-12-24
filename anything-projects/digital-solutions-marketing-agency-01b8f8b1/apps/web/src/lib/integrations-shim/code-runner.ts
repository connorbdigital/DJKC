// The exported app has no structured logger; console output is its server log.
/* oxlint-disable no-console */
import { setTimeout as sleep } from 'node:timers/promises';
import { isRecord, messageResponse } from './http';

const JUDGE0_HOST = 'judge0-ce.p.rapidapi.com';
const JUDGE0_SUBMISSIONS_URL = `https://${JUDGE0_HOST}/submissions`;
const POLL_INTERVAL_MS = 1000;
const POLL_TIMEOUT_MS = 100_000;
/** Judge0's waiting states; anything else is final. */
const PENDING_STATUSES = new Set(['In Queue', 'Processing']);

/** Judge0 CE language ids, as Anything mapped them. */
const LANGUAGE_IDS: Record<string, number> = {
  assembly: 45,
  bash: 46,
  basic: 47,
  c: 75,
  'c#': 51,
  'c++': 76,
  'common lisp': 55,
  d: 56,
  elixir: 57,
  erlang: 58,
  fortran: 59,
  go: 60,
  haskell: 61,
  java: 62,
  javascript: 63,
  lua: 64,
  ocaml: 65,
  octave: 66,
  pascal: 67,
  php: 68,
  prolog: 69,
  python: 71,
  ruby: 72,
  rust: 73,
  scala: 81,
  sql: 82,
  swift: 83,
  typescript: 74,
  'visual basic.net': 84,
  perl: 85,
  clojure: 86,
  'f#': 87,
  groovy: 88,
  cobol: 77,
  kotlin: 78,
  'objective-c': 79,
  r: 80,
};

const parseRunRequest = (body: unknown) => {
  if (
    !isRecord(body) ||
    typeof body.code !== 'string' ||
    typeof body.language !== 'string' ||
    (body.stdin !== undefined && typeof body.stdin !== 'string')
  ) {
    return null;
  }
  return {
    code: body.code,
    language: body.language,
    stdin: typeof body.stdin === 'string' ? body.stdin : null,
  };
};

const isFinished = (submission: unknown) =>
  isRecord(submission) &&
  isRecord(submission.status) &&
  typeof submission.status.description === 'string' &&
  !PENDING_STATUSES.has(submission.status.description);

const pollSubmission = async ({
  token,
  headers,
  signal,
}: {
  token: string;
  headers: Record<string, string>;
  signal: AbortSignal;
}) => {
  const deadline = Date.now() + POLL_TIMEOUT_MS;
  while (true) {
    const response = await exportFetch(
      `${JUDGE0_SUBMISSIONS_URL}/${encodeURIComponent(token)}?fields=*`,
      { headers, signal }
    );
    const submission: unknown = await response.json();
    if (isFinished(submission)) {
      return submission;
    }
    if (Date.now() > deadline) {
      throw new Error('Code submission did not finish in time');
    }
    await sleep(POLL_INTERVAL_MS, undefined, { signal });
  }
};

/**
 * `POST /integrations/code-runner` with `{ code, language, stdin? }`. Runs the
 * code on Judge0 CE through RapidAPI, as Anything did, and returns Judge0's
 * full submission (`stdout`, `stderr`, `status`, ...) once it finishes.
 */
export const runCode = async ({
  body,
  apiKey,
  signal,
}: {
  body: unknown;
  apiKey: string;
  signal: AbortSignal;
}) => {
  const parsed = parseRunRequest(body);
  if (!parsed) {
    return messageResponse({ message: 'Invalid Input', status: 400 });
  }
  const languageId = LANGUAGE_IDS[parsed.language.trim().toLowerCase()];
  if (languageId === undefined) {
    return messageResponse({ message: 'Invalid language', status: 400 });
  }
  const headers = {
    'content-type': 'application/json',
    'X-RapidAPI-Key': apiKey,
    'X-RapidAPI-Host': JUDGE0_HOST,
  };
  try {
    const created = await exportFetch(`${JUDGE0_SUBMISSIONS_URL}?fields=*`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        language_id: languageId,
        source_code: parsed.code,
        ...(parsed.stdin !== null && { stdin: parsed.stdin }),
      }),
      signal,
    });
    if (!created.ok) {
      console.error(
        `[integrations] code-runner: Judge0 responded ${created.status}`
      );
      return messageResponse({ message: 'Invalid Input', status: 400 });
    }
    const submission: unknown = await created.json();
    if (!isRecord(submission) || typeof submission.token !== 'string') {
      return Response.json({ error: 'Invalid Input' }, { status: 400 });
    }
    return Response.json(
      await pollSubmission({ token: submission.token, headers, signal })
    );
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }
    console.error('[integrations] code-runner request failed', error);
    return messageResponse({ message: 'Internal Server Error', status: 500 });
  }
};

import { exportFetch as exportFetch } from "../export-server-fetch";
