export type ChatProvider =
  | 'openai'
  | 'anthropic'
  | 'gemini'
  | 'groq'
  | 'xai'
  | 'cohere';

export type ShimRoute =
  | {
      kind: 'chat';
      integration: string;
      provider: ChatProvider;
      defaultModel: string;
    }
  | { kind: 'vision'; integration: string; defaultModel: string }
  | { kind: 'openai-image'; integration: string; defaultModel: string }
  | {
      kind: 'fal-image';
      integration: string;
      defaultModel: string;
      dimensionMultiple: number | null;
    }
  | { kind: 'gemini-image'; integration: string; defaultModel: string }
  | { kind: 'moderation'; integration: string }
  | { kind: 'public-redirect'; integration: string; baseUrl: string }
  | {
      kind: 'rapidapi';
      integration: string;
      rapidApiSlug: string;
      headers: Record<string, string>;
      bodyKind: 'text' | 'multipart';
    }
  | { kind: 'web-scraping'; integration: string }
  | { kind: 'pdf-generation'; integration: string }
  | { kind: 'code-runner'; integration: string }
  | { kind: 'sms-verify'; integration: string }
  | { kind: 'scan-document'; integration: string };

export const OPENAI_COMPATIBLE_BASE_URLS: Record<
  Exclude<ChatProvider, 'anthropic'>,
  string
> = {
  openai: 'https://api.openai.com/v1',
  gemini: 'https://generativelanguage.googleapis.com/v1beta/openai',
  groq: 'https://api.groq.com/openai/v1',
  xai: 'https://api.x.ai/v1',
  cohere: 'https://api.cohere.ai/compatibility/v1',
};

const CHAT_PROVIDER_API_KEY_ENV_VARS: Record<ChatProvider, string> = {
  openai: 'OPENAI_API_KEY',
  anthropic: 'ANTHROPIC_API_KEY',
  gemini: 'GEMINI_API_KEY',
  groq: 'GROQ_API_KEY',
  xai: 'XAI_API_KEY',
  cohere: 'COHERE_API_KEY',
};

const chat = (
  integration: string,
  provider: ChatProvider,
  defaultModel: string
): ShimRoute => ({ kind: 'chat', integration, provider, defaultModel });

/** Headers mirror the catalogue's `api.headers`, which Anything sent upstream. */
const rapidApi = ({
  integration,
  rapidApiSlug,
  headers = {},
  bodyKind = 'text',
}: {
  integration: string;
  rapidApiSlug: string;
  headers?: Record<string, string>;
  bodyKind?: 'text' | 'multipart';
}): ShimRoute => ({
  kind: 'rapidapi',
  integration,
  rapidApiSlug,
  headers,
  bodyKind,
});

const IDENTITY_ENCODING = { 'accept-encoding': 'identity' };

/**
 * Keyed by the first path segment after `/integrations/`. Model ids mirror
 * what Anything served for each route, except where the provider has retired
 * or scheduled the shutdown of that id; those use the provider's recommended
 * replacement and get a ROUTE_NOTES entry in index.ts. Anthropic routes skip
 * Opus 5.5 and Sonnet 5.5, which reject the forced tool_choice that
 * anthropic.ts sends for json_schema requests.
 */
