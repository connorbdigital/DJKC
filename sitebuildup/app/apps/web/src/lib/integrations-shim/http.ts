export type ShimEnv = Readonly<Record<string, string | undefined>>;

export const INTEGRATIONS_SECRET_ENV_VAR =
  'LEGACY_ANYTHING_INTEGRATIONS_SECRET';

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Anything answered client and configuration errors with `{ message }`. */
export const messageResponse = ({
  message,
  status,
}: {
  message: string;
  status: number;
}) => Response.json({ message }, { status });

/** Anything's image routes answered with `{ error }` instead. */
export const errorFieldResponse = ({
  error,
  status,
}: {
  error: string;
  status: number;
}) => Response.json({ error }, { status });

export const readJsonBody = async (request: Request) => {
  try {
    const body: unknown = await request.json();
    return body;
  } catch (_error) {
    return null;
  }
};

export const parseJson = (text: string) => {
  try {
    const parsed: unknown = JSON.parse(text);
    return parsed;
  } catch (_error) {
    return null;
  }
};

/**
 * Builds the message the OpenAI SDK put on its `APIError` (`"<status> <msg>"`),
 * which Anything returned verbatim.
 */
export const getUpstreamErrorMessage = async (response: Response) => {
  const text = await response.text();
  const parsed = parseJson(text);
  const error = isRecord(parsed) ? parsed.error : undefined;
  let detail: string | null;
  if (isRecord(error) && error.message) {
    detail =
      typeof error.message === 'string'
        ? error.message
        : JSON.stringify(error.message);
  } else if (error) {
    detail = JSON.stringify(error);
  } else {
    detail = parsed === null && text ? text : null;
  }
  return detail
    ? `${response.status} ${detail}`
    : `${response.status} status code (no body)`;
};

/**
 * Mirrors the `{ name, status, headers, message }` body Anything returned when the
 * OpenAI SDK threw an `APIError`. Those error classes never set `name`, and
 * their `Headers` instance serialized to `{}`, so both are fixed values here.
 */
export const upstreamErrorResponse = async (response: Response) =>
  Response.json(
    {
      name: 'Error',
      status: response.status,
      headers: {},
      message: await getUpstreamErrorMessage(response),
    },
    { status: response.status }
  );

const encoder = new TextEncoder();

export const textStreamResponse = (chunks: AsyncIterable<string>) =>
  new Response(
    new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const chunk of chunks) {
            controller.enqueue(encoder.encode(chunk));
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    }),
    {
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'no-cache',
      },
    }
  );

/**
 * Yields the `data:` payload of each server-sent event. Hand-rolled rather
 * than pulling in a parser package so the exported app gains no dependencies.
 */
export async function* readServerSentEventData(
  body: ReadableStream<Uint8Array>
): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  while (true) {
    const { done, value } = await reader.read();
    buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
    const events = buffer.split(/\r?\n\r?\n/);
    buffer = done ? '' : (events.pop() ?? '');
    for (const event of events) {
      const data = event
        .split(/\r?\n/)
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.slice('data:'.length).replace(/^ /, ''))
        .join('\n');
      if (data) {
        yield data;
      }
    }
    if (done) {
      return;
    }
  }
}
