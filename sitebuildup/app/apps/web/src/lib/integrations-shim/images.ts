import {
  errorFieldResponse,
  getUpstreamErrorMessage,
  isRecord,
  upstreamErrorResponse,
} from './http';

const OPENAI_IMAGES_URL = 'https://api.openai.com/v1/images/generations';
const FAL_RUN_BASE_URL = 'https://fal.run';
const GEMINI_API_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

const GEMINI_ASPECT_RATIOS = [
  '1:1',
  '2:3',
  '3:2',
  '3:4',
  '4:3',
  '9:16',
  '16:9',
  '21:9',
];
const GEMINI_IMAGE_SIZES = ['1K', '2K', '4K'];

const getPrompt = (url: URL) => url.searchParams.get('prompt')?.trim() || null;

const missingPromptResponse = () =>
  errorFieldResponse({ error: 'prompt is required', status: 400 });

const getPositiveInteger = (url: URL, name: string) => {
  const value = Number.parseInt(url.searchParams.get(name)?.trim() ?? '', 10);
  return Number.isNaN(value) || value <= 0 ? null : value;
};

const roundUpToMultiple = (value: number, multiple: number | null) =>
  multiple ? Math.ceil(value / multiple) * multiple : value;

/**
 * Anything returned hosted image URLs. OpenAI's current image models only
 * return base64, so those come back as data URLs instead.
 */
export const generateOpenAIImage = async ({
  url,
  apiKey,
  model,
  signal,
}: {
  url: URL;
  apiKey: string;
  model: string;
  signal: AbortSignal;
}) => {
  const prompt = getPrompt(url);
  if (!prompt) {
    return missingPromptResponse();
  }
  const upstream = await exportFetch(OPENAI_IMAGES_URL, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ model, prompt, n: 1, size: '1024x1024' }),
    signal,
  });
  // Anything surfaced OpenAI's BadRequestError as `{ error }` and every other
  // APIError in the shared upstream error shape.
  if (upstream.status === 400) {
    return errorFieldResponse({
      error: await getUpstreamErrorMessage(upstream),
      status: 400,
    });
  }
  if (!upstream.ok) {
    return upstreamErrorResponse(upstream);
  }
  const payload: unknown = await upstream.json();
  const images =
    isRecord(payload) && Array.isArray(payload.data) ? payload.data : [];
  const urls = images.flatMap((image) => {
    if (!isRecord(image)) {
      return [];
    }
    if (typeof image.url === 'string') {
      return [image.url];
    }
    if (typeof image.b64_json === 'string') {
      return [`data:image/png;base64,${image.b64_json}`];
    }
    return [];
  });
  return Response.json({ data: urls });
};

export const generateFalImage = async ({
  url,
  apiKey,
  model,
  dimensionMultiple,
  signal,
}: {
  url: URL;
  apiKey: string;
  model: string;
  dimensionMultiple: number | null;
  signal: AbortSignal;
}) => {
  const prompt = getPrompt(url);
  if (!prompt) {
    return missingPromptResponse();
  }
  const width = getPositiveInteger(url, 'width');
  const height = getPositiveInteger(url, 'height');
  const upstream = await exportFetch(`${FAL_RUN_BASE_URL}/${model}`, {
    method: 'POST',
    headers: {
      authorization: `Key ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      prompt,
      ...(width &&
        height && {
          image_size: {
            width: roundUpToMultiple(width, dimensionMultiple),
            height: roundUpToMultiple(height, dimensionMultiple),
          },
        }),
    }),
    signal,
  });
  if (!upstream.ok) {
    // Anything let fal client errors escape the route, so callers saw a bare 500.
    throw new Error(
      `fal request failed: ${await getUpstreamErrorMessage(upstream)}`
    );
  }
  const payload: unknown = await upstream.json();
  const images =
    isRecord(payload) && Array.isArray(payload.images) ? payload.images : [];
  const urls = images.flatMap((image) =>
    isRecord(image) && typeof image.url === 'string' ? [image.url] : []
  );
  if (urls.length === 0) {
    return errorFieldResponse({ error: 'No image url returned', status: 500 });
  }
  return Response.json({ data: urls });
};

const extractFirstGeminiImage = (payload: unknown) => {
  const candidates =
    isRecord(payload) && Array.isArray(payload.candidates)
      ? payload.candidates
      : [];
  for (const candidate of candidates) {
    if (!isRecord(candidate) || !isRecord(candidate.content)) {
      continue;
    }
    const parts = Array.isArray(candidate.content.parts)
      ? candidate.content.parts
      : [];
    for (const part of parts) {
      if (!isRecord(part) || !isRecord(part.inlineData)) {
        continue;
      }
      const { data, mimeType } = part.inlineData;
      if (typeof data === 'string' && data) {
        const type = typeof mimeType === 'string' ? mimeType : 'image/png';
        return `data:${type};base64,${data}`;
      }
    }
  }
  return null;
};

/** Matches the message `@google/genai` threw on a failed request. */
const getGeminiErrorMessage = async (response: Response) => {
  if (response.headers.get('content-type')?.includes('application/json')) {
    return JSON.stringify(await response.json());
  }
  return JSON.stringify({
    error: {
      message: await response.text(),
      code: response.status,
      status: response.statusText,
    },
  });
};

/**
 * Anything uploaded generated images to its CDN; without that CDN the image
 * is returned inline as a data URL. A source `imageUrl` is handed to Gemini
 * as a `fileData` part, exactly as Anything did, so this server never fetches
 * caller-supplied URLs itself.
 */
export const generateGeminiImage = async ({
  url,
  apiKey,
  model,
  signal,
}: {
  url: URL;
  apiKey: string;
  model: string;
  signal: AbortSignal;
}) => {
  const prompt = getPrompt(url);
  if (!prompt) {
    return missingPromptResponse();
  }
  const aspectRatioParam = url.searchParams.get('aspectRatio')?.trim();
  const imageSizeParam = url.searchParams.get('imageSize')?.trim();
  const aspectRatio =
    aspectRatioParam && GEMINI_ASPECT_RATIOS.includes(aspectRatioParam)
      ? aspectRatioParam
      : '1:1';
  const imageSize =
    imageSizeParam && GEMINI_IMAGE_SIZES.includes(imageSizeParam)
      ? imageSizeParam
      : '1K';

  const parts: Array<Record<string, unknown>> = [];
  const imageUrl = url.searchParams.get('imageUrl')?.trim();
  if (imageUrl) {
    let parsed: URL;
    try {
      parsed = new URL(imageUrl);
    } catch (_error) {
      return errorFieldResponse({ error: 'Invalid image URL', status: 400 });
    }
    if (parsed.protocol !== 'https:') {
      return errorFieldResponse({
        error: 'Only HTTPS image URLs are allowed',
        status: 400,
      });
    }
    parts.push({ fileData: { fileUri: imageUrl, mimeType: 'image/*' } });
  }
  parts.push({ text: prompt });

  const upstream = await exportFetch(
    `${GEMINI_API_BASE_URL}/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: 'POST',
      headers: { 'x-goog-api-key': apiKey, 'content-type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: { imageConfig: { aspectRatio, imageSize } },
      }),
      signal,
    }
  );
  if (!upstream.ok) {
    return errorFieldResponse({
      error: await getGeminiErrorMessage(upstream),
      status: 500,
    });
  }
  const image = extractFirstGeminiImage(await upstream.json());
  if (!image) {
    return errorFieldResponse({ error: 'No image was generated', status: 500 });
  }
  return Response.json({ data: [image] });
};

import { exportFetch as exportFetch } from "../export-server-fetch";