export const SHIM_ROUTES = new Map<string, ShimRoute>([
  ['chat-gpt', chat('CHAT_GPT', 'openai', 'gpt-6-luna')],
  ['openai-o3', chat('OPENAI_O3', 'openai', 'gpt-6.2-sol')],
  [
    'gpt-vision',
    { kind: 'vision', integration: 'GPT_VISION', defaultModel: 'gpt-6-luna' },
  ],
  // gpt-oss-120b is open-weights and not served by OpenAI's API.
  ['gpt-oss', chat('GPT_OSS', 'groq', 'openai/gpt-oss-120b')],
  // llama3-70b-8192 and llama-3.3-70b-versatile were decommissioned by Groq.
  ['groq', chat('GROQ', 'groq', 'openai/gpt-oss-120b')],
  ['grok-4-0709', chat('GROK_4_0709', 'xai', 'grok-4.7')],
  [
    'cohere-command-r-plus',
    chat('COHERE_COMMAND_R_PLUS', 'cohere', 'command-r-plus-08-2024'),
  ],
  ['google-gemini', chat('GOOGLE_GEMINI', 'gemini', 'gemini-3.8-flash')],
  [
    'google-gemini-1-5',
    chat('GOOGLE_GEMINI_1_5', 'gemini', 'gemini-3.8-flash'),
  ],
  [
    'google-gemini-1-5-flash',
    chat('GOOGLE_GEMINI_1_5_FLASH', 'gemini', 'gemini-3.5-flash-lite'),
  ],
  [
    'google-gemini-2-5-flash',
    chat('GOOGLE_GEMINI_2_5_FLASH', 'gemini', 'gemini-3.5-flash-lite'),
  ],
  [
    'google-gemini-2-5-pro',
    chat('GOOGLE_GEMINI_2_5_PRO', 'gemini', 'gemini-3.8-flash'),
  ],
  [
    'google-gemini-3-0-pro',
    chat('GOOGLE_GEMINI_3_0_PRO', 'gemini', 'gemini-3.1-pro-preview'),
  ],
  [
    'anthropic-claude',
    chat('ANTHROPIC_CLAUDE', 'anthropic', 'claude-opus-4-8'),
  ],
  [
    'anthropic-claude-haiku',
    chat('ANTHROPIC_CLAUDE_HAIKU', 'anthropic', 'claude-haiku-4-5-20251001'),
  ],
  [
    'anthropic-claude-sonnet',
    chat('ANTHROPIC_CLAUDE_SONNET', 'anthropic', 'claude-sonnet-4-6'),
  ],
  [
    'anthropic-claude-sonnet-3-5',
    chat('ANTHROPIC_CLAUDE_SONNET_3_5', 'anthropic', 'claude-sonnet-4-6'),
  ],
  [
    'anthropic-claude-sonnet-4',
    chat('ANTHROPIC_CLAUDE_SONNET_4', 'anthropic', 'claude-sonnet-4-6'),
  ],
  [
    'anthropic-claude-sonnet-4-5',
    chat('ANTHROPIC_CLAUDE_SONNET_4_5', 'anthropic', 'claude-sonnet-5'),
  ],
  [
    'anthropic-claude-opus-4-1',
    chat('ANTHROPIC_CLAUDE_OPUS_4_1', 'anthropic', 'claude-opus-4-8'),
  ],
  [
    'anthropic-claude-opus-4-6',
    chat('ANTHROPIC_CLAUDE_OPUS_4_6', 'anthropic', 'claude-opus-4-6'),
  ],
  [
    'anthropic-claude-opus-4-7',
    chat('ANTHROPIC_CLAUDE_OPUS_4_7', 'anthropic', 'claude-opus-4-7'),
  ],
  [
    'anthropic-claude-opus-4-8',
    chat('ANTHROPIC_CLAUDE_OPUS_4_8', 'anthropic', 'claude-opus-4-8'),
  ],
  [
    'anthropic-claude-opus-5',
    chat('ANTHROPIC_CLAUDE_OPUS_5', 'anthropic', 'claude-opus-5'),
  ],
  [
    'anthropic-claude-fable-5',
    chat('ANTHROPIC_CLAUDE_FABLE_5', 'anthropic', 'claude-fable-5'),
  ],
  // DALL-E 3 and gpt-image-1 are retired.
  [
    'dall-e-3',
    {
      kind: 'openai-image',
      integration: 'DALL_E_3',
      defaultModel: 'gpt-image-2.6-flare',
    },
  ],
  [
    'stable-diffusion',
    {
      kind: 'fal-image',
      integration: 'STABLE_DIFFUSION',
      defaultModel: 'fal-ai/fast-lightning-sdxl',
      dimensionMultiple: null,
    },
  ],
  [
    'stable-diffusion-v-3',
    {
      kind: 'fal-image',
      integration: 'STABLE_DIFFUSION_V3',
      defaultModel: 'fal-ai/stable-diffusion-v35-large',
      dimensionMultiple: 32,
    },
  ],
  [
    'nano-banana',
    {
      kind: 'gemini-image',
      integration: 'NANO_BANANA',
      defaultModel: 'gemini-nano-banana-2.1',
    },
  ],
  ['text-moderation', { kind: 'moderation', integration: 'TEXT_MODERATION' }],
  [
    'book-search',
    {
      kind: 'public-redirect',
      integration: 'BOOK_SEARCH',
      baseUrl: 'https://openlibrary.org/search.json',
    },
  ],
  [
    'anime-and-manga',
    {
      kind: 'public-redirect',
      integration: 'ANIME_AND_MANGA',
      baseUrl: 'https://api.jikan.moe/v4',
    },
  ],
  [
    'google-translate',
    rapidApi({
      integration: 'GOOGLE_TRANSLATE',
      rapidApiSlug: 'google-translate1',
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
        'Accept-Encoding': 'application/gzip',
      },
    }),
  ],
  [
    'google-search',
    rapidApi({ integration: 'GOOGLE_SEARCH', rapidApiSlug: 'google-search72' }),
  ],
  [
    'image-search',
    rapidApi({ integration: 'IMAGE_SEARCH', rapidApiSlug: 'google-search72' }),
  ],
  [
    'google-place-autocomplete',
    rapidApi({
      integration: 'GOOGLE_PLACE_AUTOCOMPLETE',
      rapidApiSlug: 'place-autocomplete1',
    }),
  ],
  [
    'local-business-data',
    rapidApi({
      integration: 'LOCAL_BUSINESS_DATA',
      rapidApiSlug: 'local-business-data',
    }),
  ],
  [
    'email-check',
    rapidApi({
      integration: 'EMAIL_CHECK',
      rapidApiSlug: 'easy-email-validation',
    }),
  ],
  [
    'email-check-2',
    rapidApi({
      integration: 'EMAIL_CHECK_2',
      rapidApiSlug: 'bouncer-email-verification',
    }),
  ],
  [
    'domain-whois',
    rapidApi({ integration: 'DOMAIN_WHOIS', rapidApiSlug: 'domain-checker7' }),
  ],
  [
    'text-to-speech',
    rapidApi({
      integration: 'TEXT_TO_SPEECH',
      rapidApiSlug: 'text-to-speech27',
    }),
  ],
  [
    'weather-by-city',
    rapidApi({
      integration: 'WEATHER_BY_CITY',
      rapidApiSlug: 'weather-api-by-any-city',
      headers: IDENTITY_ENCODING,
    }),
  ],
  [
    'qr-code',
    rapidApi({ integration: 'QR_CODE', rapidApiSlug: 'qr-code-generator20' }),
  ],
  [
    'transcribe-audio',
    rapidApi({
      integration: 'TRANSCRIBE_AUDIO',
      rapidApiSlug: 'chatgpt-42',
      bodyKind: 'multipart',
    }),
  ],
  [
    'file-converter',
    rapidApi({
      integration: 'FILE_CONVERTER',
      rapidApiSlug: 'file-converter6',
      bodyKind: 'multipart',
    }),
  ],
  [
    'sales-tax',
    rapidApi({
      integration: 'SALES_TAX',
      rapidApiSlug: 'sales-tax-calculator',
    }),
  ],
  [
    'product-search',
    rapidApi({
      integration: 'PRODUCT_SEARCH',
      rapidApiSlug: 'real-time-product-search',
    }),
  ],
  [
    'movies-and-tv-series',
    rapidApi({
      integration: 'MOVIES_AND_TV_SERIES',
      rapidApiSlug: 'movie-database-alternative',
      headers: IDENTITY_ENCODING,
    }),
  ],
  [
    'basketball',
    rapidApi({
      integration: 'BASKETBALL',
      rapidApiSlug: 'api-basketball',
      headers: IDENTITY_ENCODING,
    }),
  ],
  [
    'seo-keyword-research',
    rapidApi({
      integration: 'SEO_KEYWORD_RESEARCH',
      rapidApiSlug: 'seo-keyword-research',
      headers: IDENTITY_ENCODING,
    }),
  ],
  [
    'plagiarism-checker',
    rapidApi({
      integration: 'PLAGIARISM_CHECKER',
      rapidApiSlug:
        'plagiarism-checker-and-auto-citation-generator-multi-lingual',
      headers: {
        'content-type': 'application/json',
        'accept-encoding': 'identity',
      },
    }),
  ],
  ['web-scraping', { kind: 'web-scraping', integration: 'WEB_SCRAPING' }],
  ['pdf-generation', { kind: 'pdf-generation', integration: 'PDF_GENERATION' }],
  ['code-runner', { kind: 'code-runner', integration: 'CODE_RUNNER' }],
  ['sms-verify', { kind: 'sms-verify', integration: 'SMS_VERIFY' }],
  ['scan-document', { kind: 'scan-document', integration: 'SCAN_DOCUMENT' }],
]);

