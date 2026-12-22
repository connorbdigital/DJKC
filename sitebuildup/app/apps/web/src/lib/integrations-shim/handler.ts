import { callAnthropicChat } from './anthropic';
import { checkAuthorization } from './auth';
import {
  callOpenAICompatibleChat,
  callVisionChat,
  parseChatRequest,
} from './chat';
import { runCode } from './code-runner';
import { isRecord, messageResponse, readJsonBody, type ShimEnv } from './http';
import {
  generateFalImage,
  generateGeminiImage,
  generateOpenAIImage,
} from './images';
import {
  moderateText,
  proxyRapidApi,
  redirectToPublicApi,
} from './passthrough';
import { generatePdf } from './pdf';
import {
  getApiKeyEnvVar,
  getModelOverrideEnvVar,
  getRequiredEnvVars,
  type KeyedShimRoute,
  type ModelShimRoute,
  OPENAI_COMPATIBLE_BASE_URLS,
  type ShimRoute,
  SHIM_ROUTES,
} from './registry';
import { scanDocument } from './scan-document';
import { scrapeWebPage } from './scraping';
import { checkVerification, startVerification } from './sms-verify';

const methodNotAllowed = (allowed: string) =>
  messageResponse({
    message: `Use ${allowed} for this integration`,
    status: 405,
  });

const invalidInput = () =>
  messageResponse({ message: 'Invalid Input', status: 400 });

const resolveModel = ({
  route,
  env,
}: {
  route: ModelShimRoute;
  env: ShimEnv;
}) => env[getModelOverrideEnvVar(route)] || route.defaultModel;

const dispatchKeyedRoute = async ({
  request,
  route,
  subpath,
  apiKey,
  env,
}: {
  request: Request;
  route: KeyedShimRoute;
  subpath: string[];
  apiKey: string;
  env: ShimEnv;
}) => {
  const url = new URL(request.url);
  const { signal } = request;
  switch (route.kind) {
    case 'chat': {
      if (request.method !== 'POST') {
        return methodNotAllowed('POST');
      }
      const chat = parseChatRequest(await readJsonBody(request));
      if (!chat) {
        return invalidInput();
      }
      const model = resolveModel({ route, env });
      if (route.provider === 'anthropic') {
        return callAnthropicChat({ apiKey, model, chat, signal });
      }
      return callOpenAICompatibleChat({
        baseUrl: OPENAI_COMPATIBLE_BASE_URLS[route.provider],
        apiKey,
        model,
        provider: route.provider,
        chat,
        signal,
      });
    }
    case 'vision': {
      if (request.method !== 'POST') {
        return methodNotAllowed('POST');
      }
      const body = await readJsonBody(request);
      // Anything's vision schema only read `messages`.
      const chat = parseChatRequest(
        isRecord(body) ? { messages: body.messages } : null
      );
      if (!chat) {
        return invalidInput();
      }
      return callVisionChat({
        apiKey,
        model: resolveModel({ route, env }),
        messages: chat.messages,
        signal,
      });
    }
    case 'openai-image':
      return request.method === 'GET'
        ? generateOpenAIImage({
            url,
            apiKey,
            model: resolveModel({ route, env }),
            signal,
          })
        : methodNotAllowed('GET');
    case 'fal-image':
      return request.method === 'GET'
        ? generateFalImage({
            url,
            apiKey,
            model: resolveModel({ route, env }),
            dimensionMultiple: route.dimensionMultiple,
            signal,
          })
        : methodNotAllowed('GET');
    case 'gemini-image':
      return request.method === 'GET'
        ? generateGeminiImage({
            url,
            apiKey,
            model: resolveModel({ route, env }),
            signal,
          })
        : methodNotAllowed('GET');
    case 'moderation':
      return request.method === 'POST'
        ? moderateText({ body: await readJsonBody(request), apiKey, signal })
        : methodNotAllowed('POST');
    case 'pdf-generation':
      return request.method === 'POST'
        ? generatePdf({ request, subpath, apiKey, signal })
        : methodNotAllowed('POST');
    case 'code-runner':
      return request.method === 'POST'
        ? runCode({ body: await readJsonBody(request), apiKey, signal })
        : methodNotAllowed('POST');
    case 'rapidapi':
      return proxyRapidApi({
        request,
        apiKey,
        rapidApiSlug: route.rapidApiSlug,
        headers: route.headers,
        bodyKind: route.bodyKind,
        subpath,
        signal,
      });
    default: {
      const exhaustiveCheck: never = route;
      return exhaustiveCheck;
    }
  }
};

type ServiceShimRoute = Extract<
  ShimRoute,
  { kind: 'web-scraping' | 'sms-verify' | 'scan-document' }
>;

/** Routes that read their own, possibly optional, env vars. */
const dispatchServiceRoute = async ({
  request,
  route,
  subpath,
  env,
}: {
  request: Request;
  route: ServiceShimRoute;
  subpath: string[];
  env: ShimEnv;
}) => {
  const { signal } = request;
  if (request.method !== 'POST') {
    return methodNotAllowed('POST');
  }
  switch (route.kind) {
    case 'web-scraping':
      return scrapeWebPage({ body: await readJsonBody(request), env, signal });
    case 'sms-verify':
      return subpath[0] === 'check'
        ? checkVerification({ body: await readJsonBody(request), env, signal })
        : startVerification({ body: await readJsonBody(request), env, signal });
    case 'scan-document':
      return scanDocument({ request, env, signal });
    default: {
      const exhaustiveCheck: never = route;
      return exhaustiveCheck;
    }
  }
};

const formatList = (items: string[]) =>
  items.length <= 1
    ? (items[0] ?? '')
    : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;

/**
 * Serves the `/integrations/<slug>/...` calls generated code makes, using the
 * app owner's own provider keys instead of Anything's proxy.
 */
export const handleIntegrationRequest = async ({
  request,
  path,
  env,
}: {
  request: Request;
  path: string[];
  env: ShimEnv;
}) => {
  const unauthorized = checkAuthorization({ request, env });
  if (unauthorized) {
    return unauthorized;
  }

  const [slug, ...subpath] = path;
  const route = slug ? SHIM_ROUTES.get(slug) : undefined;
  if (!slug || !route) {
    return messageResponse({
      message: `The /integrations/${slug ?? ''} integration is not available outside Anything; see MIGRATION.md`,
      status: 501,
    });
  }

  if (route.kind === 'public-redirect') {
    return redirectToPublicApi({ request, baseUrl: route.baseUrl, subpath });
  }

  const missingEnvVars = getRequiredEnvVars(route).filter((name) => !env[name]);
  if (missingEnvVars.length > 0) {
    return messageResponse({
      message: `Set ${formatList(missingEnvVars)} to use the /integrations/${slug} integration; see MIGRATION.md`,
      status: 500,
    });
  }

  switch (route.kind) {
    case 'web-scraping':
    case 'sms-verify':
    case 'scan-document':
      return dispatchServiceRoute({ request, route, subpath, env });
    default: {
      const apiKey = env[getApiKeyEnvVar(route)];
      // Already checked by getRequiredEnvVars; this narrows the type.
      if (!apiKey) {
        return messageResponse({
          message: `Set ${getApiKeyEnvVar(route)} to use the /integrations/${slug} integration; see MIGRATION.md`,
          status: 500,
        });
      }
      return dispatchKeyedRoute({ request, route, subpath, apiKey, env });
    }
  }
};
