BEGIN;

DO $$
DECLARE
  conflicting_tables TEXT;
  first_conflicting_table TEXT;
BEGIN
  SELECT
    string_agg(format('"%s" (missing %s)', missing.table_name, missing.columns), ', ' ORDER BY missing.table_name),
    min(missing.table_name)
  INTO conflicting_tables, first_conflicting_table
  FROM (
    SELECT required.table_name, string_agg(format('%I', required.column_name), ', ' ORDER BY required.column_name) AS columns
    FROM (VALUES
      ('user', 'id'), ('user', 'name'), ('user', 'email'), ('user', 'emailVerified'),
      ('user', 'image'), ('user', 'createdAt'), ('user', 'updatedAt'),
      ('session', 'id'), ('session', 'token'), ('session', 'expiresAt'), ('session', 'userId'),
      ('account', 'id'), ('account', 'accountId'), ('account', 'providerId'), ('account', 'userId'),
      ('account', 'accessToken'), ('account', 'refreshToken'), ('account', 'idToken'),
      ('account', 'accessTokenExpiresAt'), ('account', 'scope'), ('account', 'password'),
      ('account', 'createdAt'), ('account', 'updatedAt'),
      ('verification', 'id'), ('verification', 'identifier'), ('verification', 'value'),
      ('verification', 'expiresAt')
    ) AS required (table_name, column_name)
    WHERE to_regclass(format('public.%I', required.table_name)) IS NOT NULL
      AND NOT EXISTS (
        SELECT 1 FROM pg_attribute
        WHERE pg_attribute.attrelid = to_regclass(format('public.%I', required.table_name))
          AND pg_attribute.attname = required.column_name
          AND pg_attribute.attnum > 0
          AND NOT pg_attribute.attisdropped
      )
    GROUP BY required.table_name
  ) AS missing;

  IF conflicting_tables IS NOT NULL THEN
    RAISE EXCEPTION 'Your database already has a table with the same name as a Better Auth table, so your users could not be moved to Better Auth: %. Nothing was changed. Rename your table, for example: ALTER TABLE % RENAME TO %; then update your app to use the new name and run this script again.',
      conflicting_tables,
      format('%I', first_conflicting_table),
      format('%I', 'app_' || first_conflicting_table);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "user" (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  "emailVerified" BOOLEAN NOT NULL DEFAULT false,
  image TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "session" (
  id TEXT PRIMARY KEY,
  "expiresAt" TIMESTAMPTZ NOT NULL,
  token TEXT NOT NULL UNIQUE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "userId" TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "account" (
  id TEXT PRIMARY KEY,
  "accountId" TEXT NOT NULL,
  "providerId" TEXT NOT NULL,
  "userId" TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  "accessToken" TEXT,
  "refreshToken" TEXT,
  "idToken" TEXT,
  "accessTokenExpiresAt" TIMESTAMPTZ,
  "refreshTokenExpiresAt" TIMESTAMPTZ,
  scope TEXT,
  password TEXT,
  issuer TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "verification" (
  id TEXT PRIMARY KEY,
  identifier TEXT NOT NULL,
  value TEXT NOT NULL,
  "expiresAt" TIMESTAMPTZ NOT NULL,
  "createdAt" TIMESTAMPTZ DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_session_userId ON "session" ("userId");
CREATE INDEX IF NOT EXISTS idx_account_userId ON "account" ("userId");
CREATE INDEX IF NOT EXISTS idx_account_provider ON "account" ("providerId", "accountId");
CREATE INDEX IF NOT EXISTS idx_verification_identifier ON "verification" (identifier);

ALTER TABLE "account" ADD COLUMN IF NOT EXISTS issuer TEXT;

DO $$
DECLARE
  skipped_users TEXT;
BEGIN
  IF to_regclass('public.auth_users') IS NOT NULL THEN
    -- Better Auth lowercases the email at sign-in, but V1 stored it as typed,
    -- so store it lowercased or mixed-case users can never sign in. V1 emails
    -- were only unique case-sensitively: keep the oldest user per lowercased
    -- email and leave newer case-variants (and, via the EXISTS check below,
    -- their accounts) unmigrated rather than merging two V1 identities.
    -- "Oldest" is the lowest id, which assumes V1 auth_users.id is a
    -- monotonic SERIAL.
    -- The ON CONFLICT has no target on purpose: on a re-run it must absorb
    -- conflicts on both id and the lowercased email, so do not narrow it to (id).
    INSERT INTO "user" (id, name, email, "emailVerified", image, "createdAt", "updatedAt")
    SELECT DISTINCT ON (lower(auth_users.email))
      auth_users.id::text,
      COALESCE(NULLIF(auth_users.name, ''), split_part(auth_users.email, '@', 1), 'User'),
      lower(auth_users.email),
      auth_users."emailVerified" IS NOT NULL,
      auth_users.image,
      NOW(),
      NOW()
    FROM auth_users
    WHERE auth_users.email IS NOT NULL
    ORDER BY lower(auth_users.email), auth_users.id
    ON CONFLICT DO NOTHING;

    -- Tells the developer whose rows to reassign. Ids only, not emails:
    -- restore output can land in CI logs or AI agent transcripts, and
    -- auth_users still has the emails.
    SELECT string_agg(format('%s -> %s', ranked.id, ranked.kept_id), ', ' ORDER BY ranked.id)
    INTO skipped_users
    FROM (
      SELECT
        auth_users.id,
        first_value(auth_users.id) OVER (PARTITION BY lower(auth_users.email) ORDER BY auth_users.id) AS kept_id
      FROM auth_users
      WHERE auth_users.email IS NOT NULL
    ) AS ranked
    WHERE ranked.id <> ranked.kept_id;

    IF skipped_users IS NOT NULL THEN
      RAISE NOTICE 'V1 users not copied because an older user has the same email apart from capitalization (skipped id -> kept id): %. Rows in your own tables that store a skipped id still point at it; see Sign-in in MIGRATION.md.', skipped_users;
    END IF;
  END IF;

  IF to_regclass('public.auth_accounts') IS NOT NULL THEN
    INSERT INTO "account" (
      id,
      "userId",
      "accountId",
      "providerId",
      "accessToken",
      "refreshToken",
      "idToken",
      "accessTokenExpiresAt",
      scope,
      password,
      "createdAt",
      "updatedAt"
    )
    SELECT
      'v1-' || auth_accounts.id::text,
      auth_accounts."userId"::text,
      COALESCE(auth_accounts."providerAccountId", auth_accounts."userId"::text),
      CASE
        WHEN auth_accounts.provider IN ('credentials', 'credentials-signin', 'credentials-signup') THEN 'credential'
        ELSE auth_accounts.provider
      END,
      auth_accounts.access_token,
      auth_accounts.refresh_token,
      auth_accounts.id_token,
      CASE
        WHEN auth_accounts.expires_at IS NOT NULL THEN to_timestamp(auth_accounts.expires_at)
        ELSE NULL
      END,
      auth_accounts.scope,
      auth_accounts.password,
      NOW(),
      NOW()
    FROM auth_accounts
    WHERE EXISTS (
      SELECT 1 FROM "user" WHERE "user".id = auth_accounts."userId"::text
    )
    ON CONFLICT (id) DO NOTHING;

    -- V1 apps' own password-reset routes still update auth_accounts, but
    -- sign-in reads "account" now, so copy their password changes across.
    CREATE OR REPLACE FUNCTION v1_sync_auth_accounts_password() RETURNS trigger
    LANGUAGE plpgsql AS $function$
    BEGIN
      UPDATE "account" SET password = NEW.password, "updatedAt" = NOW()
      WHERE id = 'v1-' || NEW.id::text AND "providerId" = 'credential';
      RETURN NEW;
    END $function$;
    IF NOT EXISTS (
      SELECT 1 FROM pg_trigger
      WHERE tgname = 'v1_sync_auth_accounts_password'
        AND tgrelid = 'public.auth_accounts'::regclass
    ) THEN
      CREATE TRIGGER v1_sync_auth_accounts_password
        AFTER UPDATE OF password ON auth_accounts
        FOR EACH ROW WHEN (OLD.password IS DISTINCT FROM NEW.password)
        EXECUTE FUNCTION v1_sync_auth_accounts_password();
    END IF;
  END IF;
END $$;

COMMIT;
