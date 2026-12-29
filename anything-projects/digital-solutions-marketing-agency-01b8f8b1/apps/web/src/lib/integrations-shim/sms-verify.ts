// The exported app has no structured logger; console output is its server log.
/* oxlint-disable no-console */
import { isRecord, messageResponse, parseJson, type ShimEnv } from './http';
import { TWILIO_ENV_VARS } from './registry';

const TWILIO_VERIFY_BASE_URL = 'https://verify.twilio.com/v2/Services';
const E164_PATTERN = /^\+[1-9]\d{1,14}$/;
const CODE_PATTERN = /^\d{4,8}$/;

const readCredentials = (env: ShimEnv) => {
  const accountSid = env[TWILIO_ENV_VARS.accountSid];
  const authToken = env[TWILIO_ENV_VARS.authToken];
  const serviceSid = env[TWILIO_ENV_VARS.verifyServiceSid];
  if (!accountSid || !authToken || !serviceSid) {
    return null;
  }
  return { accountSid, authToken, serviceSid };
};

const missingCredentialsResponse = () =>
  messageResponse({
    message: `Set ${Object.values(TWILIO_ENV_VARS).join(', ')} to use the /integrations/sms-verify integration; see MIGRATION.md`,
    status: 500,
  });

const callTwilioVerify = async ({
  env,
  path,
  form,
  signal,
}: {
  env: ShimEnv;
  path: string;
  form: Record<string, string>;
  signal: AbortSignal;
}) => {
  const credentials = readCredentials(env);
  if (!credentials) {
    return null;
  }
  const { accountSid, authToken, serviceSid } = credentials;
  const response = await exportFetch(
    `${TWILIO_VERIFY_BASE_URL}/${encodeURIComponent(serviceSid)}/${path}`,
    {
      method: 'POST',
      headers: {
        authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
        'content-type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(form),
      signal,
    }
  );
  const payload = parseJson(await response.text());
  return { response, payload: isRecord(payload) ? payload : {} };
};

const internalError = (error: unknown, signal: AbortSignal) => {
  if (signal.aborted) {
    throw error;
  }
  console.error('[integrations] sms-verify request failed', error);
  return messageResponse({ message: 'Internal Server Error', status: 500 });
};

/**
 * `POST /integrations/sms-verify` with `{ phoneNumber }` sends a code with
 * Twilio Verify and returns `{ id, status: 'success' }`, the shape Anything
 * documented; pass `id` to the check route.
 */
export const startVerification = async ({
  body,
  env,
  signal,
}: {
  body: unknown;
  env: ShimEnv;
  signal: AbortSignal;
}) => {
  if (
    !isRecord(body) ||
    typeof body.phoneNumber !== 'string' ||
    !E164_PATTERN.test(body.phoneNumber)
  ) {
    return messageResponse({
      message:
        'Invalid Input. Phone number must be in E.164 format (e.g., +14155552671)',
      status: 400,
    });
  }
  try {
    const result = await callTwilioVerify({
      env,
      path: 'Verifications',
      form: { To: body.phoneNumber, Channel: 'sms' },
      signal,
    });
    if (!result) {
      return missingCredentialsResponse();
    }
    const { response, payload } = result;
    if (!response.ok) {
      return Response.json(
        { message: 'Verification request failed', error: payload },
        { status: response.status }
      );
    }
    return Response.json({ id: payload.sid, status: 'success' });
  } catch (error) {
    return internalError(error, signal);
  }
};

/**
 * `POST /integrations/sms-verify/check` with `{ verificationRequestId, code }`
 * returns `{ id, status: 'success' | 'failure' }`, or 404 when the
 * verification expired, was already approved or doesn't exist.
 */
export const checkVerification = async ({
  body,
  env,
  signal,
}: {
  body: unknown;
  env: ShimEnv;
  signal: AbortSignal;
}) => {
  if (
    !isRecord(body) ||
    typeof body.verificationRequestId !== 'string' ||
    !body.verificationRequestId ||
    typeof body.code !== 'string' ||
    !CODE_PATTERN.test(body.code)
  ) {
    return messageResponse({
      message:
        'Invalid Input. Requires verificationRequestId and code (4-8 digits).',
      status: 400,
    });
  }
  try {
    const result = await callTwilioVerify({
      env,
      path: 'VerificationCheck',
      form: { VerificationSid: body.verificationRequestId, Code: body.code },
      signal,
    });
    if (!result) {
      return missingCredentialsResponse();
    }
    const { response, payload } = result;
    if (response.status === 404) {
      return Response.json(
        { message: 'Verification not found', error: payload },
        { status: 404 }
      );
    }
    if (!response.ok) {
      return Response.json(
        { message: 'Verification check failed', error: payload },
        { status: response.status }
      );
    }
    return Response.json({
      id: payload.sid,
      status: payload.valid === true ? 'success' : 'failure',
    });
  } catch (error) {
    return internalError(error, signal);
  }
};

import { exportFetch as exportFetch } from "../export-server-fetch";
