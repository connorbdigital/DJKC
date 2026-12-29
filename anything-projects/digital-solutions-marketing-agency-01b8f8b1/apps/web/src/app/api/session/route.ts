// @generated v1-to-v2 route compatibility
import { adaptV1Route as adaptV1Route } from '@/utils/v1-route-handler';
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

async function GET(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json({
    user: session.user,
    session: session.session,
  });
}

const v1GET = adaptV1Route(GET, (params: {  }) => params);
export { v1GET as GET };
