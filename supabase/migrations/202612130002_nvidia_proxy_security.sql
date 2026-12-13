-- Per-user quota for the shared NVIDIA proxy.
-- Fixed-window limits: 20 requests/minute and 500 requests/day per user.
-- The function is callable only by service_role; clients cannot spoof user IDs.

create table if not exists public.nvidia_proxy_usage_windows (
  user_id uuid not null references auth.users(id) on delete cascade,
  window_kind text not null check (window_kind in ('minute', 'day')),
  window_start timestamptz not null,
  request_count integer not null default 0 check (request_count >= 0),
  primary key (user_id, window_kind, window_start)
);

create index if not exists nvidia_proxy_usage_windows_expiry_idx
  on public.nvidia_proxy_usage_windows (window_start);

alter table public.nvidia_proxy_usage_windows enable row level security;
revoke all on public.nvidia_proxy_usage_windows from anon, authenticated;

create or replace function public.consume_nvidia_proxy_quota(p_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_minute timestamptz;
  v_day timestamptz;
  v_minute_count integer;
  v_day_count integer;
begin
  if p_user_id is null then
    return false;
  end if;

  v_minute := date_trunc('minute', v_now);
  v_day := date_trunc('day', v_now at time zone 'UTC') at time zone 'UTC';

  insert into public.nvidia_proxy_usage_windows(user_id, window_kind, window_start, request_count)
  values (p_user_id, 'minute', v_minute, 0),
         (p_user_id, 'day', v_day, 0)
  on conflict (user_id, window_kind, window_start) do nothing;

  select request_count into v_minute_count
    from public.nvidia_proxy_usage_windows
    where user_id = p_user_id and window_kind = 'minute' and window_start = v_minute
    for update;

  select request_count into v_day_count
    from public.nvidia_proxy_usage_windows
    where user_id = p_user_id and window_kind = 'day' and window_start = v_day
    for update;

  if v_minute_count >= 20 or v_day_count >= 500 then
    return false;
  end if;

  update public.nvidia_proxy_usage_windows
    set request_count = request_count + 1
    where user_id = p_user_id
      and ((window_kind = 'minute' and window_start = v_minute)
        or (window_kind = 'day' and window_start = v_day));

  return true;
end;
$$;

revoke all on function public.consume_nvidia_proxy_quota(uuid) from public, anon, authenticated;
grant execute on function public.consume_nvidia_proxy_quota(uuid) to service_role;

-- Keep the table bounded. Schedule this statement daily with pg_cron if enabled,
-- or run it from the project's routine maintenance job.
comment on table public.nvidia_proxy_usage_windows is
  'Fixed-window request counters for the authenticated NVIDIA proxy; retain only recent windows.';
