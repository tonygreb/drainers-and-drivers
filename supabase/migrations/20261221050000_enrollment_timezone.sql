-- Student time zone for local 7 AM / 7 PM drip emails and calendar-day unlocks.
alter table public.dd_enrollments
  add column if not exists timezone text not null default 'America/Denver';

alter table public.dd_enrollments enable row level security;
alter table public.dd_enrollments force row level security;
revoke all on table public.dd_enrollments from public, anon, authenticated;
