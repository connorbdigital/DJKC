// The exported app has no structured logger; console output is its server log.
/* oxlint-disable no-console */
import sharp from 'sharp';
import { callAnthropicChat } from './anthropic';
import { callOpenAICompatibleChat, type ChatRequest } from './chat';
import { isRecord, messageResponse, parseJson, type ShimEnv } from './http';
import {
  isUsableQuad,
  type Point,
  type Quad,
  type RawImage,
  warpQuad,
} from './perspective';
import {
  OPENAI_COMPATIBLE_BASE_URLS,
  SCAN_DOCUMENT_PROVIDERS,
} from './registry';

const PREVIEW_MAX_SIDE = 1024;
const OUTPUT_MAX_SIDE = 2500;
const JPEG_QUALITY = 90;

const CORNERS = ['topLeft', 'topRight', 'bottomRight', 'bottomLeft'] as const;

const POINT_SCHEMA = {
  type: 'object',
  properties: { x: { type: 'number' }, y: { type: 'number' } },
  required: ['x', 'y'],
  additionalProperties: false,
};

const OUTLINE_SCHEMA = {
  name: 'document_outline',
  schema: {
    type: 'object',
    properties: {
      found: { type: 'boolean' },
      ...Object.fromEntries(CORNERS.map((corner) => [corner, POINT_SCHEMA])),
    },
    required: ['found', ...CORNERS],
    additionalProperties: false,
  },
};

const OUTLINE_PROMPT = `Find the main document, page, receipt or card in this photo. Return the pixel-precise positions of its four corners as fractions of the image size: x from 0 (left edge) to 1 (right edge), y from 0 (top edge) to 1 (bottom edge). topLeft, topRight, bottomRight and bottomLeft are the corners as they appear in the image. Set found to false if there is no document.`;

const toPoint = (value: unknown, image: RawImage): Point | null => {
  if (
    !isRecord(value) ||
    typeof value.x !== 'number' ||
    typeof value.y !== 'number' ||
    value.x < 0 ||
    value.x > 1 ||
    value.y < 0 ||
    value.y > 1
  ) {
    return null;
  }
  return { x: value.x * image.width, y: value.y * image.height };
};

/** Validates the model's answer and scales it to the full-size image. */
export const parseOutline = (value: unknown, image: RawImage): Quad | null => {
  if (!isRecord(value) || value.found !== true) {
    return null;
  }
  const topLeft = toPoint(value.topLeft, image);
  const topRight = toPoint(value.topRight, image);
  const bottomRight = toPoint(value.bottomRight, image);
  const bottomLeft = toPoint(value.bottomLeft, image);
  if (!topLeft || !topRight || !bottomRight || !bottomLeft) {
    return null;
  }
  const quad = { topLeft, topRight, bottomRight, bottomLeft };
  return isUsableQuad({ quad, width: image.width, height: image.height })
    ? quad
    : null;
};

const askForOutline = async ({
  env,
  previewDataUrl,
  signal,
}: {
  env: ShimEnv;
  previewDataUrl: string;
  signal: AbortSignal;
}) => {
  const configured = SCAN_DOCUMENT_PROVIDERS.find(({ envVar }) => env[envVar]);
  const apiKey = configured ? env[configured.envVar] : undefined;
  if (!configured || !apiKey) {
    return null;
  }
  const chat: ChatRequest = {
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: OUTLINE_PROMPT },
          { type: 'image_url', image_url: { url: previewDataUrl } },
        ],
      },
    ],
    jsonSchema: OUTLINE_SCHEMA,
    stream: false,
  };
  const { provider, model } = configured;
  let response: Response;
  try {
    response =
      provider === 'anthropic'
        ? await callAnthropicChat({ apiKey, model, chat, signal })
        : await callOpenAICompatibleChat({
            baseUrl: OPENAI_COMPATIBLE_BASE_URLS[provider],
            apiKey,
            model,
            provider,
            chat,
            signal,
          });
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }
    console.error(
      `[integrations] scan-document: ${provider} request failed; returning the photo uncropped`,
      error
    );
    return null;
  }
  const payload: unknown = await response.json();
  if (!response.ok) {
    console.error(
      `[integrations] scan-document: ${provider} responded ${response.status}; returning the photo uncropped`,
      payload
    );
    return null;
  }
  const result = isRecord(payload) ? payload.result : null;
  return typeof result === 'string' ? parseJson(result) : null;
};

const decodeImage = async (input: Buffer) => {
  try {
    // rotate() applies the EXIF orientation phone cameras record.
    const { data, info } = await sharp(input)
      .rotate()
      .removeAlpha()
      .toColourspace('srgb')
      .raw()
      .toBuffer({ resolveWithObject: true });
    const image: RawImage = {
      data,
      width: info.width,
      height: info.height,
      channels: info.channels,
    };
    return image;
  } catch (_error) {
    return null;
  }
};

/** Decoded images are always 3-channel sRGB (see decodeImage). */
const encodeImage = (image: RawImage) =>
  sharp(image.data, {
    raw: { width: image.width, height: image.height, channels: 3 },
  });

const readImageField = async (request: Request) => {
  try {
    const form = await request.formData();
    const image = form.get('image');
    return image instanceof Blob
      ? Buffer.from(await image.arrayBuffer())
      : null;
  } catch (_error) {
    return null;
  }
};

/**
 * `POST /integrations/scan-document` with a multipart `image` returns
 * `{ extractedDocument: 'data:image/jpeg;base64,...' }`. Anything's scanner
 * service found the document and straightened it. Here a vision model the
 * app has a key for (OpenAI, then Gemini, then Anthropic) locates the four
 * corners and the page is cropped and de-skewed locally. Without a key, or
 * when no document is found, the photo is returned upright but uncropped.
 */
export const scanDocument = async ({
  request,
  env,
  signal,
}: {
  request: Request;
  env: ShimEnv;
  signal: AbortSignal;
}) => {
  const input = await readImageField(request);
  const image = input ? await decodeImage(input) : null;
  if (!image) {
    return messageResponse({ message: 'Invalid Input', status: 400 });
  }
  const preview = await encodeImage(image)
    .resize({
      width: PREVIEW_MAX_SIDE,
      height: PREVIEW_MAX_SIDE,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .jpeg({ quality: 80 })
    .toBuffer();
  const outline = await askForOutline({
    env,
    previewDataUrl: `data:image/jpeg;base64,${preview.toString('base64')}`,
    signal,
  });
  const quad = parseOutline(outline, image);
  const document = quad
    ? warpQuad({ image, quad, maxSide: OUTPUT_MAX_SIDE })
    : image;
  const jpeg = await encodeImage(document)
    .jpeg({ quality: JPEG_QUALITY })
    .toBuffer();
  return Response.json({
    extractedDocument: `data:image/jpeg;base64,${jpeg.toString('base64')}`,
  });
};
