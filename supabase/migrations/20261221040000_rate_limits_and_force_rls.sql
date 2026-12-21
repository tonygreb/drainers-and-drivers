-- Persistent rate limiting for public Drainers and Drivers forms.
create table if not exists public.dd_rate_limits (
  bucket_key text primary key,
  hit_count integer not null default 0,
  window_started_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.dd_rate_limits enable row level security;
alter table public.dd_rate_limits force row level security;
revoke all on table public.dd_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on table public.dd_rate_limits to service_role;

create or replace function public.dd_take_rate_limit(
  p_key text,
  p_limit integer,
  p_window_seconds integer
) returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_count integer;
begin
  if p_key is null or length(p_key) < 1 or length(p_key) > 128 then
    return false;
  end if;
  if p_limit is null or p_limit < 1 or p_window_seconds is null or p_window_seconds < 1 then
    return false;
  end if;

  insert into public.dd_rate_limits as r (bucket_key, hit_count, window_started_at, updated_at)
  values (p_key, 1, now(), now())
  on conflict (bucket_key) do update
    set hit_count = case
          when r.window_started_at <= now() - make_interval(secs => p_window_seconds) then 1
          else r.hit_count + 1
        end,
        window_started_at = case
          when r.window_started_at <= now() - make_interval(secs => p_window_seconds) then now()
          else r.window_started_at
        end,
        updated_at = now()
  returning hit_count into v_count;

  if random() < 0.02 then
    delete from public.dd_rate_limits where updated_at < now() - interval '2 days';
  end if;

  return v_count <= p_limit;
end;
$$;

revoke all on function public.dd_take_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.dd_take_rate_limit(text, integer, integer) to service_role;

alter table public.dd_enrollments force row level security;
alter table public.dd_email_log force row level security;
alter table public.dd_unsubscribed force row level security;
alter table public.dd_suppressed force row level security;
alter table public.dd_internal_config force row level security;

-- Future objects created by postgres in public are no longer auto-granted to anon/authenticated.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated;
