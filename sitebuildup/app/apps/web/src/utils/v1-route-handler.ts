import type { NextRequest } from 'next/server';

export function adaptV1Route<Params, LegacyParams>(
  handler: (request: NextRequest, context: { params: LegacyParams }) => unknown,
  resolveParams: (params: Params) => LegacyParams,
) {
  return async (request: NextRequest, context: { params: Promise<Params> }) => {
    const response = await handler(request, {
      ...context,
      params: resolveParams(await context.params),
    });
    // Next.js also rejects handlers that return no Response.
    if (!(response instanceof Response)) {
      throw new TypeError('API route must return a Response');
    }
    return response;
  };
}
