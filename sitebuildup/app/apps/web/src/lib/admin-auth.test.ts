import { describe, it, expect } from 'vitest';
import { isAdminEmail, isAdminSession, requireAdmin } from './admin-auth';

const restore = (key: string, prev: string | undefined) => {
  if (prev === undefined) delete process.env[key];
  else process.env[key] = prev;
};

describe('isAdminEmail', () => {
  it('returns false when the allow list is empty or missing', () => {
    expect(isAdminEmail('a@b.com', undefined)).toBe(false);
    expect(isAdminEmail('a@b.com', '')).toBe(false);
  });

  it('returns false when the email is missing', () => {
    expect(isAdminEmail(undefined, 'a@b.com')).toBe(false);
  });

  it('matches case-insensitively and ignores surrounding whitespace', () => {
    expect(isAdminEmail('Admin@Example.com', 'admin@example.com')).toBe(true);
    expect(isAdminEmail('x@y.com', ' a@b.com , X@Y.com ')).toBe(true);
  });

  it('returns false for non-members', () => {
    expect(isAdminEmail('z@z.com', 'a@b.com,c@d.com')).toBe(false);
  });
});

describe('requireAdmin', () => {
  it('returns a 401 when there is no session', () => {
    const res = requireAdmin(null);
    expect(res).not.toBeNull();
    expect(res!.status).toBe(401);
  });

  it('returns a 401 when the session has no user', () => {
    const res = requireAdmin({ user: null });
    expect(res!.status).toBe(401);
  });

  it('returns 403 when the email is not in ADMIN_EMAILS', () => {
    const prev = process.env.ADMIN_EMAILS;
    process.env.ADMIN_EMAILS = 'boss@sitebuildup.co.uk';
    try {
      const res = requireAdmin({ user: { id: '1', email: 'other@x.com' } });
      expect(res!.status).toBe(403);
    } finally {
      restore('ADMIN_EMAILS', prev);
    }
  });

  it('returns null for an allowed email when ADMIN_EMAILS is set', () => {
    const prev = process.env.ADMIN_EMAILS;
    process.env.ADMIN_EMAILS = 'boss@sitebuildup.co.uk';
    try {
      const res = requireAdmin({
        user: { id: '1', email: 'boss@sitebuildup.co.uk' },
      });
      expect(res).toBeNull();
    } finally {
      restore('ADMIN_EMAILS', prev);
    }
  });

  it('allows any authenticated user when ADMIN_EMAILS is unset (legacy behaviour)', () => {
    const prev = process.env.ADMIN_EMAILS;
    delete process.env.ADMIN_EMAILS;
    try {
      const res = requireAdmin({ user: { id: '1', email: 'any@x.com' } });
      expect(res).toBeNull();
    } finally {
      restore('ADMIN_EMAILS', prev);
    }
  });
});

describe('isAdminSession', () => {
  it('returns false without a session user', () => {
    expect(isAdminSession(null)).toBe(false);
    expect(isAdminSession({ user: null })).toBe(false);
  });

  it('enforces ADMIN_EMAILS and allows an explicit admin role', () => {
    const prev = process.env.ADMIN_EMAILS;
    process.env.ADMIN_EMAILS = 'boss@sitebuildup.co.uk';
    try {
      expect(
        isAdminSession({ user: { id: '1', email: 'boss@sitebuildup.co.uk' } }),
      ).toBe(true);
      expect(
        isAdminSession({ user: { id: '1', email: 'other@x.com' } }),
      ).toBe(false);
      expect(
        isAdminSession({
          user: { id: '1', email: 'other@x.com', role: 'admin' },
        }),
      ).toBe(true);
    } finally {
      restore('ADMIN_EMAILS', prev);
    }
  });

  it('preserves legacy authenticated access when ADMIN_EMAILS is unset', () => {
    const prev = process.env.ADMIN_EMAILS;
    delete process.env.ADMIN_EMAILS;
    try {
      expect(isAdminSession({ user: { id: '1', email: 'any@x.com' } })).toBe(
        true,
      );
    } finally {
      restore('ADMIN_EMAILS', prev);
    }
  });
});
