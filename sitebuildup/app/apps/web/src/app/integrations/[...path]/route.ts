import { handleIntegrationRequest } from '../../../lib/integrations-shim/handler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// Matches Anything's integration routes. Hosting plans cap this (e.g. Vercel
// Hobby allows less than Pro); slow models or large prompts may need a plan
// that permits longer functions, or a higher value here.
export const maxDuration = 120;

type RouteContext = { params: Promise<{ path: string[] }> };

const handle = async (request: Request, { params }: RouteContext) => {
  const { path } = await params;
  // oxlint-disable-next-line node/no-process-env
  return handleIntegrationRequest({ request, path, env: process.env });
};

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const DELETE = handle;
