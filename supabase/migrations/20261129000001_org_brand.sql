-- Brand colours per organisation (decision 2026-11-29): every business gets its own palette on the
-- same structure. The theme engine (src/design/theme.ts) derives the full, contrast-checked palette
-- from these. No row = the Outside In default palette.

create table public.org_brand (
  org_id uuid primary key references public.organisations (id) on delete cascade,
  brand_hex text not null check (brand_hex ~ '^#[0-9a-f]{6}$'),
  highlight_hex text not null check (highlight_hex ~ '^#[0-9a-f]{6}$'),
  canvas_hex text check (canvas_hex ~ '^#[0-9a-f]{6}$'),
  updated_by uuid not null references public.users (id),
  updated_at timestamptz not null default now()
);

alter table public.org_brand enable row level security;
grant select, insert, update, delete on public.org_brand to authenticated;
create policy org_brand_read on public.org_brand for select to authenticated
  using (app.is_member(org_id));
create policy org_brand_insert on public.org_brand for insert to authenticated
  with check (app.is_org_admin(org_id) and updated_by = app.current_principal_user());
create policy org_brand_update on public.org_brand for update to authenticated
  using (app.is_org_admin(org_id)) with check (app.is_org_admin(org_id) and updated_by = app.current_principal_user());
create policy org_brand_delete on public.org_brand for delete to authenticated
  using (app.is_org_admin(org_id));