export type KeyedShimRoute = Extract<
  ShimRoute,
  {
    kind:
      | 'chat'
      | 'vision'
      | 'openai-image'
      | 'fal-image'
      | 'gemini-image'
      | 'moderation'
      | 'rapidapi'
      | 'pdf-generation'
      | 'code-runner';
  }
>;

export const SCRAPER_API_KEY_ENV_VAR = 'SCRAPER_API_KEY';
export const RAPIDAPI_KEY_ENV_VAR = 'RAPIDAPI_KEY';
export const TWILIO_ENV_VARS = {
  accountSid: 'TWILIO_ACCOUNT_SID',
  authToken: 'TWILIO_AUTH_TOKEN',
  verifyServiceSid: 'TWILIO_VERIFY_SERVICE_SID',
} as const;

/** Vision providers scan-document tries, in order of preference. */
export const SCAN_DOCUMENT_PROVIDERS = [
  { provider: 'openai', envVar: 'OPENAI_API_KEY', model: 'gpt-6-luna' },
  {
    provider: 'gemini',
    envVar: 'GEMINI_API_KEY',
    model: 'gemini-3.5-flash-lite',
  },
  {
    provider: 'anthropic',
    envVar: 'ANTHROPIC_API_KEY',
    model: 'claude-sonnet-4-6',
  },
] as const;

