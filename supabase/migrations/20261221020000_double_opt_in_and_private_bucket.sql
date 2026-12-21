-- Double opt-in fields for Drainers and Drivers enrollments.
alter table public.dd_enrollments
  add column if not exists email_confirmed_at timestamptz,
  add column if not exists confirm_token_hash text,
  add column if not exists confirm_token_expires_at timestamptz,
  add column if not exists confirmed_ip text;

create index if not exists idx_dd_enrollments_confirm_token_hash
  on public.dd_enrollments (confirm_token_hash)
  where confirm_token_hash is not null;

create index if not exists idx_dd_enrollments_email_confirmed_at
  on public.dd_enrollments (email_confirmed_at)
  where email_confirmed_at is not null;

-- Course videos and the workbook stay private. Signed URLs are issued only
-- after a confirmed session is verified on the server.
update storage.buckets
set public = false
where id = 'drainers-and-drivers';
