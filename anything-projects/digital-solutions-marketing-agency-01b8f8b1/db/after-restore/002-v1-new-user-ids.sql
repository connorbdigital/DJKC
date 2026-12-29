-- Your app's own tables may store the integer user ids from auth_users.
-- Better Auth gives people who sign up after the move random text ids, so
-- this gives each of them an auth_users row and makes its id their user id.
-- Safe to run more than once.

DO $$
DECLARE
  required_columns TEXT;
BEGIN
  IF to_regclass('public.auth_users') IS NULL OR to_regclass('public."user"') IS NULL THEN
    RETURN;
  END IF;

  CREATE OR REPLACE FUNCTION v1_new_user_auth_users_row() RETURNS trigger
  LANGUAGE plpgsql AS $function$
  DECLARE
    auth_users_id TEXT;
  BEGIN
    -- Users that 001-v1-to-better-auth.sql copied already have their
    -- auth_users id, which is a SERIAL.
    IF NEW.id ~ '^[0-9]+$' THEN
      RETURN NEW;
    END IF;
    INSERT INTO auth_users (name, email, "emailVerified", image)
    VALUES (NEW.name, NEW.email, CASE WHEN NEW."emailVerified" THEN NOW() END, NEW.image)
    RETURNING id INTO auth_users_id;
    NEW.id := auth_users_id;
    RETURN NEW;
  END $function$;

  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'v1_new_user_auth_users_row' AND tgrelid = 'public."user"'::regclass
  ) THEN
    CREATE TRIGGER v1_new_user_auth_users_row BEFORE INSERT ON "user"
      FOR EACH ROW EXECUTE FUNCTION v1_new_user_auth_users_row();
  END IF;

  SELECT string_agg(quote_ident(attname), ', ' ORDER BY attnum)
  INTO required_columns
  FROM pg_attribute
  WHERE attrelid = 'public.auth_users'::regclass
    AND attnum > 0
    AND NOT attisdropped
    AND attnotnull
    AND NOT atthasdef
    AND attidentity = ''
    AND attgenerated = ''
    AND attname NOT IN ('id', 'name', 'email');

  IF required_columns IS NOT NULL THEN
    RAISE WARNING 'New sign-ups will fail until these auth_users columns have a default or allow NULL: %', required_columns;
  END IF;
END $$;
