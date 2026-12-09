-- Vectis Travel enquiries. Run as the project owner on the dev branch first, then on production.
-- Two login roles, created with SQL as the owner (create role ... with login password '...'):
--   vectis_site   the website: may only call submit_enquiry(), cannot read any enquiry
--   vectis_admin  the admin page: reads enquiries and updates their status and notes
-- Not through the Neon console or API: roles made there join neon_superuser, which can read and
-- write every table, and that membership cannot be revoked. The site connects to the direct
-- (non-pooler) host.

create extension if not exists pgcrypto;     -- gen_random_bytes, for references

create table if not exists enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  draft_id text not null unique,             -- the visitor's draft: a retried send returns the same reference
  received_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'closed')),
  status_changed_at timestamptz,
  notes text not null default '',
  name text not null,
  email text not null,
  phone text not null,
  places jsonb not null,                     -- [{slug, name, country}], in the visitor's order
  activities jsonb not null,                 -- [{id, slug, name}], resolved by the server
  answers jsonb not null,                    -- every answer, as validated
  record jsonb not null                      -- the full record as received, schema site1.enquiry/1
);
create index if not exists enquiries_received_at on enquiries (received_at desc);

-- One insert per draft. References read VT-YYMMDD-XXXX (India date, four random letters or digits).
create or replace function submit_enquiry(rec jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare
  ref text;
  tries int := 0;
begin
  loop
    begin
      insert into enquiries (reference, draft_id, name, email, phone, places, activities, answers, record)
      values (
        'VT-' || to_char(now() at time zone 'Asia/Kolkata', 'YYMMDD') || '-' ||
          upper(substr(translate(encode(gen_random_bytes(6), 'base64'), '+/=01OIl', ''), 1, 4)),
        rec->>'draftId',
        coalesce(rec#>>'{answers,contact,name}', ''),
        coalesce(rec#>>'{answers,contact,email}', ''),
        trim(coalesce(rec#>>'{answers,contact,dial}', '') || ' ' || coalesce(rec#>>'{answers,contact,phone}', '')),
        coalesce(rec->'destinations', '[]'::jsonb),
        coalesce(rec->'activities', '[]'::jsonb),
        coalesce(rec->'answers', '{}'::jsonb),
        rec
      )
      on conflict (draft_id) do nothing
      returning reference into ref;
      if ref is null then
        select reference into ref from enquiries where draft_id = rec->>'draftId';
      end if;
      return ref;
    exception when unique_violation then
      tries := tries + 1;                    -- a reference collided: draw another
      if tries > 5 then raise; end if;
    end;
  end loop;
end $$;

revoke all on function submit_enquiry(jsonb) from public;
revoke all on enquiries from public;

-- Run once both roles exist:
-- grant usage on schema public to vectis_site, vectis_admin;
-- grant execute on function submit_enquiry(jsonb) to vectis_site;
-- grant select on enquiries to vectis_admin;
-- grant update (status, status_changed_at, notes) on enquiries to vectis_admin;
