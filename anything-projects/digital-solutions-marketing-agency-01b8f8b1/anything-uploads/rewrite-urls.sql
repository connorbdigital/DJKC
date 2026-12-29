-- Points the URLs of files hosted by Anything, stored in your database, at
-- the exported copies. Anything stops serving the old URLs on March 4, 2027.
--
-- 1. Restore your database and deploy your app. Its web app serves the
--    exported files itself, from apps/web/public/anything-uploads/, at
--    <APP_URL>/anything-uploads/<file name>, so NEW_BASE_URL is your app's
--    public address followed by /anything-uploads. To keep the files on
--    other storage instead, upload them there and use that address.
-- 2. Take a backup of your database.
-- 3. Preview the change (nothing is written):
--      psql "$DATABASE_URL" -v NEW_BASE_URL=https://your-app.example.com/anything-uploads -f rewrite-urls.sql
-- 4. Apply it, ideally off-peak:
--      psql "$DATABASE_URL" -v NEW_BASE_URL=https://your-app.example.com/anything-uploads -v APPLY=true -f rewrite-urls.sql
--
-- manifest.json lists every exported file and the URLs it replaces. Files it
-- lists as skipped were not exported: their URLs are left unchanged and stop
-- working on March 4, 2027.
--
-- What it touches: every column that can hold a URL (text, varchar,
-- char(n), citext and other string types, json and jsonb, domains over
-- them, and arrays of them) in the tables of every schema you created,
-- skipping tables that belong to an extension. Each table is scanned in
-- full, so on a large database expect it to take a while; it starts by
-- listing the tables and their approximate row counts.
--
-- Uploadcare URLs that resize, crop or otherwise transform an image
-- (".../-/resize/200x/...") are pointed at the full-size original file:
-- the export holds originals only. Resize them in your app if you need to.
--
-- How it writes: one table at a time, committing after each table. If it
-- stops part way (an error, or you cancel it), tables already finished stay
-- rewritten and the current table is left unchanged; fix the cause and run
-- it again, since rows that were already rewritten are skipped. It fires
-- your UPDATE triggers. Run it without psql's --single-transaction flag,
-- which would prevent the per-table commits.
--
-- Use a direct database connection, not a transaction-mode pooler (such as
-- Neon's "-pooler" host or Supabase's port 6543): the script keeps its
-- settings in temporary tables, which only last for one session.
--
-- jsonb values that contain a rewritten URL are re-serialized by Postgres:
-- the data is the same, but key order and string escapes (for example
-- \u00e9 becoming é) follow Postgres's normal jsonb formatting. Plain json
-- and text values keep their exact formatting apart from the URL.

\set ON_ERROR_STOP on

\if :{?NEW_BASE_URL}
\else
\echo 'NEW_BASE_URL is not set. Run: psql "$DATABASE_URL" -v NEW_BASE_URL=https://your-app.example.com/anything-uploads -f rewrite-urls.sql'
\quit
\endif

\if :{?APPLY}
\else
\set APPLY false
\endif

SET client_min_messages = warning;
DROP TABLE IF EXISTS
  pg_temp.anything_upload_rewrite_settings,
  pg_temp.anything_upload_old_base_urls,
  pg_temp.anything_upload_url_map,
  pg_temp.anything_upload_rewrite_log;
RESET client_min_messages;

CREATE TEMP TABLE anything_upload_rewrite_settings AS
SELECT
  rtrim(:'NEW_BASE_URL', '/') AS new_base_url,
   E'(?:https\\:\\/\\/raw\\.createusercontent\\.com|https\\:\\/\\/ucarecdn\\.com|https\\:\\/\\/dtvoeevhaseb5\\.cloudfront\\.net|https\\:\\/\\/create\\-flux\\-file\\-upload\\-production\\.s3\\.amazonaws\\.com|http\\:\\/\\/raw\\.createusercontent\\.com|http\\:\\/\\/ucarecdn\\.com|http\\:\\/\\/dtvoeevhaseb5\\.cloudfront\\.net|http\\:\\/\\/create\\-flux\\-file\\-upload\\-production\\.s3\\.amazonaws\\.com)/'::text AS old_url_pattern;

CREATE TEMP TABLE anything_upload_old_base_urls (
  base_url text NOT NULL
);

INSERT INTO anything_upload_old_base_urls (base_url) VALUES
  ('https://raw.createusercontent.com'),
  ('https://ucarecdn.com'),
  ('https://dtvoeevhaseb5.cloudfront.net'),
  ('https://create-flux-file-upload-production.s3.amazonaws.com'),
  ('http://raw.createusercontent.com'),
  ('http://ucarecdn.com'),
  ('http://dtvoeevhaseb5.cloudfront.net'),
  ('http://create-flux-file-upload-production.s3.amazonaws.com');

CREATE TEMP TABLE anything_upload_url_map (
  match_prefix text NOT NULL,
  pattern text NOT NULL,
  new_path text NOT NULL
);

