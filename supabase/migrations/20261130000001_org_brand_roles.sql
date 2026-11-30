-- More brand roles per organisation (decision 2026-11-30, Outside In guidelines as the default):
-- action (buttons, selected item, links), ink (body text and hairlines), soft (calm surfaces).
-- All optional; the theme engine derives them when empty.
alter table public.org_brand add column action_hex text check (action_hex ~ '^#[0-9a-f]{6}$');
alter table public.org_brand add column ink_hex text check (ink_hex ~ '^#[0-9a-f]{6}$');
alter table public.org_brand add column soft_hex text check (soft_hex ~ '^#[0-9a-f]{6}$');
