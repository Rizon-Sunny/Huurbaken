-- Huurbaken — lead storage
-- Run once in the Supabase dashboard: SQL Editor → New query → paste → Run.
--
-- Security model: Row Level Security is ON and there are NO policies, so the public `anon` and
-- `authenticated` roles can neither read nor write. Only the server (which uses the
-- `service_role` key and therefore bypasses RLS) can insert and read leads.

create table if not exists public.leads (
  id                 uuid primary key default gen_random_uuid(),
  created_at         timestamptz not null default now(),
  status             text not null default 'new'
                     check (status in ('new', 'contacted', 'offer_sent', 'won', 'lost', 'spam')),
  locale             text not null check (locale in ('nl', 'en')),

  -- property
  property_type      text not null,
  country            text not null check (country in ('NL', 'DE')),
  street             text not null,
  house_number       text not null,
  postal_code        text not null,
  city               text not null,

  -- rental situation
  units              integer not null check (units between 1 and 999),
  occupancy          text not null,
  monthly_rent_band  text not null,
  timeframe          text not null,
  notes              text,

  -- contact
  name               text not null,
  email              text not null,
  phone              text,
  contact_preference text not null check (contact_preference in ('phone', 'email')),

  -- GDPR consent record + abuse protection
  consent_given_at   timestamptz not null,
  consent_version    text not null,
  source_page        text,
  ip_hash            text
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_ip_hash_idx    on public.leads (ip_hash, created_at desc);
create index if not exists leads_email_idx      on public.leads (lower(email), created_at desc);

alter table public.leads enable row level security;
revoke all on public.leads from anon, authenticated;

-- Newer Supabase projects no longer hand table privileges to the API roles automatically, so the
-- server role needs an explicit grant (found when the first live insert failed with
-- "permission denied for table leads"). anon / authenticated stay locked out.
grant select, insert, update, delete on public.leads to service_role;

comment on table public.leads is 'Owner enquiries submitted via the Huurbaken website (test data only).';
