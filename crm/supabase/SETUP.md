# Supabase setup for the CRM

Supabase is optional for local-only use. The CRM can now run from a JSON package in one browser; that mode does not sync or upload data. Follow these steps only when you want authenticated cloud sync.

## 1. Create the project and private table

1. Create a Supabase project. Choose a region appropriate for your organisation and data-protection requirements.
2. In the Supabase dashboard, open **SQL Editor**, create a query, paste the contents of [`schema.sql`](./schema.sql), and run it.
3. Confirm that `public.crm_workspace_state` exists and that row-level security is enabled. The schema grants an authenticated user access only to the row whose `user_id` matches their auth ID.

## 2. Create an invited CRM user

1. In **Authentication → Users**, invite the email address that should access the CRM. The browser sign-in form does not allow public account creation.
2. Ensure the email provider can deliver magic links. Configure SMTP if your project needs it.
3. In **Authentication → URL Configuration**, set the Site URL to the deployed CRM origin and add the exact deployed CRM page URL to Redirect URLs. Add a preview URL only if you intend to sign in from that preview.

## 3. Add the browser-safe project config

In `crm/static/config.js`, fill in the Supabase project URL and the project's **anon/public** or **publishable** key:

```js
window.CRM_SUPABASE_CONFIG = {
  url: "https://YOUR-PROJECT-REF.supabase.co",
  anonKey: "YOUR-ANON-OR-PUBLISHABLE-KEY"
};
```

That file is delivered to the browser: the URL and anon/publishable key are public values, and database access is protected by the schema's RLS policies. **Never put a `service_role` or `sb_secret_...` key in this file, in Vercel, or in chat.** Do not disable RLS to make the app work.

Deploy the updated CRM page. If you are working from a branch, let the normal preview checks finish before using it.

## 4. Sign in and import the private data package

1. Open the deployed CRM page and enter the invited email address.
2. Open the magic link in the same browser. The first authenticated workspace starts empty.
3. Before leaving local-only mode, use **Settings → Export JSON backup** and keep that file somewhere private.
4. In the signed-in CRM, use **Settings → Import JSON backup** and select the full private migration package or the local-only backup. The import uploads the workspace package—including leads, audit data, notes, and CRM review metadata—to the signed-in user's Supabase workspace. It refuses to replace a workspace that already has leads or local edits; it does not merge contacts automatically.
5. Confirm the lead count and review data in the CRM. Keep a secure copy of the exported JSON backup.

The local migration file is kept in the ignored `crm/private-data/` directory and is excluded from Git and Vercel deployment. The exporter does not upload anything. Do not put that file into a public repository or deployment bundle.
