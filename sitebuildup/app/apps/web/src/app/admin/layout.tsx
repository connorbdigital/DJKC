import type { ReactNode } from 'react';
import { notFound, redirect } from 'next/navigation';
import { auth } from '@/auth';
import { isAdminSession } from '@/lib/admin-auth';

export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Server-side guard for every /admin page. Route handlers enforce the same
 * policy for data access; this layout additionally prevents unauthorized
 * users from receiving the admin UI shell.
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();

  if (!session?.user) {
    redirect('/account/signin');
  }

  if (!isAdminSession(session)) {
    notFound();
  }

  return children;
}
