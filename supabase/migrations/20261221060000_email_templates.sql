-- Admin-editable email template overrides for Drainers and Drivers.
create table if not exists public.dd_email_templates (
  template_key text primary key,
  subject text not null,
  body_text text not null,
  updated_at timestamptz not null default now()
);

alter table public.dd_email_templates enable row level security;
alter table public.dd_email_templates force row level security;
revoke all on table public.dd_email_templates from public, anon, authenticated;
grant select, insert, update, delete on table public.dd_email_templates to service_role;
