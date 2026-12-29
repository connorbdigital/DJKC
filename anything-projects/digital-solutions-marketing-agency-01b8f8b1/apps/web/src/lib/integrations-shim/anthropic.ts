import { type ChatMessage, type ChatRequest, getMessageText } from './chat';
import {
  isRecord,
  parseJson,
  readServerSentEventData,
  textStreamResponse,
  upstreamErrorResponse,
} from './http';

const ANTHROPIC_MESSAGES_URL = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_VERSION = '2023-06-01';
const MAX_OUTPUT_TOKENS = 8192;

type AnthropicContentBlock =
  | { type: 'text'; text: string }
  | {
      type: 'image';
      source:
        | { type: 'base64'; media_type: string; data: string }
        | { type: 'url'; url: string };
    };

type AnthropicMessage = {
  role: 'user' | 'assistant';
  content: AnthropicContentBlock[];
};

const toImageBlock = (url: string): AnthropicContentBlock => {
  const dataUrl = /^data:([^;,]+);base64,(.*)$/s.exec(url);
  if (dataUrl?.[1] && dataUrl[2] !== undefined) {
    return {
      type: 'image',
      source: { type: 'base64', media_type: dataUrl[1], data: dataUrl[2] },
    };
  }
  return { type: 'image', source: { type: 'url', url } };
};

const toContentBlocks = (
  content: ChatMessage['content']
): AnthropicContentBlock[] =>
  typeof content === 'string'
    ? [{ type: 'text', text: content }]
    : content.map((part) =>
        part.type === 'text'
          ? { type: 'text', text: part.text }
          : toImageBlock(part.image_url.url)
      );

/**
 * Anthropic takes system prompts as a separate field and expects user and
 * assistant turns to alternate, so consecutive same-role messages are merged.
 */
export const toAnthropicMessages = (messages: ChatMessage[]) => {
  const system = messages
    .filter((message) => message.role === 'system')
    .map((message) => getMessageText(message.content))
    .join('\n\n');
  const turns: AnthropicMessage[] = [];
  for (const message of messages) {
    if (message.role === 'system') {
      continue;
    }
    const blocks = toContentBlocks(message.content);
    const previous = turns.at(-1);
    if (previous && previous.role === message.role) {
      previous.content.push(...blocks);
    } else {
      turns.push({ role: message.role, content: blocks });
    }
  }
  return { system, messages: turns };
};

/** Anthropic tool names must match ^[a-zA-Z0-9_-]{1,64}$. */
const toToolName = (name: string) =>
  name.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64) || 'structured_output';

const FINISH_REASONS: Record<string, string> = {
  end_turn: 'stop',
  stop_sequence: 'stop',
  tool_use: 'stop',
  max_tokens: 'length',
};

const extractContent = (blocks: unknown) => {
  if (!Array.isArray(blocks)) {
    return '';
  }
  const toolUse = blocks.find(
    (block) => isRecord(block) && block.type === 'tool_use'
  );
  if (isRecord(toolUse)) {
    return JSON.stringify(toolUse.input ?? {});
  }
  return blocks
    .map((block) =>
      isRecord(block) && block.type === 'text' && typeof block.text === 'string'
        ? block.text
        : ''
    )
    .join('');
};

const getNumber = (record: Record<string, unknown>, key: string) => {
  const value = record[key];
  return typeof value === 'number' ? value : 0;
};

/** Shapes an Anthropic message like the OpenAI chat completion Anything returned. */
export const toChatCompletion = (payload: unknown, model: string) => {
  const message = isRecord(payload) ? payload : {};
  const content = extractContent(message.content);
  const usage = isRecord(message.usage) ? message.usage : {};
  const promptTokens = getNumber(usage, 'input_tokens');
  const completionTokens = getNumber(usage, 'output_tokens');
  const stopReason =
    typeof message.stop_reason === 'string' ? message.stop_reason : 'end_turn';
  return {
    id: typeof message.id === 'string' ? message.id : null,
    object: 'chat.completion',
    created: Math.floor(Date.now() / 1000),
    model: typeof message.model === 'string' ? message.model : model,
    provider: 'anthropic',
    choices: [
      {
        index: 0,
        message: { role: 'assistant', content },
        logprobs: null,
        finish_reason: FINISH_REASONS[stopReason] ?? stopReason,
      },
    ],
    usage: {
      prompt_tokens: promptTokens,
      completion_tokens: completionTokens,
      total_tokens: promptTokens + completionTokens,
    },
    result: content,
    status: true,
  };
};

async function* anthropicStreamText(body: ReadableStream<Uint8Array>) {
  for await (const data of readServerSentEventData(body)) {
    const event = parseJson(data);
    if (!isRecord(event)) {
      continue;
    }
    if (event.type === 'error') {
      const message =
        isRecord(event.error) && typeof event.error.message === 'string'
          ? event.error.message
          : 'Anthropic stream error';
      throw new Error(message);
    }
    if (event.type !== 'content_block_delta' || !isRecord(event.delta)) {
      continue;
    }
    const { delta } = event;
    if (delta.type === 'text_delta' && typeof delta.text === 'string') {
      yield delta.text;
    } else if (
      delta.type === 'input_json_delta' &&
      typeof delta.partial_json === 'string'
    ) {
      yield delta.partial_json;
    }
  }
}

export const callAnthropicChat = async ({
  apiKey,
  model,
  chat,
  signal,
}: {
  apiKey: string;
  model: string;
  chat: ChatRequest;
  signal: AbortSignal;
}) => {
  const { system, messages } = toAnthropicMessages(chat.messages);
  // Forcing a single tool call is the most portable way to get output that
  // matches a JSON schema from the Messages API.
  const toolName = chat.jsonSchema ? toToolName(chat.jsonSchema.name) : null;
  const upstream = await exportFetch(ANTHROPIC_MESSAGES_URL, {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': ANTHROPIC_VERSION,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model,
      max_tokens: MAX_OUTPUT_TOKENS,
      ...(system && { system }),
      messages,
      ...(chat.jsonSchema &&
        toolName && {
          tools: [
            {
              name: toolName,
              description: 'Respond with data matching this JSON schema.',
              input_schema: chat.jsonSchema.schema,
            },
          ],
          tool_choice: { type: 'tool', name: toolName },
        }),
      ...(chat.stream && { stream: true }),
    }),
    signal,
  });
  if (!upstream.ok) {
    return upstreamErrorResponse(upstream);
  }
  if (chat.stream && upstream.body) {
    return textStreamResponse(anthropicStreamText(upstream.body));
  }
  const payload: unknown = await upstream.json();
  return Response.json(toChatCompletion(payload, model));
};

import { exportFetch as exportFetch } from "../export-server-fetch";
