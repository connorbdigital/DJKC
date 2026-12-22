// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
// The exported app has no structured logger; console output is its server log.
/* oxlint-disable no-console */
import {
  getUploadStorages,
  isUploadKey,
} from '../../../../lib/uploads/storage';
import type { StoredFile } from '../../../../lib/uploads/storage-types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Types browsers may render inline; anything else (HTML, SVG, ...) downloads. */
const INLINE_TYPE_PATTERN =
  /^(?:image\/(?:png|jpeg|gif|webp|avif|heic)|video\/|audio\/|application\/pdf$|text\/plain$)/;

type RouteContext = { params: Promise<{ key: string }> };

async function GET(_request: Request, { params }: RouteContext) {
  const { key } = await params;
  if (!isUploadKey(key)) {
    return new Response('Not found', { status: 404 });
  }
  // oxlint-disable-next-line node/no-process-env
  const storages = getUploadStorages(process.env);
  let file: StoredFile | null = null;
  for (const storage of storages) {
    try {
      // Sequential on purpose: the first store holds almost every file.
      file = await storage.get(key);
    } catch (error) {
      console.error(
        `[uploads] could not read ${key} from ${storage.name}`,
        error
      );
      if (storage.skipOnError) {
        continue;
      }
      return new Response('Upload unavailable', { status: 502 });
    }
    if (file) {
      break;
    }
  }
  if (!file) {
    return new Response('Not found', { status: 404 });
  }
  return new Response(file.body, {
    headers: {
      'content-type': file.contentType,
      'cache-control': 'public, max-age=31536000, immutable',
      'x-content-type-options': 'nosniff',
      'content-security-policy': "sandbox; default-src 'none'",
      ...(!INLINE_TYPE_PATTERN.test(file.contentType) && {
        'content-disposition': `attachment; filename="${key}"`,
      }),
    },
  });
}

/* The mapper must be async: adaptV1Route passes its result straight into the
   handler as `params`, and GET awaits it (Next 16 params are a Promise). A
   plain mapper returns the object itself, which TS rejects here. */
const v1GET = adaptV1Route(GET, async (params: { "key": string }) => params);
export { v1GET as GET };
