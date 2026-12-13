-- Synapse AI schema for Neon PostgreSQL + Managed Better Auth.
-- Applied to project bold-firefly-57824336 / database synapse.
-- Managed Better Auth owns neon_auth; do not modify its tables.
-- All application records are scoped to neon_auth."user" and protected by RLS.

create extension if not exists pgcrypto;

create table if not exists public.agent_profiles (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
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
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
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
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  workflow_id text,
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
  id text primary key default gen_random_uuid()::text,
  execution_id text not null,
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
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

alter table public.agent_profiles enable row level security;
alter table public.workflow_definitions enable row level security;
alter table public.workflow_executions enable row level security;
alter table public.workflow_execution_steps enable row level security;

drop policy if exists "Users manage their own agent profiles" on public.agent_profiles;
create policy "Users manage their own agent profiles"
  on public.agent_profiles for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage their own workflows" on public.workflow_definitions;
create policy "Users manage their own workflows"
  on public.workflow_definitions for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage their own executions" on public.workflow_executions;
create policy "Users manage their own executions"
  on public.workflow_executions for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage their own execution steps" on public.workflow_execution_steps;
create policy "Users manage their own execution steps"
  on public.workflow_execution_steps for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at = now(); return new; end; $$;

drop trigger if exists agent_profiles_set_updated_at on public.agent_profiles;
create trigger agent_profiles_set_updated_at before update on public.agent_profiles
for each row execute function public.set_updated_at();

drop trigger if exists workflow_definitions_set_updated_at on public.workflow_definitions;
create trigger workflow_definitions_set_updated_at before update on public.workflow_definitions
for each row execute function public.set_updated_at();

revoke all on public.agent_profiles, public.workflow_definitions,
  public.workflow_executions, public.workflow_execution_steps from public;
grant select, insert, update, delete on public.agent_profiles,
  public.workflow_definitions, public.workflow_executions,
  public.workflow_execution_steps to authenticated;

-- Per-user AI request quota: 20 requests/minute and 500/day.
create table if not exists public.ai_usage_windows (
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  window_kind text not null check (window_kind in ('minute', 'day')),
  window_start timestamptz not null,
  request_count integer not null default 0 check (request_count >= 0),
  primary key (user_id, window_kind, window_start)
);

create index if not exists ai_usage_windows_expiry_idx
  on public.ai_usage_windows (window_start);
alter table public.ai_usage_windows enable row level security;
revoke all on public.ai_usage_windows from public, authenticated;

create or replace function public.consume_ai_quota(p_user_id uuid)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare
  v_minute timestamptz := date_trunc('minute', now());
  v_day timestamptz := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
  v_minute_count integer;
  v_day_count integer;
begin
  if p_user_id is null or auth.uid() is distinct from p_user_id then
    return false;
  end if;

  insert into public.ai_usage_windows(user_id, window_kind, window_start, request_count)
  values (p_user_id, 'minute', v_minute, 0), (p_user_id, 'day', v_day, 0)
  on conflict (user_id, window_kind, window_start) do nothing;

  select request_count into v_minute_count
    from public.ai_usage_windows
    where user_id = p_user_id and window_kind = 'minute' and window_start = v_minute
    for update;
  select request_count into v_day_count
    from public.ai_usage_windows
    where user_id = p_user_id and window_kind = 'day' and window_start = v_day
    for update;

  if v_minute_count >= 20 or v_day_count >= 500 then return false; end if;

  update public.ai_usage_windows
    set request_count = request_count + 1
    where user_id = p_user_id
      and ((window_kind = 'minute' and window_start = v_minute)
        or (window_kind = 'day' and window_start = v_day));
  return true;
end;
$$;

revoke all on function public.consume_ai_quota(uuid) from public;
grant execute on function public.consume_ai_quota(uuid) to authenticated;

comment on table public.agent_profiles is 'User-owned Synapse AI agent definitions. Instructions are configuration, not tool permissions.';
comment on table public.workflow_definitions is 'User-owned workflow templates and ordered step definitions.';
comment on table public.workflow_executions is 'Audit history for approved workflow runs.';
comment on table public.workflow_execution_steps is 'Per-step execution status and generated output; never stores provider credentials.';
comment on table public.ai_usage_windows is 'Per-user fixed-window counters for Synapse AI usage; 20 requests/minute and 500/day.';
