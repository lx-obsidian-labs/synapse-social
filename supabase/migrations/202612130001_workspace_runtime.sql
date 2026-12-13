-- Synapse AI workspace persistence
-- Apply with: supabase db push
-- Every row belongs to one authenticated Supabase user. The dashboard must
-- authenticate before reading or writing any of these tables.

create extension if not exists pgcrypto;

create table if not exists public.agent_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  specialty text not null default '' check (char_length(specialty) <= 160),
  instructions text not null default '' check (char_length(instructions) <= 12000),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name),
  unique (id, user_id)
);

create table if not exists public.workflow_definitions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 160),
  description text not null default '' check (char_length(description) <= 2000),
  agent_name text not null,
  steps jsonb not null default '[]'::jsonb
    check (case when jsonb_typeof(steps) = 'array' then jsonb_array_length(steps) between 1 and 50 else false end),
  status text not null default 'ready'
    check (status in ('ready', 'running', 'completed', 'failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table if not exists public.workflow_executions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workflow_id uuid,
  workflow_name text not null check (char_length(workflow_name) between 1 and 160),
  status text not null default 'running'
    check (status in ('running', 'completed', 'failed', 'stopped')),
  input_brief text not null default '' check (char_length(input_brief) <= 30000),
  summary text not null default '' check (char_length(summary) <= 4000),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (id, user_id),
  constraint workflow_executions_owner_fk
    foreign key (workflow_id, user_id)
    references public.workflow_definitions (id, user_id)
    on delete set null (workflow_id)
);

create table if not exists public.workflow_execution_steps (
  id uuid primary key default gen_random_uuid(),
  execution_id uuid not null references public.workflow_executions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  position integer not null check (position between 0 and 49),
  step_id text not null check (char_length(step_id) between 1 and 100),
  title text not null check (char_length(title) between 1 and 160),
  agent_name text not null,
  status text not null default 'queued'
    check (status in ('queued', 'running', 'completed', 'failed', 'skipped')),
  output text not null default '' check (char_length(output) <= 30000),
  started_at timestamptz,
  completed_at timestamptz,
  unique (execution_id, position),
  unique (execution_id, step_id),
  constraint workflow_execution_steps_owner_fk
    foreign key (execution_id, user_id)
    references public.workflow_executions (id, user_id)
    on delete cascade
);

create index if not exists agent_profiles_user_updated_idx
  on public.agent_profiles (user_id, updated_at desc);
create index if not exists workflow_definitions_user_updated_idx
  on public.workflow_definitions (user_id, updated_at desc);
create index if not exists workflow_executions_user_started_idx
  on public.workflow_executions (user_id, started_at desc);
create index if not exists workflow_execution_steps_execution_position_idx
  on public.workflow_execution_steps (execution_id, position);

-- RLS is mandatory: clients must never be able to read another workspace.
alter table public.agent_profiles enable row level security;
alter table public.workflow_definitions enable row level security;
alter table public.workflow_executions enable row level security;
alter table public.workflow_execution_steps enable row level security;

drop policy if exists "Users manage their own agent profiles" on public.agent_profiles;
create policy "Users manage their own agent profiles"
  on public.agent_profiles for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage their own workflows" on public.workflow_definitions;
create policy "Users manage their own workflows"
  on public.workflow_definitions for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage their own executions" on public.workflow_executions;
create policy "Users manage their own executions"
  on public.workflow_executions for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage their own execution steps" on public.workflow_execution_steps;
create policy "Users manage their own execution steps"
  on public.workflow_execution_steps for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Keep updated_at consistent for mutable workspace records.
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists agent_profiles_set_updated_at on public.agent_profiles;
create trigger agent_profiles_set_updated_at before update on public.agent_profiles
for each row execute function public.set_updated_at();

drop trigger if exists workflow_definitions_set_updated_at on public.workflow_definitions;
create trigger workflow_definitions_set_updated_at before update on public.workflow_definitions
for each row execute function public.set_updated_at();

-- Do not expose these tables to anonymous users.
revoke all on public.agent_profiles, public.workflow_definitions,
  public.workflow_executions, public.workflow_execution_steps from anon;
grant select, insert, update, delete on public.agent_profiles,
  public.workflow_definitions, public.workflow_executions,
  public.workflow_execution_steps to authenticated;

comment on table public.agent_profiles is 'User-owned Synapse AI agent definitions. Instructions are configuration, not tool permissions.';
comment on table public.workflow_definitions is 'User-owned workflow templates and ordered step definitions.';
comment on table public.workflow_executions is 'Audit history for approved workflow runs.';
comment on table public.workflow_execution_steps is 'Per-step execution status and generated output; never stores provider credentials.';
