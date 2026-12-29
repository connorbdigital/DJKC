import {
  isRecord,
  parseJson,
  readServerSentEventData,
  textStreamResponse,
  upstreamErrorResponse,
} from './http';
import { OPENAI_COMPATIBLE_BASE_URLS } from './registry';

export type ChatContentPart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string } };

export type ChatMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string | ChatContentPart[];
};

export type ChatRequest = {
  messages: ChatMessage[];
  jsonSchema: { name: string; schema: unknown } | null;
  stream: boolean;
};

const CHAT_ROLES = ['system', 'user', 'assistant'] as const;

const isChatRole = (value: unknown): value is ChatMessage['role'] =>
  CHAT_ROLES.some((role) => role === value);

const parseContentPart = (value: unknown): ChatContentPart | null => {
  if (!isRecord(value)) {
    return null;
  }
  if (value.type === 'text' && typeof value.text === 'string') {
    return { type: 'text', text: value.text };
  }
  if (value.type !== 'image_url') {
    return null;
  }
  // Anything accepted both `image_url: "..."` and `image_url: { url: "..." }`.
  const imageUrl = value.image_url;
  if (typeof imageUrl === 'string') {
    return { type: 'image_url', image_url: { url: imageUrl } };
  }
  if (isRecord(imageUrl) && typeof imageUrl.url === 'string') {
    return { type: 'image_url', image_url: { url: imageUrl.url } };
  }
  return null;
};

const parseMessage = (value: unknown): ChatMessage | null => {
  if (!isRecord(value) || !isChatRole(value.role)) {
    return null;
  }
  if (typeof value.content === 'string') {
    return { role: value.role, content: value.content };
  }
  if (!Array.isArray(value.content)) {
    return null;
  }
  const parts = value.content.map(parseContentPart);
  const validParts = parts.filter((part) => part !== null);
  if (validParts.length !== parts.length) {
    return null;
  }
  return { role: value.role, content: validParts };
};

/**
 * Accepts the body contract Anything's chat integrations documented:
 * `{ messages, system_prompt?, json_schema?: { name, schema }, stream? }`.
 */
export const parseChatRequest = (body: unknown): ChatRequest | null => {
  if (!isRecord(body) || !Array.isArray(body.messages)) {
    return null;
  }
  const messages = body.messages.map(parseMessage);
  const validMessages = messages.filter((message) => message !== null);
  if (validMessages.length === 0 || validMessages.length !== messages.length) {
    return null;
  }
  if (typeof body.system_prompt === 'string' && body.system_prompt) {
    validMessages.unshift({ role: 'system', content: body.system_prompt });
  }

  let jsonSchema: ChatRequest['jsonSchema'] = null;
  if (body.json_schema !== undefined && body.json_schema !== null) {
    const { json_schema: rawSchema } = body;
    if (!isRecord(rawSchema) || typeof rawSchema.name !== 'string') {
      return null;
    }
    jsonSchema = { name: rawSchema.name, schema: rawSchema.schema ?? {} };
  }

  return { messages: validMessages, jsonSchema, stream: body.stream === true };
};

export const getMessageText = (content: ChatMessage['content']) =>
  typeof content === 'string'
    ? content
    : content.map((part) => (part.type === 'text' ? part.text : '')).join('');

/**
 * Anything returned `choices[0]?.message.content` as `result`: absent when there
 * is no choice, and passed through as-is (including null) otherwise.
 */
const extractCompletionResult = (payload: unknown) => {
  if (!isRecord(payload) || !Array.isArray(payload.choices)) {
    return undefined;
  }
  const [firstChoice] = payload.choices;
  if (!isRecord(firstChoice)) {
    return undefined;
  }
  return isRecord(firstChoice.message)
    ? firstChoice.message.content
    : undefined;
};

async function* openAIStreamText(body: ReadableStream<Uint8Array>) {
  for await (const data of readServerSentEventData(body)) {
    if (data === '[DONE]') {
      return;
    }
    const chunk = parseJson(data);
    if (!isRecord(chunk) || !Array.isArray(chunk.choices)) {
      continue;
    }
    const [firstChoice] = chunk.choices;
    if (
      isRecord(firstChoice) &&
      isRecord(firstChoice.delta) &&
      typeof firstChoice.delta.content === 'string' &&
      firstChoice.delta.content
    ) {
      yield firstChoice.delta.content;
    }
  }
}

/**
 * Calls any provider exposing an OpenAI-compatible `/chat/completions`
 * endpoint and reshapes the result the way Anything did: the upstream
 * completion plus `provider`, `result` and `status` fields, or a plain-text
 * stream of content deltas when `stream` is set.
 */
export const callOpenAICompatibleChat = async ({
  baseUrl,
  apiKey,
  model,
  provider,
  chat,
  signal,
}: {
  baseUrl: string;
  apiKey: string;
  model: string;
  provider: string;
  chat: ChatRequest;
  signal: AbortSignal;
}) => {
  const upstream = await exportFetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: chat.messages,
      ...(chat.jsonSchema && {
        response_format: { type: 'json_schema', json_schema: chat.jsonSchema },
      }),
      ...(chat.stream && { stream: true }),
    }),
    signal,
  });
  if (!upstream.ok) {
    return upstreamErrorResponse(upstream);
  }
  if (chat.stream && upstream.body) {
    return textStreamResponse(openAIStreamText(upstream.body));
  }
  const payload: unknown = await upstream.json();
  return Response.json({
    ...(isRecord(payload) ? payload : {}),
    provider,
    result: extractCompletionResult(payload),
    status: true,
  });
};

/**
 * Anything called OpenAI directly for gpt-vision and returned the completion
 * untouched, without streaming, JSON schema or the extra `result` fields.
 */
export const callVisionChat = async ({
  apiKey,
  model,
  messages,
  signal,
}: {
  apiKey: string;
  model: string;
  messages: ChatMessage[];
  signal: AbortSignal;
}) => {
  const upstream = await exportFetch(
    `${OPENAI_COMPATIBLE_BASE_URLS.openai}/chat/completions`,
    {
      method: 'POST',
      headers: {
        authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json',
      },
      // Reasoning models reject max_tokens, and their reasoning counts
      // towards the limit, so leave room beyond Anything's 4096 output tokens.
      body: JSON.stringify({ model, messages, max_completion_tokens: 16384 }),
      signal,
    }
  );
  if (!upstream.ok) {
    return upstreamErrorResponse(upstream);
  }
  return Response.json(await upstream.json());
};

import { exportFetch as exportFetch } from "../export-server-fetch";
