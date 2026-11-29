-- Files (docs/specs/02-data-model.md: files) and each organisation's logo.
-- The object lives in storage under storage_key (server-generated); this row says who it belongs to.

create table public.files (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations (id) on delete cascade,
  storage_key text not null unique check (storage_key ~ '^[a-z0-9]+([/._-][a-z0-9]+)*$'),
  mime text not null check (mime in ('image/webp')),
  bytes integer not null check (bytes > 0 and bytes <= 5242880),
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  created_by uuid not null references public.users (id),
  created_at timestamptz not null default now(),
  unique (id, org_id)
);

create table public.org_logo (
  org_id uuid primary key references public.organisations (id) on delete cascade,
  file_id uuid not null,
  width integer not null check (width between 1 and 512),
  height integer not null check (height between 1 and 512),
  mean_hex text not null check (mean_hex ~ '^#[0-9a-f]{6}$'),
  updated_by uuid not null references public.users (id),
  updated_at timestamptz not null default now(),
  -- the logo file must belong to the same organisation
  foreign key (file_id, org_id) references public.files (id, org_id) on delete cascade
);

alter table public.files enable row level security;
alter table public.org_logo enable row level security;

grant select, insert, delete on public.files to authenticated;
create policy files_read on public.files for select to authenticated using (app.is_member(org_id));
-- For now only logos are stored, and only owners and admins upload them.
create policy files_insert on public.files for insert to authenticated
  with check (app.is_org_admin(org_id) and created_by = app.current_principal_user());
create policy files_delete on public.files for delete to authenticated using (app.is_org_admin(org_id));

grant select, insert, update, delete on public.org_logo to authenticated;
create policy org_logo_read on public.org_logo for select to authenticated using (app.is_member(org_id));
create policy org_logo_insert on public.org_logo for insert to authenticated
  with check (app.is_org_admin(org_id) and updated_by = app.current_principal_user());
create policy org_logo_update on public.org_logo for update to authenticated
  using (app.is_org_admin(org_id)) with check (app.is_org_admin(org_id) and updated_by = app.current_principal_user());
create policy org_logo_delete on public.org_logo for delete to authenticated using (app.is_org_admin(org_id));
