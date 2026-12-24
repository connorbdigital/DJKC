// The exported app has no structured logger; console output is its server log.
/* oxlint-disable no-console */
import { createHash, timingSafeEqual } from 'node:crypto';
import {
  INTEGRATIONS_SECRET_ENV_VAR,
  messageResponse,
  type ShimEnv,
} from './http';

const digest = (value: string) => createHash('sha256').update(value).digest();

const extractBearerToken = (request: Request) => {
  const header = request.headers.get('authorization');
  if (!header) {
    return null;
  }
  return /^Bearer\s+(.+)$/i.exec(header)?.[1] ?? null;
};

/**
 * These routes spend the app owner's provider credits, so they must not be
 * callable by anyone who finds the URL. The export rewrites generated backend
 * code to send `Authorization: Bearer ${process.env.LEGACY_ANYTHING_INTEGRATIONS_SECRET}`, so
 * setting that variable to any random secret keeps existing calls working.
 *
 * Returns a response to send when the request is rejected, otherwise null.
 */
export const checkAuthorization = ({
  request,
  env,
}: {
  request: Request;
  env: ShimEnv;
}) => {
  const expectedSecret = env[INTEGRATIONS_SECRET_ENV_VAR];
  if (!expectedSecret) {
    console.error(
      `[integrations] ${INTEGRATIONS_SECRET_ENV_VAR} is not set; rejecting ${request.method} ${new URL(request.url).pathname}`
    );
    return messageResponse({
      message: `Set ${INTEGRATIONS_SECRET_ENV_VAR} to a random secret (e.g. openssl rand -base64 32) to enable /integrations routes; see MIGRATION.md`,
      status: 500,
    });
  }
  const providedSecret = extractBearerToken(request);
  // Comparing SHA-256 digests keeps both buffers at 32 bytes, which
  // timingSafeEqual requires, without leaking the secret's length.
  if (
    !providedSecret ||
    !timingSafeEqual(digest(providedSecret), digest(expectedSecret))
  ) {
    console.warn(
      `[integrations] rejected ${request.method} ${new URL(request.url).pathname}: ${providedSecret ? 'invalid' : 'missing'} bearer token`
    );
    return messageResponse({ message: 'Unauthorized', status: 401 });
  }
  return null;
};