export const getApiKeyEnvVar = (route: KeyedShimRoute) => {
  switch (route.kind) {
    case 'chat':
      return CHAT_PROVIDER_API_KEY_ENV_VARS[route.provider];
    case 'vision':
    case 'openai-image':
    case 'moderation':
      return 'OPENAI_API_KEY';
    case 'fal-image':
      return 'FAL_KEY';
    case 'gemini-image':
      return 'GEMINI_API_KEY';
    case 'rapidapi':
    case 'pdf-generation':
    case 'code-runner':
      return RAPIDAPI_KEY_ENV_VAR;
    default: {
      const exhaustiveCheck: never = route;
      return exhaustiveCheck;
    }
  }
};

export type ModelShimRoute = Extract<ShimRoute, { defaultModel: string }>;

export const getModelOverrideEnvVar = (route: ModelShimRoute) =>
  `INTEGRATION_MODEL_${route.integration}`;

/** Env vars a route cannot work without. */
export const getRequiredEnvVars = (route: ShimRoute): string[] => {
  switch (route.kind) {
    case 'public-redirect':
    case 'web-scraping':
    case 'scan-document':
      return [];
    case 'sms-verify':
      return Object.values(TWILIO_ENV_VARS);
    default:
      return [getApiKeyEnvVar(route)];
  }
};

/** Env vars that tune or upgrade a route but that it works without. */
export const getOptionalEnvVars = (route: ShimRoute): string[] => {
  switch (route.kind) {
    case 'web-scraping':
      return [SCRAPER_API_KEY_ENV_VAR];
    case 'scan-document':
      return SCAN_DOCUMENT_PROVIDERS.map(({ envVar }) => envVar);
    default:
      return 'defaultModel' in route ? [getModelOverrideEnvVar(route)] : [];
  }
};