INSERT INTO anything_upload_url_map (match_prefix, pattern, new_path) VALUES
  ('https://raw.createusercontent.com/0fb5745d-689c-46c5-ace3-32fae389f3fd',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/0fb5745d\\-689c\\-46c5\\-ace3\\-32fae389f3fd(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '0fb5745d-689c-46c5-ace3-32fae389f3fd.png'),
  ('https://ucarecdn.com/0fb5745d-689c-46c5-ace3-32fae389f3fd',  E'https\\:\\/\\/ucarecdn\\.com\\/0fb5745d\\-689c\\-46c5\\-ace3\\-32fae389f3fd(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '0fb5745d-689c-46c5-ace3-32fae389f3fd.png'),
  ('http://raw.createusercontent.com/0fb5745d-689c-46c5-ace3-32fae389f3fd',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/0fb5745d\\-689c\\-46c5\\-ace3\\-32fae389f3fd(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '0fb5745d-689c-46c5-ace3-32fae389f3fd.png'),
  ('http://ucarecdn.com/0fb5745d-689c-46c5-ace3-32fae389f3fd',  E'http\\:\\/\\/ucarecdn\\.com\\/0fb5745d\\-689c\\-46c5\\-ace3\\-32fae389f3fd(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '0fb5745d-689c-46c5-ace3-32fae389f3fd.png'),
  ('https://raw.createusercontent.com/1e9c1ea7-d66a-483f-8f5b-ce939667eb51',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/1e9c1ea7\\-d66a\\-483f\\-8f5b\\-ce939667eb51(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '1e9c1ea7-d66a-483f-8f5b-ce939667eb51.png'),
  ('https://ucarecdn.com/1e9c1ea7-d66a-483f-8f5b-ce939667eb51',  E'https\\:\\/\\/ucarecdn\\.com\\/1e9c1ea7\\-d66a\\-483f\\-8f5b\\-ce939667eb51(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '1e9c1ea7-d66a-483f-8f5b-ce939667eb51.png'),
  ('http://raw.createusercontent.com/1e9c1ea7-d66a-483f-8f5b-ce939667eb51',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/1e9c1ea7\\-d66a\\-483f\\-8f5b\\-ce939667eb51(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '1e9c1ea7-d66a-483f-8f5b-ce939667eb51.png'),
  ('http://ucarecdn.com/1e9c1ea7-d66a-483f-8f5b-ce939667eb51',  E'http\\:\\/\\/ucarecdn\\.com\\/1e9c1ea7\\-d66a\\-483f\\-8f5b\\-ce939667eb51(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '1e9c1ea7-d66a-483f-8f5b-ce939667eb51.png'),
  ('https://raw.createusercontent.com/0865a8a8-682b-49ef-8829-958e21462b47',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/0865a8a8\\-682b\\-49ef\\-8829\\-958e21462b47(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '0865a8a8-682b-49ef-8829-958e21462b47.png'),
  ('https://ucarecdn.com/0865a8a8-682b-49ef-8829-958e21462b47',  E'https\\:\\/\\/ucarecdn\\.com\\/0865a8a8\\-682b\\-49ef\\-8829\\-958e21462b47(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '0865a8a8-682b-49ef-8829-958e21462b47.png'),
  ('http://raw.createusercontent.com/0865a8a8-682b-49ef-8829-958e21462b47',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/0865a8a8\\-682b\\-49ef\\-8829\\-958e21462b47(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '0865a8a8-682b-49ef-8829-958e21462b47.png'),
  ('http://ucarecdn.com/0865a8a8-682b-49ef-8829-958e21462b47',  E'http\\:\\/\\/ucarecdn\\.com\\/0865a8a8\\-682b\\-49ef\\-8829\\-958e21462b47(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '0865a8a8-682b-49ef-8829-958e21462b47.png'),
  ('https://raw.createusercontent.com/2cd50fb8-9f09-430d-94c4-e08b3968c5c3',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/2cd50fb8\\-9f09\\-430d\\-94c4\\-e08b3968c5c3(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '2cd50fb8-9f09-430d-94c4-e08b3968c5c3.jpg'),
  ('https://ucarecdn.com/2cd50fb8-9f09-430d-94c4-e08b3968c5c3',  E'https\\:\\/\\/ucarecdn\\.com\\/2cd50fb8\\-9f09\\-430d\\-94c4\\-e08b3968c5c3(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '2cd50fb8-9f09-430d-94c4-e08b3968c5c3.jpg'),
  ('http://raw.createusercontent.com/2cd50fb8-9f09-430d-94c4-e08b3968c5c3',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/2cd50fb8\\-9f09\\-430d\\-94c4\\-e08b3968c5c3(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '2cd50fb8-9f09-430d-94c4-e08b3968c5c3.jpg'),
  ('http://ucarecdn.com/2cd50fb8-9f09-430d-94c4-e08b3968c5c3',  E'http\\:\\/\\/ucarecdn\\.com\\/2cd50fb8\\-9f09\\-430d\\-94c4\\-e08b3968c5c3(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '2cd50fb8-9f09-430d-94c4-e08b3968c5c3.jpg'),
  ('https://raw.createusercontent.com/00f0eb17-cb8b-4e31-a204-ea0cacf6742c',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/00f0eb17\\-cb8b\\-4e31\\-a204\\-ea0cacf6742c(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '00f0eb17-cb8b-4e31-a204-ea0cacf6742c.png'),
  ('https://ucarecdn.com/00f0eb17-cb8b-4e31-a204-ea0cacf6742c',  E'https\\:\\/\\/ucarecdn\\.com\\/00f0eb17\\-cb8b\\-4e31\\-a204\\-ea0cacf6742c(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '00f0eb17-cb8b-4e31-a204-ea0cacf6742c.png'),
  ('http://raw.createusercontent.com/00f0eb17-cb8b-4e31-a204-ea0cacf6742c',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/00f0eb17\\-cb8b\\-4e31\\-a204\\-ea0cacf6742c(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '00f0eb17-cb8b-4e31-a204-ea0cacf6742c.png'),
  ('http://ucarecdn.com/00f0eb17-cb8b-4e31-a204-ea0cacf6742c',  E'http\\:\\/\\/ucarecdn\\.com\\/00f0eb17\\-cb8b\\-4e31\\-a204\\-ea0cacf6742c(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '00f0eb17-cb8b-4e31-a204-ea0cacf6742c.png'),
  ('https://raw.createusercontent.com/3775d836-1e74-4fbb-978e-8b8835803d09',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/3775d836\\-1e74\\-4fbb\\-978e\\-8b8835803d09(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '3775d836-1e74-4fbb-978e-8b8835803d09.png'),
  ('https://ucarecdn.com/3775d836-1e74-4fbb-978e-8b8835803d09',  E'https\\:\\/\\/ucarecdn\\.com\\/3775d836\\-1e74\\-4fbb\\-978e\\-8b8835803d09(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '3775d836-1e74-4fbb-978e-8b8835803d09.png'),
  ('http://raw.createusercontent.com/3775d836-1e74-4fbb-978e-8b8835803d09',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/3775d836\\-1e74\\-4fbb\\-978e\\-8b8835803d09(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '3775d836-1e74-4fbb-978e-8b8835803d09.png'),
  ('http://ucarecdn.com/3775d836-1e74-4fbb-978e-8b8835803d09',  E'http\\:\\/\\/ucarecdn\\.com\\/3775d836\\-1e74\\-4fbb\\-978e\\-8b8835803d09(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '3775d836-1e74-4fbb-978e-8b8835803d09.png'),
  ('https://raw.createusercontent.com/207e1a7e-9b44-493d-a5ab-7f755e147d8b',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/207e1a7e\\-9b44\\-493d\\-a5ab\\-7f755e147d8b(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '207e1a7e-9b44-493d-a5ab-7f755e147d8b.png'),
  ('https://ucarecdn.com/207e1a7e-9b44-493d-a5ab-7f755e147d8b',  E'https\\:\\/\\/ucarecdn\\.com\\/207e1a7e\\-9b44\\-493d\\-a5ab\\-7f755e147d8b(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '207e1a7e-9b44-493d-a5ab-7f755e147d8b.png'),
  ('http://raw.createusercontent.com/207e1a7e-9b44-493d-a5ab-7f755e147d8b',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/207e1a7e\\-9b44\\-493d\\-a5ab\\-7f755e147d8b(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '207e1a7e-9b44-493d-a5ab-7f755e147d8b.png'),
  ('http://ucarecdn.com/207e1a7e-9b44-493d-a5ab-7f755e147d8b',  E'http\\:\\/\\/ucarecdn\\.com\\/207e1a7e\\-9b44\\-493d\\-a5ab\\-7f755e147d8b(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '207e1a7e-9b44-493d-a5ab-7f755e147d8b.png'),
  ('https://raw.createusercontent.com/35bd831d-766b-4083-8c8e-6f314b7d3c2e',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/35bd831d\\-766b\\-4083\\-8c8e\\-6f314b7d3c2e(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '35bd831d-766b-4083-8c8e-6f314b7d3c2e.mp4'),
  ('https://ucarecdn.com/35bd831d-766b-4083-8c8e-6f314b7d3c2e',  E'https\\:\\/\\/ucarecdn\\.com\\/35bd831d\\-766b\\-4083\\-8c8e\\-6f314b7d3c2e(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '35bd831d-766b-4083-8c8e-6f314b7d3c2e.mp4'),
  ('http://raw.createusercontent.com/35bd831d-766b-4083-8c8e-6f314b7d3c2e',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/35bd831d\\-766b\\-4083\\-8c8e\\-6f314b7d3c2e(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '35bd831d-766b-4083-8c8e-6f314b7d3c2e.mp4'),
  ('http://ucarecdn.com/35bd831d-766b-4083-8c8e-6f314b7d3c2e',  E'http\\:\\/\\/ucarecdn\\.com\\/35bd831d\\-766b\\-4083\\-8c8e\\-6f314b7d3c2e(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '35bd831d-766b-4083-8c8e-6f314b7d3c2e.mp4'),
  ('https://raw.createusercontent.com/3ca9b97d-11f0-411c-a4df-7fe95c5066b3',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/3ca9b97d\\-11f0\\-411c\\-a4df\\-7fe95c5066b3(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '3ca9b97d-11f0-411c-a4df-7fe95c5066b3.png'),
  ('https://ucarecdn.com/3ca9b97d-11f0-411c-a4df-7fe95c5066b3',  E'https\\:\\/\\/ucarecdn\\.com\\/3ca9b97d\\-11f0\\-411c\\-a4df\\-7fe95c5066b3(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '3ca9b97d-11f0-411c-a4df-7fe95c5066b3.png'),
  ('http://raw.createusercontent.com/3ca9b97d-11f0-411c-a4df-7fe95c5066b3',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/3ca9b97d\\-11f0\\-411c\\-a4df\\-7fe95c5066b3(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '3ca9b97d-11f0-411c-a4df-7fe95c5066b3.png'),
  ('http://ucarecdn.com/3ca9b97d-11f0-411c-a4df-7fe95c5066b3',  E'http\\:\\/\\/ucarecdn\\.com\\/3ca9b97d\\-11f0\\-411c\\-a4df\\-7fe95c5066b3(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '3ca9b97d-11f0-411c-a4df-7fe95c5066b3.png'),
  ('https://raw.createusercontent.com/70b03bd7-d9ba-40cd-992a-c8a6125db494',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/70b03bd7\\-d9ba\\-40cd\\-992a\\-c8a6125db494(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '70b03bd7-d9ba-40cd-992a-c8a6125db494.jpg'),
  ('https://ucarecdn.com/70b03bd7-d9ba-40cd-992a-c8a6125db494',  E'https\\:\\/\\/ucarecdn\\.com\\/70b03bd7\\-d9ba\\-40cd\\-992a\\-c8a6125db494(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '70b03bd7-d9ba-40cd-992a-c8a6125db494.jpg'),
  ('http://raw.createusercontent.com/70b03bd7-d9ba-40cd-992a-c8a6125db494',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/70b03bd7\\-d9ba\\-40cd\\-992a\\-c8a6125db494(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '70b03bd7-d9ba-40cd-992a-c8a6125db494.jpg'),
  ('http://ucarecdn.com/70b03bd7-d9ba-40cd-992a-c8a6125db494',  E'http\\:\\/\\/ucarecdn\\.com\\/70b03bd7\\-d9ba\\-40cd\\-992a\\-c8a6125db494(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '70b03bd7-d9ba-40cd-992a-c8a6125db494.jpg'),
  ('https://raw.createusercontent.com/43e05f7c-1264-4b02-a5bf-410c76c7ed67',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/43e05f7c\\-1264\\-4b02\\-a5bf\\-410c76c7ed67(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '43e05f7c-1264-4b02-a5bf-410c76c7ed67.png'),
  ('https://ucarecdn.com/43e05f7c-1264-4b02-a5bf-410c76c7ed67',  E'https\\:\\/\\/ucarecdn\\.com\\/43e05f7c\\-1264\\-4b02\\-a5bf\\-410c76c7ed67(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '43e05f7c-1264-4b02-a5bf-410c76c7ed67.png'),
  ('http://raw.createusercontent.com/43e05f7c-1264-4b02-a5bf-410c76c7ed67',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/43e05f7c\\-1264\\-4b02\\-a5bf\\-410c76c7ed67(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '43e05f7c-1264-4b02-a5bf-410c76c7ed67.png'),
  ('http://ucarecdn.com/43e05f7c-1264-4b02-a5bf-410c76c7ed67',  E'http\\:\\/\\/ucarecdn\\.com\\/43e05f7c\\-1264\\-4b02\\-a5bf\\-410c76c7ed67(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '43e05f7c-1264-4b02-a5bf-410c76c7ed67.png'),
  ('https://raw.createusercontent.com/3cc4c4a3-70e6-495d-b2ef-28402cf3e2b4',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/3cc4c4a3\\-70e6\\-495d\\-b2ef\\-28402cf3e2b4(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '3cc4c4a3-70e6-495d-b2ef-28402cf3e2b4.png'),
  ('https://ucarecdn.com/3cc4c4a3-70e6-495d-b2ef-28402cf3e2b4',  E'https\\:\\/\\/ucarecdn\\.com\\/3cc4c4a3\\-70e6\\-495d\\-b2ef\\-28402cf3e2b4(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '3cc4c4a3-70e6-495d-b2ef-28402cf3e2b4.png'),
  ('http://raw.createusercontent.com/3cc4c4a3-70e6-495d-b2ef-28402cf3e2b4',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/3cc4c4a3\\-70e6\\-495d\\-b2ef\\-28402cf3e2b4(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '3cc4c4a3-70e6-495d-b2ef-28402cf3e2b4.png'),
  ('http://ucarecdn.com/3cc4c4a3-70e6-495d-b2ef-28402cf3e2b4',  E'http\\:\\/\\/ucarecdn\\.com\\/3cc4c4a3\\-70e6\\-495d\\-b2ef\\-28402cf3e2b4(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '3cc4c4a3-70e6-495d-b2ef-28402cf3e2b4.png'),
  ('https://raw.createusercontent.com/7811cff1-0eff-472b-95eb-e6e528974db2',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/7811cff1\\-0eff\\-472b\\-95eb\\-e6e528974db2(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '7811cff1-0eff-472b-95eb-e6e528974db2.png'),
  ('https://ucarecdn.com/7811cff1-0eff-472b-95eb-e6e528974db2',  E'https\\:\\/\\/ucarecdn\\.com\\/7811cff1\\-0eff\\-472b\\-95eb\\-e6e528974db2(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '7811cff1-0eff-472b-95eb-e6e528974db2.png'),
  ('http://raw.createusercontent.com/7811cff1-0eff-472b-95eb-e6e528974db2',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/7811cff1\\-0eff\\-472b\\-95eb\\-e6e528974db2(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '7811cff1-0eff-472b-95eb-e6e528974db2.png'),
  ('http://ucarecdn.com/7811cff1-0eff-472b-95eb-e6e528974db2',  E'http\\:\\/\\/ucarecdn\\.com\\/7811cff1\\-0eff\\-472b\\-95eb\\-e6e528974db2(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '7811cff1-0eff-472b-95eb-e6e528974db2.png'),
  ('https://raw.createusercontent.com/8b46db3c-0aa7-408e-a1aa-c1d20355ba9c',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/8b46db3c\\-0aa7\\-408e\\-a1aa\\-c1d20355ba9c(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '8b46db3c-0aa7-408e-a1aa-c1d20355ba9c.png'),
  ('https://ucarecdn.com/8b46db3c-0aa7-408e-a1aa-c1d20355ba9c',  E'https\\:\\/\\/ucarecdn\\.com\\/8b46db3c\\-0aa7\\-408e\\-a1aa\\-c1d20355ba9c(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '8b46db3c-0aa7-408e-a1aa-c1d20355ba9c.png'),
  ('http://raw.createusercontent.com/8b46db3c-0aa7-408e-a1aa-c1d20355ba9c',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/8b46db3c\\-0aa7\\-408e\\-a1aa\\-c1d20355ba9c(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '8b46db3c-0aa7-408e-a1aa-c1d20355ba9c.png'),
  ('http://ucarecdn.com/8b46db3c-0aa7-408e-a1aa-c1d20355ba9c',  E'http\\:\\/\\/ucarecdn\\.com\\/8b46db3c\\-0aa7\\-408e\\-a1aa\\-c1d20355ba9c(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '8b46db3c-0aa7-408e-a1aa-c1d20355ba9c.png'),
  ('https://raw.createusercontent.com/97e32c8a-d01f-4190-8779-22b8b795c6b1',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/97e32c8a\\-d01f\\-4190\\-8779\\-22b8b795c6b1(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '97e32c8a-d01f-4190-8779-22b8b795c6b1.png'),
  ('https://ucarecdn.com/97e32c8a-d01f-4190-8779-22b8b795c6b1',  E'https\\:\\/\\/ucarecdn\\.com\\/97e32c8a\\-d01f\\-4190\\-8779\\-22b8b795c6b1(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '97e32c8a-d01f-4190-8779-22b8b795c6b1.png'),
  ('http://raw.createusercontent.com/97e32c8a-d01f-4190-8779-22b8b795c6b1',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/97e32c8a\\-d01f\\-4190\\-8779\\-22b8b795c6b1(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '97e32c8a-d01f-4190-8779-22b8b795c6b1.png'),
  ('http://ucarecdn.com/97e32c8a-d01f-4190-8779-22b8b795c6b1',  E'http\\:\\/\\/ucarecdn\\.com\\/97e32c8a\\-d01f\\-4190\\-8779\\-22b8b795c6b1(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '97e32c8a-d01f-4190-8779-22b8b795c6b1.png'),
  ('https://raw.createusercontent.com/71035b7d-1efd-47f5-8a23-1d40e325b790',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/71035b7d\\-1efd\\-47f5\\-8a23\\-1d40e325b790(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '71035b7d-1efd-47f5-8a23-1d40e325b790'),
  ('https://ucarecdn.com/71035b7d-1efd-47f5-8a23-1d40e325b790',  E'https\\:\\/\\/ucarecdn\\.com\\/71035b7d\\-1efd\\-47f5\\-8a23\\-1d40e325b790(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '71035b7d-1efd-47f5-8a23-1d40e325b790'),
  ('http://raw.createusercontent.com/71035b7d-1efd-47f5-8a23-1d40e325b790',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/71035b7d\\-1efd\\-47f5\\-8a23\\-1d40e325b790(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '71035b7d-1efd-47f5-8a23-1d40e325b790'),
  ('http://ucarecdn.com/71035b7d-1efd-47f5-8a23-1d40e325b790',  E'http\\:\\/\\/ucarecdn\\.com\\/71035b7d\\-1efd\\-47f5\\-8a23\\-1d40e325b790(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '71035b7d-1efd-47f5-8a23-1d40e325b790'),
  ('https://raw.createusercontent.com/993d41b2-9bff-4563-8601-f9d9adad2abd',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/993d41b2\\-9bff\\-4563\\-8601\\-f9d9adad2abd(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '993d41b2-9bff-4563-8601-f9d9adad2abd.png'),
  ('https://ucarecdn.com/993d41b2-9bff-4563-8601-f9d9adad2abd',  E'https\\:\\/\\/ucarecdn\\.com\\/993d41b2\\-9bff\\-4563\\-8601\\-f9d9adad2abd(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '993d41b2-9bff-4563-8601-f9d9adad2abd.png'),
  ('http://raw.createusercontent.com/993d41b2-9bff-4563-8601-f9d9adad2abd',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/993d41b2\\-9bff\\-4563\\-8601\\-f9d9adad2abd(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '993d41b2-9bff-4563-8601-f9d9adad2abd.png'),
  ('http://ucarecdn.com/993d41b2-9bff-4563-8601-f9d9adad2abd',  E'http\\:\\/\\/ucarecdn\\.com\\/993d41b2\\-9bff\\-4563\\-8601\\-f9d9adad2abd(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '993d41b2-9bff-4563-8601-f9d9adad2abd.png'),
  ('https://raw.createusercontent.com/959ef186-a8c6-407e-a51e-047e83c922cb',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/959ef186\\-a8c6\\-407e\\-a51e\\-047e83c922cb(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '959ef186-a8c6-407e-a51e-047e83c922cb.mp4'),
  ('https://ucarecdn.com/959ef186-a8c6-407e-a51e-047e83c922cb',  E'https\\:\\/\\/ucarecdn\\.com\\/959ef186\\-a8c6\\-407e\\-a51e\\-047e83c922cb(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '959ef186-a8c6-407e-a51e-047e83c922cb.mp4'),
  ('http://raw.createusercontent.com/959ef186-a8c6-407e-a51e-047e83c922cb',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/959ef186\\-a8c6\\-407e\\-a51e\\-047e83c922cb(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '959ef186-a8c6-407e-a51e-047e83c922cb.mp4'),
  ('http://ucarecdn.com/959ef186-a8c6-407e-a51e-047e83c922cb',  E'http\\:\\/\\/ucarecdn\\.com\\/959ef186\\-a8c6\\-407e\\-a51e\\-047e83c922cb(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', '959ef186-a8c6-407e-a51e-047e83c922cb.mp4'),
  ('https://raw.createusercontent.com/c0e7e918-4e7f-42bf-b81c-39a9c004f590',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/c0e7e918\\-4e7f\\-42bf\\-b81c\\-39a9c004f590(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'c0e7e918-4e7f-42bf-b81c-39a9c004f590.png'),
  ('https://ucarecdn.com/c0e7e918-4e7f-42bf-b81c-39a9c004f590',  E'https\\:\\/\\/ucarecdn\\.com\\/c0e7e918\\-4e7f\\-42bf\\-b81c\\-39a9c004f590(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'c0e7e918-4e7f-42bf-b81c-39a9c004f590.png'),
  ('http://raw.createusercontent.com/c0e7e918-4e7f-42bf-b81c-39a9c004f590',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/c0e7e918\\-4e7f\\-42bf\\-b81c\\-39a9c004f590(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'c0e7e918-4e7f-42bf-b81c-39a9c004f590.png'),
  ('http://ucarecdn.com/c0e7e918-4e7f-42bf-b81c-39a9c004f590',  E'http\\:\\/\\/ucarecdn\\.com\\/c0e7e918\\-4e7f\\-42bf\\-b81c\\-39a9c004f590(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'c0e7e918-4e7f-42bf-b81c-39a9c004f590.png'),
  ('https://raw.createusercontent.com/c5a8f1b2-e40e-468a-87b4-029893b140fb',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/c5a8f1b2\\-e40e\\-468a\\-87b4\\-029893b140fb(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'c5a8f1b2-e40e-468a-87b4-029893b140fb.png'),
  ('https://ucarecdn.com/c5a8f1b2-e40e-468a-87b4-029893b140fb',  E'https\\:\\/\\/ucarecdn\\.com\\/c5a8f1b2\\-e40e\\-468a\\-87b4\\-029893b140fb(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'c5a8f1b2-e40e-468a-87b4-029893b140fb.png'),
  ('http://raw.createusercontent.com/c5a8f1b2-e40e-468a-87b4-029893b140fb',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/c5a8f1b2\\-e40e\\-468a\\-87b4\\-029893b140fb(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'c5a8f1b2-e40e-468a-87b4-029893b140fb.png'),
  ('http://ucarecdn.com/c5a8f1b2-e40e-468a-87b4-029893b140fb',  E'http\\:\\/\\/ucarecdn\\.com\\/c5a8f1b2\\-e40e\\-468a\\-87b4\\-029893b140fb(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'c5a8f1b2-e40e-468a-87b4-029893b140fb.png'),
  ('https://raw.createusercontent.com/e8aabf62-a7cc-4b36-9786-12bb99541413',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/e8aabf62\\-a7cc\\-4b36\\-9786\\-12bb99541413(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'e8aabf62-a7cc-4b36-9786-12bb99541413.png'),
  ('https://ucarecdn.com/e8aabf62-a7cc-4b36-9786-12bb99541413',  E'https\\:\\/\\/ucarecdn\\.com\\/e8aabf62\\-a7cc\\-4b36\\-9786\\-12bb99541413(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'e8aabf62-a7cc-4b36-9786-12bb99541413.png'),
  ('http://raw.createusercontent.com/e8aabf62-a7cc-4b36-9786-12bb99541413',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/e8aabf62\\-a7cc\\-4b36\\-9786\\-12bb99541413(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'e8aabf62-a7cc-4b36-9786-12bb99541413.png'),
  ('http://ucarecdn.com/e8aabf62-a7cc-4b36-9786-12bb99541413',  E'http\\:\\/\\/ucarecdn\\.com\\/e8aabf62\\-a7cc\\-4b36\\-9786\\-12bb99541413(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'e8aabf62-a7cc-4b36-9786-12bb99541413.png'),
  ('https://raw.createusercontent.com/ec4d55cf-6811-4e23-8606-7bc0a2444caa',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/ec4d55cf\\-6811\\-4e23\\-8606\\-7bc0a2444caa(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'ec4d55cf-6811-4e23-8606-7bc0a2444caa.png'),
  ('https://ucarecdn.com/ec4d55cf-6811-4e23-8606-7bc0a2444caa',  E'https\\:\\/\\/ucarecdn\\.com\\/ec4d55cf\\-6811\\-4e23\\-8606\\-7bc0a2444caa(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'ec4d55cf-6811-4e23-8606-7bc0a2444caa.png'),
  ('http://raw.createusercontent.com/ec4d55cf-6811-4e23-8606-7bc0a2444caa',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/ec4d55cf\\-6811\\-4e23\\-8606\\-7bc0a2444caa(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'ec4d55cf-6811-4e23-8606-7bc0a2444caa.png'),
  ('http://ucarecdn.com/ec4d55cf-6811-4e23-8606-7bc0a2444caa',  E'http\\:\\/\\/ucarecdn\\.com\\/ec4d55cf\\-6811\\-4e23\\-8606\\-7bc0a2444caa(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'ec4d55cf-6811-4e23-8606-7bc0a2444caa.png'),
  ('https://raw.createusercontent.com/cc59e278-d364-48e7-bfb7-3b89ecc9e033',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/cc59e278\\-d364\\-48e7\\-bfb7\\-3b89ecc9e033(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'cc59e278-d364-48e7-bfb7-3b89ecc9e033.png'),
  ('https://ucarecdn.com/cc59e278-d364-48e7-bfb7-3b89ecc9e033',  E'https\\:\\/\\/ucarecdn\\.com\\/cc59e278\\-d364\\-48e7\\-bfb7\\-3b89ecc9e033(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'cc59e278-d364-48e7-bfb7-3b89ecc9e033.png'),
  ('http://raw.createusercontent.com/cc59e278-d364-48e7-bfb7-3b89ecc9e033',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/cc59e278\\-d364\\-48e7\\-bfb7\\-3b89ecc9e033(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'cc59e278-d364-48e7-bfb7-3b89ecc9e033.png'),
  ('http://ucarecdn.com/cc59e278-d364-48e7-bfb7-3b89ecc9e033',  E'http\\:\\/\\/ucarecdn\\.com\\/cc59e278\\-d364\\-48e7\\-bfb7\\-3b89ecc9e033(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'cc59e278-d364-48e7-bfb7-3b89ecc9e033.png'),
  ('https://raw.createusercontent.com/ecadd864-49b6-4145-8908-ae773f2fa27f',  E'https\\:\\/\\/raw\\.createusercontent\\.com\\/ecadd864\\-49b6\\-4145\\-8908\\-ae773f2fa27f(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'ecadd864-49b6-4145-8908-ae773f2fa27f.jpg'),
  ('https://ucarecdn.com/ecadd864-49b6-4145-8908-ae773f2fa27f',  E'https\\:\\/\\/ucarecdn\\.com\\/ecadd864\\-49b6\\-4145\\-8908\\-ae773f2fa27f(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'ecadd864-49b6-4145-8908-ae773f2fa27f.jpg'),
  ('http://raw.createusercontent.com/ecadd864-49b6-4145-8908-ae773f2fa27f',  E'http\\:\\/\\/raw\\.createusercontent\\.com\\/ecadd864\\-49b6\\-4145\\-8908\\-ae773f2fa27f(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'ecadd864-49b6-4145-8908-ae773f2fa27f.jpg'),
  ('http://ucarecdn.com/ecadd864-49b6-4145-8908-ae773f2fa27f',  E'http\\:\\/\\/ucarecdn\\.com\\/ecadd864\\-49b6\\-4145\\-8908\\-ae773f2fa27f(?:/[^[:space:]"''<>()\\\\`,;\\]}]*)?(?![A-Za-z0-9._~%/-])', 'ecadd864-49b6-4145-8908-ae773f2fa27f.jpg');

CREATE TEMP TABLE anything_upload_rewrite_log (
  schema_name text NOT NULL,
  table_name text NOT NULL,
  column_name text NOT NULL,
  rewritten_rows bigint NOT NULL
);

DO $validate$
DECLARE
  new_base text;
BEGIN
  SELECT new_base_url INTO new_base FROM anything_upload_rewrite_settings;
  IF new_base !~ '^https?://[^[:space:]"''<>\\]+$' THEN
    RAISE EXCEPTION 'NEW_BASE_URL must be an http(s) URL without spaces, quotes or backslashes, got: %', new_base;
  END IF;
  IF EXISTS (
    SELECT 1 FROM anything_upload_old_base_urls
    WHERE new_base || '/' LIKE replace(replace(replace(base_url, '\', '\\'), '%', '\%'), '_', '\_') || '/%'
  ) THEN
    RAISE EXCEPTION 'NEW_BASE_URL must not be one of the hosts being replaced, got: %', new_base;
  END IF;
END
$validate$;

CREATE OR REPLACE FUNCTION pg_temp.anything_rewrite_upload_urls_in_text(value text)
RETURNS text
LANGUAGE plpgsql
STABLE
AS $function$
DECLARE
  new_base text;
  result text := value;
  entry record;
BEGIN
  IF value IS NULL THEN
    RETURN NULL;
  END IF;
  SELECT new_base_url INTO new_base FROM anything_upload_rewrite_settings;
  FOR entry IN SELECT match_prefix, pattern, new_path FROM anything_upload_url_map LOOP
    IF strpos(result, entry.match_prefix) > 0 THEN
      result := regexp_replace(result, entry.pattern, new_base || '/' || entry.new_path, 'g');
    END IF;
  END LOOP;
  RETURN result;
END
$function$;

-- A type that can hold a URL: any string type (text, varchar, char(n),
-- citext, ...) or json/jsonb, looking through domains.
CREATE OR REPLACE FUNCTION pg_temp.anything_holds_url_text(type_oid oid)
RETURNS boolean
LANGUAGE sql
STABLE
AS $function$
  WITH RECURSIVE resolved(oid, typtype, typbasetype, depth) AS (
    SELECT type.oid, type.typtype, type.typbasetype, 0
    FROM pg_type AS type WHERE type.oid = type_oid
    UNION ALL
    SELECT base.oid, base.typtype, base.typbasetype, resolved.depth + 1
    FROM resolved JOIN pg_type AS base ON base.oid = resolved.typbasetype
    WHERE resolved.typtype = 'd' AND resolved.depth < 10
  )
  SELECT EXISTS (
    SELECT 1 FROM resolved JOIN pg_type AS type ON type.oid = resolved.oid
    WHERE resolved.typtype <> 'd'
      AND (type.typcategory = 'S' OR type.oid IN ('json'::regtype, 'jsonb'::regtype))
  )
$function$;

-- The element type of an array type (or a domain over one), or NULL.
CREATE OR REPLACE FUNCTION pg_temp.anything_array_element_type(type_oid oid)
RETURNS oid
LANGUAGE sql
STABLE
AS $function$
  WITH RECURSIVE resolved(oid, typtype, typbasetype, depth) AS (
    SELECT type.oid, type.typtype, type.typbasetype, 0
    FROM pg_type AS type WHERE type.oid = type_oid
    UNION ALL
    SELECT base.oid, base.typtype, base.typbasetype, resolved.depth + 1
    FROM resolved JOIN pg_type AS base ON base.oid = resolved.typbasetype
    WHERE resolved.typtype = 'd' AND resolved.depth < 10
  )
  SELECT NULLIF(type.typelem, 0)
  FROM resolved JOIN pg_type AS type ON type.oid = resolved.oid
  WHERE resolved.typtype <> 'd' AND type.typcategory = 'A'
$function$;

-- Every column that can hold a URL, in ordinary tables of every user
-- schema. Tables an extension owns (such as PostGIS's spatial_ref_sys) are
-- skipped. column_type names the type without its length or precision:
-- casting to varchar(n) or char(n) would silently truncate, while
-- assigning to the column fails loudly instead.
CREATE OR REPLACE FUNCTION pg_temp.anything_upload_url_columns()
RETURNS TABLE (schema_name text, table_name text, column_name text, column_type text, is_array boolean)
LANGUAGE sql
STABLE
AS $function$
  SELECT
    namespace.nspname::text,
    class.relname::text,
    attribute.attname::text,
    format('%I.%I', type_namespace.nspname, type.typname),
    pg_temp.anything_array_element_type(attribute.atttypid) IS NOT NULL
  FROM pg_attribute AS attribute
  JOIN pg_class AS class ON class.oid = attribute.attrelid
  JOIN pg_namespace AS namespace ON namespace.oid = class.relnamespace
  JOIN pg_type AS type ON type.oid = attribute.atttypid
  JOIN pg_namespace AS type_namespace ON type_namespace.oid = type.typnamespace
  WHERE namespace.nspname NOT IN ('pg_catalog', 'information_schema')
    AND namespace.nspname NOT LIKE 'pg\_%'
    AND class.relkind IN ('r', 'p')
    AND NOT class.relispartition
    AND NOT EXISTS (
      SELECT 1 FROM pg_depend AS dependency
      WHERE dependency.classid = 'pg_class'::regclass
        AND dependency.objid = class.oid
        AND dependency.deptype = 'e'
    )
    AND attribute.attnum > 0
    AND NOT attribute.attisdropped
    AND attribute.attgenerated = ''
    AND (
      pg_temp.anything_holds_url_text(attribute.atttypid)
      OR pg_temp.anything_holds_url_text(
        pg_temp.anything_array_element_type(attribute.atttypid)
      )
    )
  ORDER BY 1, 2, 3
$function$;

-- SQL fragments for one column: its rewritten value, and the condition for
-- rows whose value would change ($1 is the old-host pattern). Array
-- elements are rewritten one by one; in an array's text form a URL runs
-- straight into the next element.
CREATE OR REPLACE FUNCTION pg_temp.anything_upload_url_column_sql(
  column_name text,
  is_array boolean,
  OUT rewritten text,
  OUT matches text
)
LANGUAGE plpgsql
IMMUTABLE
AS $function$
BEGIN
  IF is_array THEN
    rewritten := format(
      'ARRAY(SELECT pg_temp.anything_rewrite_upload_urls_in_text(item.element::text) FROM unnest(%1$I) WITH ORDINALITY AS item(element, position) ORDER BY item.position)',
      column_name
    );
    matches := format(
      '%1$I::text ~ $1 AND %2$s IS DISTINCT FROM %1$I::text[]',
      column_name, rewritten
    );
  ELSE
    rewritten := format(
      'pg_temp.anything_rewrite_upload_urls_in_text(%1$I::text)',
      column_name
    );
    matches := format(
      '%1$I::text ~ $1 AND %2$s IS DISTINCT FROM %1$I::text',
      column_name, rewritten
    );
  END IF;
END
$function$;

CREATE OR REPLACE FUNCTION pg_temp.anything_preview_upload_url_rewrites()
RETURNS TABLE (schema_name text, table_name text, column_name text, rows_to_rewrite bigint)
LANGUAGE plpgsql
STABLE
AS $function$
DECLARE
  old_pattern text;
  col record;
  fragments record;
  affected bigint;
BEGIN
  SELECT old_url_pattern INTO old_pattern FROM anything_upload_rewrite_settings;
  FOR col IN SELECT * FROM pg_temp.anything_upload_url_columns() LOOP
    SELECT * INTO fragments
    FROM pg_temp.anything_upload_url_column_sql(col.column_name, col.is_array);
    EXECUTE format('SELECT count(*) FROM %I.%I WHERE %s', col.schema_name, col.table_name, fragments.matches)
      INTO affected USING old_pattern;
    IF affected > 0 THEN
      schema_name := col.schema_name;
      table_name := col.table_name;
      column_name := col.column_name;
      rows_to_rewrite := affected;
      RETURN NEXT;
    END IF;
  END LOOP;
END
$function$;

CREATE OR REPLACE PROCEDURE pg_temp.anything_apply_upload_url_rewrites()
LANGUAGE plpgsql
AS $procedure$
DECLARE
  old_pattern text;
  target record;
  col record;
  fragments record;
  affected bigint;
BEGIN
  SELECT old_url_pattern INTO old_pattern FROM anything_upload_rewrite_settings;
  FOR target IN
    SELECT DISTINCT columns.schema_name, columns.table_name
    FROM pg_temp.anything_upload_url_columns() AS columns
    ORDER BY 1, 2
  LOOP
    FOR col IN
      SELECT * FROM pg_temp.anything_upload_url_columns() AS columns
      WHERE columns.schema_name = target.schema_name
        AND columns.table_name = target.table_name
    LOOP
      SELECT * INTO fragments
      FROM pg_temp.anything_upload_url_column_sql(col.column_name, col.is_array);
      -- Casting to the unconstrained type lets assignment fail loudly
      -- instead of truncating when a varchar(n) column is too short.
      EXECUTE format(
        'UPDATE %I.%I SET %I = (%s)::%s WHERE %s',
        col.schema_name, col.table_name, col.column_name, fragments.rewritten, col.column_type, fragments.matches
      ) USING old_pattern;
      GET DIAGNOSTICS affected = ROW_COUNT;
      IF affected > 0 THEN
        INSERT INTO anything_upload_rewrite_log (schema_name, table_name, column_name, rewritten_rows)
        VALUES (col.schema_name, col.table_name, col.column_name, affected);
        RAISE NOTICE 'Rewrote % row(s) in %.%.%', affected, col.schema_name, col.table_name, col.column_name;
      END IF;
    END LOOP;
    COMMIT;
  END LOOP;
END
$procedure$;

\echo 'Tables that will be scanned (approximate row counts; empty means not yet analyzed):'
SELECT
  namespace.nspname AS schema_name,
  class.relname AS table_name,
  CASE WHEN class.reltuples < 0 THEN NULL ELSE class.reltuples::bigint END AS approximate_rows
FROM pg_class AS class
JOIN pg_namespace AS namespace ON namespace.oid = class.relnamespace
WHERE (namespace.nspname, class.relname) IN (
  SELECT columns.schema_name, columns.table_name
  FROM pg_temp.anything_upload_url_columns() AS columns
)
ORDER BY 1, 2;

\if :APPLY
\echo 'Rewriting URLs, committing after each table:'
CALL pg_temp.anything_apply_upload_url_rewrites();
SELECT * FROM anything_upload_rewrite_log ORDER BY schema_name, table_name, column_name;
\echo 'Done. Stored URLs now point at NEW_BASE_URL.'
\else
\echo 'Rows that would be rewritten:'
SELECT * FROM pg_temp.anything_preview_upload_url_rewrites();
\echo 'Dry run: nothing was changed. Re-run with -v APPLY=true to apply.'
\endif
