-- Private, per-user CRM workspace storage for Supabase.
-- Run this in the Supabase SQL editor before configuring the static CRM.
-- The browser only uses the anon/publishable key plus the signed-in user's JWT.
-- Do not grant the browser a service-role key.

create table if not exists public.crm_workspace_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  revision bigint not null default 0 check (revision >= 0),
  payload jsonb not null default '{"version":2,"contacts":[],"audits":[],"store":{},"features":{}}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.crm_workspace_state enable row level security;

revoke all on table public.crm_workspace_state from anon, authenticated;
grant select, insert, update on table public.crm_workspace_state to authenticated;

drop policy if exists crm_workspace_select_own on public.crm_workspace_state;
create policy crm_workspace_select_own
  on public.crm_workspace_state for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists crm_workspace_insert_own on public.crm_workspace_state;
create policy crm_workspace_insert_own
  on public.crm_workspace_state for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists crm_workspace_update_own on public.crm_workspace_state;
create policy crm_workspace_update_own
  on public.crm_workspace_state for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
