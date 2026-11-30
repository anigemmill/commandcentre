-- Whether the logo has transparent areas (decision 2026-11-30: logos are shown as uploaded, never on a
-- forced tile; the brand page warns when a transparent logo may be hard to see on the page colour).
alter table public.org_logo add column transparent boolean not null default false;
