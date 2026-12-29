// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
/**
 * App code — preserve the public API and behavior described below.
 *
 * Shipped v2 mobile token-exchange endpoint. The mobile WebView intercepts
 * the redirect to this URL after signup/signin, fetches the JSON, and stores
 * { jwt, user } in SecureStore. The response shape ({ jwt, user: { id,
 * email, name } }) is the exact contract AuthWebView.tsx parses — changing
 * it breaks mobile sign-in.
 */
import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session?.user || !session?.session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json({
    jwt: session.session.token,
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
    },
  });
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
